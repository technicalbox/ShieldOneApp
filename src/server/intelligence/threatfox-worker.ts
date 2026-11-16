import {
  generateSourceRecordId,
  generateObservationId,
  generateIndicatorId,
  generateSnapshotId,
  computeLookupValue,
  canonicalizeDomain,
  sha256Hex,
} from "./feed-schema";
import type {
  FeedSnapshot,
  StagedRecord,
  ThreatIndicator,
  IndicatorObservation,
  IndicatorSeverity,
  IndicatorType,
  FeedCategory,
} from "./feed-types";
import type { IFeedStorage } from "./feed-storage";
import { safeFetchFeed, type SafeFetchResponse } from "./safe-fetch";

export const THREATFOX_FEED_ID = "threatfox";
export const THREATFOX_UPSTREAM_FAMILY = "abusech";
export const THREATFOX_DEFAULT_URL = "https://threatfox.abuse.ch/export/csv/recent/";
export const BATCH_SIZE = 200; // Architecture bounded batch ceiling
export const DEFAULT_LEASE_MS = 60000; // 60 seconds

export interface ParsedThreatFoxItem {
  id: string;
  first_seen: string;
  ioc_value: string;
  ioc_type: string; // "url", "domain", "ip:port", "ip"
  threat_type: string; // "botnet_cc", "payload_delivery"
  malware_printable: string;
  confidence_level: number;
  reporter: string;
}

/**
 * Normalizes an IOC and maps it to IndicatorType and conservative lookup value.
 */
export function normalizeThreatFoxIoc(
  rawIoc: string,
  iocTypeRaw: string
): { indicatorType: IndicatorType; lookupValue: string } | null {
  const trimmed = rawIoc.trim();
  if (!trimmed) return null;

  const normalizedType = iocTypeRaw.toLowerCase().trim();

  if (normalizedType === "url" || trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    const lookup = computeLookupValue(trimmed);
    if (!lookup) return null;
    return { indicatorType: "url", lookupValue: lookup };
  }

  if (normalizedType === "ip:port" || normalizedType === "ip") {
    // If ip:port, strip port for IP lookup
    let ipPart = trimmed;
    if (trimmed.startsWith("[") && trimmed.includes("]:")) {
      // IPv6 with port: [::1]:8080 -> ::1
      const closeBracket = trimmed.indexOf("]");
      ipPart = trimmed.substring(1, closeBracket);
    } else if (trimmed.includes(":") && !trimmed.includes("::")) {
      // IPv4 with port: 1.2.3.4:8080 -> 1.2.3.4
      ipPart = trimmed.split(":")[0];
    }
    const cleanIp = ipPart.trim().toLowerCase();
    if (!cleanIp) return null;
    return { indicatorType: "ip", lookupValue: cleanIp };
  }

  if (normalizedType === "domain:port" || normalizedType === "domain") {
    let domainPart = trimmed;
    if (trimmed.includes(":")) {
      domainPart = trimmed.split(":")[0];
    }
    const canon = canonicalizeDomain(domainPart);
    if (!canon.isValid) return null;
    return { indicatorType: "domain", lookupValue: canon.punycode || canon.unicode };
  }

  return null;
}

/**
 * Maps ThreatFox threat_type to FeedCategory.
 * Strict Invariant (Architecture 6.1): URLhaus and ThreatFox indicators
 * must NEVER be classified as phishing or scams without independent corroboration.
 * They are classified strictly as `malware` or `c2`.
 */
export function mapThreatFoxCategory(threatTypeRaw: string): FeedCategory {
  const lower = threatTypeRaw.toLowerCase().trim();
  if (lower === "botnet_cc" || lower.includes("c2") || lower.includes("botnet")) {
    return "c2";
  }
  return "malware";
}

/**
 * Maps ThreatFox confidence level (0-100) to IndicatorSeverity.
 */
export function mapThreatFoxSeverity(confidence: number): IndicatorSeverity {
  if (confidence >= 90) return "critical";
  if (confidence >= 75) return "high";
  if (confidence >= 50) return "medium";
  return "low";
}

/**
 * Parses a single CSV line from ThreatFox.
 * Headers format:
 * "first_seen_utc","ioc_id","ioc_value","ioc_type","threat_type","fk_malware","malware_alias","malware_printable","last_seen_utc","confidence_level","reference","tags","anonymous","reporter"
 */
export function parseThreatFoxCsvLine(line: string): ParsedThreatFoxItem | null {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith("#")) {
    return null;
  }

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

  if (fields.length < 5) {
    return null; // Malformed
  }

  const clean = (val: string) => val.replace(/^"|"$/g, "").trim();

  const firstSeen = clean(fields[0]);
  const id = clean(fields[1]);
  const iocValue = clean(fields[2]);
  const iocType = clean(fields[3]);
  const threatType = clean(fields[4]);
  const malwarePrintable = fields.length > 7 ? clean(fields[7]) : "";
  const confidenceRaw = fields.length > 9 ? parseInt(clean(fields[9]), 10) : 50;
  const confidence = isNaN(confidenceRaw) ? 50 : Math.max(0, Math.min(100, confidenceRaw));
  const reporter = fields.length > 13 ? clean(fields[13]) : "abuse_ch";

  if (!iocValue || !iocType) {
    return null;
  }

  return {
    id: id || sha256Hex(iocValue).substring(0, 12),
    first_seen: firstSeen || new Date().toISOString(),
    ioc_value: iocValue,
    ioc_type: iocType,
    threat_type: threatType,
    malware_printable: malwarePrintable,
    confidence_level: confidence,
    reporter,
  };
}

/**
 * Parses ThreatFox payload either from JSON or CSV.
 */
export function parseThreatFoxPayload(payloadText: string): {
  items: ParsedThreatFoxItem[];
  malformedCount: number;
  totalCount: number;
} {
  const trimmed = payloadText.trim();
  if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
    try {
      const parsed = JSON.parse(trimmed);
      const rawList: any[] = Array.isArray(parsed)
        ? parsed
        : Array.isArray(parsed.data)
        ? parsed.data
        : [];

      const items: ParsedThreatFoxItem[] = [];
      let malformed = 0;

      for (const entry of rawList) {
        const ioc = entry.ioc || entry.ioc_value;
        const iocType = entry.ioc_type;
        if (!ioc || !iocType) {
          malformed++;
          continue;
        }

        const confidenceRaw = parseInt(entry.confidence_level ?? entry.confidence ?? 50, 10);
        const confidence = isNaN(confidenceRaw) ? 50 : Math.max(0, Math.min(100, confidenceRaw));

        items.push({
          id: String(entry.id || entry.ioc_id || sha256Hex(ioc).substring(0, 12)),
          first_seen: entry.first_seen_utc || entry.first_seen || new Date().toISOString(),
          ioc_value: String(ioc).trim(),
          ioc_type: String(iocType).trim(),
          threat_type: String(entry.threat_type || "botnet_cc").trim(),
          malware_printable: String(entry.malware_printable || entry.malware_alias || "").trim(),
          confidence_level: confidence,
          reporter: String(entry.reporter || "abuse_ch").trim(),
        });
      }

      return {
        items,
        malformedCount: malformed,
        totalCount: rawList.length,
      };
    } catch {
      // If JSON parse fails, fall through to CSV parser
    }
  }

  // Parse as CSV
  const lines = trimmed.split(/\r?\n/);
  const items: ParsedThreatFoxItem[] = [];
  let malformed = 0;
  let totalDataLines = 0;

  for (const line of lines) {
    if (!line.trim() || line.trim().startsWith("#")) {
      continue;
    }
    totalDataLines++;
    const parsed = parseThreatFoxCsvLine(line);
    if (!parsed) {
      malformed++;
      continue;
    }
    items.push(parsed);
  }

  return {
    items,
    malformedCount: malformed,
    totalCount: totalDataLines,
  };
}

export interface ThreatFoxIngestionResult {
  feed_id: string;
  snapshot_id: string;
  status: "promoted" | "failed";
  total_records: number;
  records_processed: number;
  malformed_records: number;
  active_snapshot_id: string | null;
  error?: string;
}

export class ThreatFoxIngestionWorker {
  constructor(
    private storage: IFeedStorage,
    private workerId: string = `worker-threatfox-${Math.random().toString(36).substring(2, 9)}`,
    private feedUrl: string = THREATFOX_DEFAULT_URL
  ) {}

  /**
   * Executes complete ThreatFox ingestion workflow:
   * 1. Lease acquisition with fencing generation
   * 2. SSRF-safe payload download or buffer consumption
   * 3. Snapshot creation and checkpoint inspection
   * 4. Bounded staging batch commits (<= 200 records per transaction)
   * 5. Validation gate (malformed rate < 5%)
   * 6. Materialization into threat_indicators & indicator_observations
   * 7. Single atomic pointer promotion in feed_registry
   */
  async execute(customPayload?: Buffer | string): Promise<ThreatFoxIngestionResult> {
    // 1. Acquire distributed lease
    const lock = await this.storage.acquireLock(THREATFOX_FEED_ID, this.workerId, DEFAULT_LEASE_MS);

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
      const snapshotId = generateSnapshotId(THREATFOX_FEED_ID, payloadBuffer);
      const payloadText = payloadBuffer.toString("utf-8");

      // Parse payload
      const { items, malformedCount, totalCount } = parseThreatFoxPayload(payloadText);

      // 3. Checkpoint inspection: Check for existing snapshot and cursor
      const existingCheckpoint = await this.storage.getCheckpoint(THREATFOX_FEED_ID);
      let startIndex = 0;
      let recordsProcessedSoFar = 0;

      if (existingCheckpoint && existingCheckpoint.snapshot_id === snapshotId) {
        startIndex = existingCheckpoint.last_processed_line;
        recordsProcessedSoFar = existingCheckpoint.records_processed;
      }

      // Initialize snapshot document if new
      let snapshot: FeedSnapshot | null = await this.storage.getSnapshot(snapshotId);
      if (!snapshot) {
        snapshot = {
          snapshot_id: snapshotId,
          feed_id: THREATFOX_FEED_ID,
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
      let validRecordsCount = recordsProcessedSoFar;
      let currentBatch: StagedRecord[] = [];
      const stagedRecordsToMaterialize: StagedRecord[] = [];

      for (let idx = startIndex; idx < items.length; idx++) {
        const item = items[idx];
        const normalized = normalizeThreatFoxIoc(item.ioc_value, item.ioc_type);
        if (!normalized) {
          continue;
        }

        const sourceRecordId = generateSourceRecordId(THREATFOX_FEED_ID, snapshotId, item.ioc_value);
        const category = mapThreatFoxCategory(item.threat_type);
        const severity = mapThreatFoxSeverity(item.confidence_level);

        const record: StagedRecord = {
          source_record_id: sourceRecordId,
          snapshot_id: snapshotId,
          feed_id: THREATFOX_FEED_ID,
          indicator_type: normalized.indicatorType,
          raw_indicator: item.ioc_value,
          lookup_value: normalized.lookupValue,
          feed_severity: severity,
          feed_confidence: item.confidence_level,
          feed_metadata: {
            threatfox_id: item.id,
            threat_type: item.threat_type,
            malware_printable: item.malware_printable,
            reporter: item.reporter,
            category,
            upstream_family: THREATFOX_UPSTREAM_FAMILY,
          },
          staged_at: new Date().toISOString(),
        };

        currentBatch.push(record);
        stagedRecordsToMaterialize.push(record);
        validRecordsCount++;

        // Enforce batch ceiling <= 200
        if (currentBatch.length >= BATCH_SIZE) {
          const checkpoint = {
            feed_id: THREATFOX_FEED_ID,
            snapshot_id: snapshotId,
            lock_generation: lock.lock_generation,
            last_processed_line: idx + 1,
            records_processed: validRecordsCount,
            updated_at: new Date().toISOString(),
          };
          await this.storage.stageRecordsBatch(
            THREATFOX_FEED_ID,
            snapshotId,
            lock.lock_generation,
            currentBatch,
            checkpoint
          );
          currentBatch = [];
        }
      }

      // Commit remaining batch
      if (currentBatch.length > 0) {
        const checkpoint = {
          feed_id: THREATFOX_FEED_ID,
          snapshot_id: snapshotId,
          lock_generation: lock.lock_generation,
          last_processed_line: items.length,
          records_processed: validRecordsCount,
          updated_at: new Date().toISOString(),
        };
        await this.storage.stageRecordsBatch(
          THREATFOX_FEED_ID,
          snapshotId,
          lock.lock_generation,
          currentBatch,
          checkpoint
        );
      }

      // 5. Validation gate: malformed rate must be < 5%
      const effectiveTotal = Math.max(totalCount, validRecordsCount + malformedCount);
      const malformedRate = effectiveTotal > 0 ? malformedCount / effectiveTotal : 0;

      if (malformedRate >= 0.05) {
        snapshot.status = "failed";
        snapshot.error_message = `Malformed rate exceeded 5% limit: ${(malformedRate * 100).toFixed(2)}% (${malformedCount}/${effectiveTotal})`;
        snapshot.malformed_records = malformedCount;
        snapshot.total_records = validRecordsCount;
        await this.storage.saveSnapshot(snapshot);

        const currentActive = await this.storage.getActiveSnapshotId(THREATFOX_FEED_ID);
        return {
          feed_id: THREATFOX_FEED_ID,
          snapshot_id: snapshotId,
          status: "failed",
          total_records: effectiveTotal,
          records_processed: validRecordsCount,
          malformed_records: malformedCount,
          active_snapshot_id: currentActive,
          error: snapshot.error_message,
        };
      }

      // Mark snapshot as validated
      snapshot.status = "validated";
      snapshot.total_records = validRecordsCount;
      snapshot.malformed_records = malformedCount;
      await this.storage.saveSnapshot(snapshot);

      // 6. Materialize validated indicators into threat_indicators & indicator_observations
      const materializedIndicators: ThreatIndicator[] = [];
      const materializedObservations: IndicatorObservation[] = [];

      for (const staged of stagedRecordsToMaterialize) {
        const indicatorId = generateIndicatorId(staged.indicator_type, staged.lookup_value);
        const observationId = generateObservationId(THREATFOX_FEED_ID, indicatorId, snapshotId);

        const obs: IndicatorObservation = {
          observation_id: observationId,
          indicator_id: indicatorId,
          feed_id: THREATFOX_FEED_ID,
          upstream_family: THREATFOX_UPSTREAM_FAMILY,
          observed_at: staged.staged_at,
          feed_severity: staged.feed_severity,
          feed_confidence: staged.feed_confidence,
          source_record_id: staged.source_record_id,
          snapshot_id: snapshotId,
          raw_snippet: staged.raw_indicator.substring(0, 1024),
        };
        materializedObservations.push(obs);

        const category = (staged.feed_metadata?.category as FeedCategory) || "malware";

        const indicator: ThreatIndicator = {
          indicator_id: indicatorId,
          snapshot_id: snapshotId,
          feed_id: THREATFOX_FEED_ID,
          indicator_type: staged.indicator_type,
          raw_value: staged.raw_indicator,
          lookup_value: staged.lookup_value,
          derived_variants: [],
          category,
          severity: staged.feed_severity,
          confidence_score: staged.feed_confidence,
          primary_family: THREATFOX_UPSTREAM_FAMILY,
          independent_families_count: 1,
          observation_count: 1,
          known_raw_variants: [
            {
              raw_value: staged.raw_indicator,
              first_seen: staged.staged_at,
              feed_id: THREATFOX_FEED_ID,
            },
          ],
          first_seen_at: staged.staged_at,
          last_seen_at: staged.staged_at,
          verification_status: "online",
          verified_at: staged.staged_at,
          verification_source: THREATFOX_FEED_ID,
          expires_at: new Date(Date.now() + 14 * 24 * 3600 * 1000).toISOString(),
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
          THREATFOX_FEED_ID,
          snapshotId,
          lock.lock_generation,
          indSlice,
          obsSlice
        );
      }

      // 7. Single atomic pointer promotion in feed_registry
      await this.storage.promoteSnapshot(THREATFOX_FEED_ID, snapshotId, lock.lock_generation);

      return {
        feed_id: THREATFOX_FEED_ID,
        snapshot_id: snapshotId,
        status: "promoted",
        total_records: effectiveTotal,
        records_processed: validRecordsCount,
        malformed_records: malformedCount,
        active_snapshot_id: snapshotId,
      };
    } finally {
      await this.storage.releaseLock(THREATFOX_FEED_ID, this.workerId, lock.lock_generation);
    }
  }
}

/**
 * Searches ThreatFox API for a specific IOC.
 * Endpoint: POST https://threatfox-api.abuse.ch/api/v1/
 * Strictly respects the 6-month active-data expiration rule.
 */
export async function lookupThreatFoxApi(
  searchTerm: string,
  authKey?: string
): Promise<{
  query_status: "ok" | "no_result" | "illegal_search_term";
  data?: Array<{
    id: string;
    ioc: string;
    threat_type: string;
    malware_printable: string;
    confidence_level: number;
    first_seen_utc: string;
    last_seen_utc?: string | null;
    is_expired?: boolean;
  }>;
} | null> {
  const apiKey = authKey || process.env.ABUSECH_AUTH_KEY || process.env.THREATFOX_AUTH_KEY;
  try {
    const payload = JSON.stringify({
      query: "search_ioc",
      search_term: searchTerm.trim(),
      exact_match: true,
    });
    const response = await safeFetchFeed("https://threatfox-api.abuse.ch/api/v1/", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(apiKey ? { "Auth-Key": apiKey } : {}),
      },
      body: payload,
    });
    const result = JSON.parse(response.body.toString("utf-8"));
    if (result.query_status === "ok" && Array.isArray(result.data)) {
      // ThreatFox May 2025 policy: IOCs older than 6 months are expired
      const sixMonthsAgo = Date.now() - 180 * 24 * 3600 * 1000;
      const data = result.data.map((item: any) => {
        const lastSeenMs = item.last_seen_utc
          ? new Date(item.last_seen_utc).getTime()
          : new Date(item.first_seen_utc).getTime();
        const is_expired = !isNaN(lastSeenMs) && lastSeenMs < sixMonthsAgo;
        return {
          id: String(item.id || item.ioc_id),
          ioc: String(item.ioc || item.ioc_value),
          threat_type: String(item.threat_type || "botnet_cc"),
          malware_printable: String(item.malware_printable || item.malware_alias || "unknown"),
          confidence_level: parseInt(item.confidence_level || 50, 10),
          first_seen_utc: item.first_seen_utc,
          last_seen_utc: item.last_seen_utc,
          is_expired,
        };
      });
      return { query_status: "ok", data };
    }
    return { query_status: result.query_status || "no_result" };
  } catch {
    return null;
  }
}

