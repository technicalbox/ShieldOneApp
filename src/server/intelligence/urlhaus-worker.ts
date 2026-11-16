import {
  generateSourceRecordId,
  generateObservationId,
  generateIndicatorId,
  generateSnapshotId,
  computeLookupValue,
  sha256Hex,
} from "./feed-schema";
import type {
  FeedSnapshot,
  StagedRecord,
  ThreatIndicator,
  IndicatorObservation,
  IndicatorSeverity,
} from "./feed-types";
import type { IFeedStorage } from "./feed-storage";
import { safeFetchFeed, type SafeFetchResponse } from "./safe-fetch";

export const URLHAUS_FEED_ID = "urlhaus";
export const URLHAUS_UPSTREAM_FAMILY = "abusech";
export const URLHAUS_DEFAULT_URL = "https://urlhaus.abuse.ch/downloads/csv_online/";
export const BATCH_SIZE = 200; // Architecture bounded batch ceiling
export const DEFAULT_LEASE_MS = 60000; // 60 seconds

export interface ParsedUrlhausLine {
  id: string;
  dateadded: string;
  url: string;
  url_status: "online" | "offline" | "unknown";
  threat: string;
  tags: string[];
  reporter: string;
}

/**
 * Parses a single CSV line from URLhaus.
 * Format: id,dateadded,url,url_status,last_online,threat,tags,urlhaus_link,reporter
 */
export function parseUrlhausCsvLine(line: string): ParsedUrlhausLine | null {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith("#")) {
    return null;
  }

  // Parse CSV respecting quoted fields
  const fields: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < trimmed.length; i++) {
    const char = trimmed[i];
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === "," && !inQuotes) {
      fields.push(current.trim());
      current = "";
    } else {
      current += char;
    }
  }
  fields.push(current.trim());

  if (fields.length < 6) {
    return null; // Malformed line
  }

  const rawUrl = fields[2].replace(/^"|"$/g, "").trim();
  if (!rawUrl || (!rawUrl.startsWith("http://") && !rawUrl.startsWith("https://"))) {
    return null;
  }

  const statusRaw = fields[3].toLowerCase();
  const url_status = statusRaw === "online" ? "online" : statusRaw === "offline" ? "offline" : "unknown";

  const tagsRaw = fields[6] ? fields[6].replace(/^"|"$/g, "") : "";
  const tags = tagsRaw
    ? tagsRaw.split(",").map((t) => t.trim()).filter(Boolean)
    : [];

  return {
    id: fields[0].replace(/^"|"$/g, ""),
    dateadded: fields[1].replace(/^"|"$/g, ""),
    url: rawUrl,
    url_status,
    threat: fields[5].replace(/^"|"$/g, ""),
    tags,
    reporter: fields[8] ? fields[8].replace(/^"|"$/g, "") : "",
  };
}

export interface IngestionResult {
  feed_id: string;
  snapshot_id: string;
  status: "promoted" | "failed";
  total_lines: number;
  records_processed: number;
  malformed_lines: number;
  active_snapshot_id: string | null;
  error?: string;
}

export class UrlhausIngestionWorker {
  constructor(
    private storage: IFeedStorage,
    private workerId: string = `worker-${Math.random().toString(36).substring(2, 9)}`,
    private feedUrl: string = URLHAUS_DEFAULT_URL
  ) {}

  /**
   * Executes complete URLhaus ingestion workflow:
   * 1. Lease acquisition with fencing generation
   * 2. SSRF-safe payload download or buffer consumption
   * 3. Snapshot creation and checkpoint inspection
   * 4. Bounded staging batch commits (<= 200 records per transaction)
   * 5. Validation gate (malformed rate < 5%)
   * 6. Materialization into threat_indicators
   * 7. Single atomic pointer promotion in feed_registry
   */
  async execute(customPayload?: Buffer | string): Promise<IngestionResult> {
    // 1. Acquire distributed lease
    const lock = await this.storage.acquireLock(URLHAUS_FEED_ID, this.workerId, DEFAULT_LEASE_MS);

    try {
      // 2. Obtain payload stream/buffer
      let payloadBuffer: Buffer;
      if (customPayload) {
        payloadBuffer = typeof customPayload === "string" ? Buffer.from(customPayload, "utf-8") : customPayload;
      } else {
        const response: SafeFetchResponse = await safeFetchFeed(this.feedUrl);
        payloadBuffer = response.body;
      }

      const payloadHash = sha256Hex(payloadBuffer);
      const snapshotId = generateSnapshotId(URLHAUS_FEED_ID, payloadBuffer);
      const payloadText = payloadBuffer.toString("utf-8");
      const lines = payloadText.split(/\r?\n/);

      // 3. Checkpoint inspection: Check for existing snapshot and cursor
      const existingCheckpoint = await this.storage.getCheckpoint(URLHAUS_FEED_ID);
      let startLine = 0;
      let recordsProcessedSoFar = 0;

      if (existingCheckpoint && existingCheckpoint.snapshot_id === snapshotId) {
        // Resume from previous cursor if same snapshot
        startLine = existingCheckpoint.last_processed_line;
        recordsProcessedSoFar = existingCheckpoint.records_processed;
      }

      // Initialize snapshot document if new
      let snapshot: FeedSnapshot | null = await this.storage.getSnapshot(snapshotId);
      if (!snapshot) {
        snapshot = {
          snapshot_id: snapshotId,
          feed_id: URLHAUS_FEED_ID,
          created_at: new Date().toISOString(),
          status: "staging",
          total_records: 0,
          malformed_records: 0,
          sha256: payloadHash,
          byte_size: payloadBuffer.length,
        };
        await this.storage.saveSnapshot(snapshot);
      }

      // 4. Staged batch ingestion
      let malformedCount = 0;
      let validRecordsCount = recordsProcessedSoFar;
      let currentBatch: StagedRecord[] = [];

      const stagedRecordsToMaterialize: StagedRecord[] = [];

      for (let lineIdx = startLine; lineIdx < lines.length; lineIdx++) {
        const line = lines[lineIdx];
        if (!line.trim() || line.trim().startsWith("#")) {
          continue; // Skip comments and empty lines
        }

        const parsed = parseUrlhausCsvLine(line);
        if (!parsed) {
          malformedCount++;
          continue;
        }

        // Conservative normalization: preserve queries, duplicate keys, path case
        const lookupValue = computeLookupValue(parsed.url);
        const sourceRecordId = generateSourceRecordId(URLHAUS_FEED_ID, snapshotId, parsed.url);

        const severity: IndicatorSeverity = parsed.url_status === "online" ? "high" : "medium";
        const confidence = parsed.url_status === "online" ? 90 : 70;

        const record: StagedRecord = {
          source_record_id: sourceRecordId,
          snapshot_id: snapshotId,
          feed_id: URLHAUS_FEED_ID,
          indicator_type: "url",
          raw_indicator: parsed.url,
          lookup_value: lookupValue,
          feed_severity: severity,
          feed_confidence: confidence,
          feed_metadata: {
            urlhaus_id: parsed.id,
            threat: parsed.threat,
            tags: parsed.tags,
            reporter: parsed.reporter,
            url_status: parsed.url_status,
            dateadded: parsed.dateadded,
          },
          staged_at: new Date().toISOString(),
        };

        currentBatch.push(record);
        stagedRecordsToMaterialize.push(record);
        validRecordsCount++;

        // Commit when batch ceiling reached
        if (currentBatch.length >= BATCH_SIZE) {
          const newCheckpoint = {
            feed_id: URLHAUS_FEED_ID,
            snapshot_id: snapshotId,
            lock_generation: lock.lock_generation,
            last_processed_line: lineIdx + 1,
            records_processed: validRecordsCount,
            updated_at: new Date().toISOString(),
          };

          await this.storage.stageRecordsBatch(
            URLHAUS_FEED_ID,
            snapshotId,
            lock.lock_generation,
            currentBatch,
            newCheckpoint
          );

          currentBatch = [];
        }
      }

      // Commit any remaining staged records
      if (currentBatch.length > 0) {
        const newCheckpoint = {
          feed_id: URLHAUS_FEED_ID,
          snapshot_id: snapshotId,
          lock_generation: lock.lock_generation,
          last_processed_line: lines.length,
          records_processed: validRecordsCount,
          updated_at: new Date().toISOString(),
        };

        await this.storage.stageRecordsBatch(
          URLHAUS_FEED_ID,
          snapshotId,
          lock.lock_generation,
          currentBatch,
          newCheckpoint
        );
      }

      // 5. Integrity & Validation Gate
      const totalLinesEvaluated = validRecordsCount + malformedCount;
      const malformedRate = totalLinesEvaluated > 0 ? malformedCount / totalLinesEvaluated : 0;

      snapshot.total_records = validRecordsCount;
      snapshot.malformed_records = malformedCount;

      if (malformedRate >= 0.05 && totalLinesEvaluated > 20) {
        snapshot.status = "failed";
        snapshot.error_message = `Malformed record rate exceeded 5%: ${(malformedRate * 100).toFixed(1)}%`;
        await this.storage.saveSnapshot(snapshot);

        const currentSource = await this.storage.getFeedSource(URLHAUS_FEED_ID);
        return {
          feed_id: URLHAUS_FEED_ID,
          snapshot_id: snapshotId,
          status: "failed",
          total_lines: lines.length,
          records_processed: validRecordsCount,
          malformed_lines: malformedCount,
          active_snapshot_id: currentSource?.active_snapshot_id || null,
          error: snapshot.error_message,
        };
      }

      snapshot.status = "validated";
      await this.storage.saveSnapshot(snapshot);

      // 6. Materialize versioned ThreatIndicators and Observations
      const materializedIndicators: ThreatIndicator[] = [];
      const materializedObservations: IndicatorObservation[] = [];

      for (const staged of stagedRecordsToMaterialize) {
        const indicatorId = generateIndicatorId(staged.indicator_type, staged.lookup_value);
        const observationId = generateObservationId(URLHAUS_FEED_ID, indicatorId, snapshotId);

        const observation: IndicatorObservation = {
          observation_id: observationId,
          indicator_id: indicatorId,
          feed_id: URLHAUS_FEED_ID,
          upstream_family: URLHAUS_UPSTREAM_FAMILY,
          observed_at: staged.staged_at,
          feed_severity: staged.feed_severity,
          feed_confidence: staged.feed_confidence,
          source_record_id: staged.source_record_id,
          snapshot_id: snapshotId,
          raw_snippet: staged.raw_indicator,
        };
        materializedObservations.push(observation);

        const indicator: ThreatIndicator = {
          indicator_id: indicatorId,
          snapshot_id: snapshotId,
          feed_id: URLHAUS_FEED_ID,
          indicator_type: staged.indicator_type,
          raw_value: staged.raw_indicator,
          lookup_value: staged.lookup_value,
          derived_variants: [],
          category: "malware", // Strict scope invariant
          severity: staged.feed_severity,
          confidence_score: staged.feed_confidence,
          primary_family: URLHAUS_UPSTREAM_FAMILY,
          independent_families_count: 1,
          observation_count: 1,
          known_raw_variants: [
            {
              raw_value: staged.raw_indicator,
              first_seen: staged.staged_at,
              feed_id: URLHAUS_FEED_ID,
            },
          ],
          first_seen_at: staged.staged_at,
          last_seen_at: staged.staged_at,
          verification_status: "online",
          verified_at: staged.staged_at,
          verification_source: URLHAUS_FEED_ID,
          expires_at: new Date(Date.now() + 14 * 24 * 3600 * 1000).toISOString(), // 14 days malware TTL
          is_active: true,
          is_revoked: false,
          created_at: staged.staged_at,
          updated_at: staged.staged_at,
        };
        materializedIndicators.push(indicator);
      }

      // Materialize in batches of <= 200
      for (let i = 0; i < materializedIndicators.length; i += BATCH_SIZE) {
        const indSlice = materializedIndicators.slice(i, i + BATCH_SIZE);
        const obsSlice = materializedObservations.slice(i, i + BATCH_SIZE);
        await this.storage.materializeIndicatorsBatch(
          URLHAUS_FEED_ID,
          snapshotId,
          lock.lock_generation,
          indSlice,
          obsSlice
        );
      }

      // 7. Single atomic pointer promotion in feed_registry
      await this.storage.promoteSnapshot(URLHAUS_FEED_ID, snapshotId, lock.lock_generation);

      return {
        feed_id: URLHAUS_FEED_ID,
        snapshot_id: snapshotId,
        status: "promoted",
        total_lines: lines.length,
        records_processed: validRecordsCount,
        malformed_lines: malformedCount,
        active_snapshot_id: snapshotId,
      };
    } finally {
      await this.storage.releaseLock(URLHAUS_FEED_ID, this.workerId, lock.lock_generation);
    }
  }
}

/**
 * Look up a single URL via URLhaus API v1.
 * Endpoint: POST https://urlhaus-api.abuse.ch/v1/url/
 */
export async function lookupUrlhausApi(
  targetUrl: string,
  authKey?: string
): Promise<{
  query_status: "ok" | "no_results" | "invalid_url";
  id?: string;
  url?: string;
  url_status?: "online" | "offline" | "unknown";
  threat?: string;
  tags?: string[];
  reporter?: string;
  date_added?: string;
} | null> {
  const apiKey = authKey || process.env.ABUSECH_AUTH_KEY || process.env.URLHAUS_AUTH_KEY;
  try {
    const response = await safeFetchFeed("https://urlhaus-api.abuse.ch/v1/url/", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        ...(apiKey ? { "Auth-Key": apiKey } : {}),
      },
      body: `url=${encodeURIComponent(targetUrl)}`,
    });
    const data = JSON.parse(response.body.toString("utf-8"));
    if (data.query_status === "ok") {
      return {
        query_status: "ok",
        id: data.id,
        url: data.url,
        url_status: data.url_status === "online" ? "online" : data.url_status === "offline" ? "offline" : "unknown",
        threat: data.threat,
        tags: data.tags || [],
        reporter: data.reporter,
        date_added: data.date_added,
      };
    }
    return { query_status: data.query_status || "no_results" };
  } catch {
    return null;
  }
}

