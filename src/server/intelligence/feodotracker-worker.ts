/**
 * ShieldOne Feodo Tracker Threat Intelligence Worker
 *
 * Source: Feodo Tracker (abuse.ch)
 * Official Documentation: https://feodotracker.abuse.ch/blocklist/
 * Feed URL: https://feodotracker.abuse.ch/downloads/ipblocklist.json
 * Text URL: https://feodotracker.abuse.ch/downloads/ipblocklist.txt
 *
 * Tracks active botnet command & control (C2) servers associated with Dridex,
 * Emotet, QakBot, TrickBot, and IcedID.
 *
 * License: CC0 1.0 Universal (Public Domain)
 * Update Frequency: Every 5 minutes / Hourly
 * Indicator Type: IP (Strictly public routable IPv4 / IPv6 addresses)
 * Retention TTL: 14 days (C2 infrastructure changes rapidly)
 */

import {
  generateSourceRecordId,
  generateObservationId,
  generateIndicatorId,
  generateSnapshotId,
  isPrivateIp,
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

export const FEODOTRACKER_FEED_ID = "feodotracker";
export const FEODOTRACKER_UPSTREAM_FAMILY = "abusech";
export const FEODOTRACKER_DEFAULT_URL = "https://feodotracker.abuse.ch/downloads/ipblocklist.json";
export const BATCH_SIZE = 200;
export const DEFAULT_LEASE_MS = 60000;

export interface ParsedFeodoEntry {
  ip_address: string;
  port?: number;
  status: "online" | "offline";
  hostname?: string | null;
  as_number?: number;
  as_name?: string;
  country?: string;
  first_seen: string;
  last_online?: string;
  malware: string;
}

/**
 * Parses and validates an individual Feodo Tracker record.
 * Rejects RFC 1918 private, loopback, and link-local addresses.
 */
export function parseFeodoRecord(raw: any): ParsedFeodoEntry | null {
  if (!raw || typeof raw !== "object") return null;

  const rawIp = String(raw.ip_address || "").trim();
  if (!rawIp) return null;

  // Clean port if rawIp is ip:port
  let cleanIp = rawIp;
  let parsedPort = typeof raw.port === "number" ? raw.port : undefined;

  if (rawIp.includes(":") && !rawIp.includes("::")) {
    const parts = rawIp.split(":");
    cleanIp = parts[0];
    if (!parsedPort && parts[1]) {
      const portNum = parseInt(parts[1], 10);
      if (!isNaN(portNum)) parsedPort = portNum;
    }
  }

  // Security Invariant: NEVER ingest private / reserved IP addresses into C2 blocklist
  if (isPrivateIp(cleanIp)) {
    return null;
  }

  const statusRaw = String(raw.status || "").toLowerCase().trim();
  const status: "online" | "offline" = statusRaw === "online" ? "online" : "offline";

  return {
    ip_address: cleanIp.toLowerCase(),
    port: parsedPort,
    status,
    hostname: raw.hostname ? String(raw.hostname) : null,
    as_number: typeof raw.as_number === "number" ? raw.as_number : undefined,
    as_name: raw.as_name ? String(raw.as_name) : undefined,
    country: raw.country ? String(raw.country) : undefined,
    first_seen: raw.first_seen ? String(raw.first_seen) : new Date().toISOString(),
    last_online: raw.last_online ? String(raw.last_online) : undefined,
    malware: String(raw.malware || "Botnet C2").trim(),
  };
}

/**
 * Parses full Feodo Tracker payload (JSON array or object with blocklist array).
 */
export function parseFeodoPayload(payloadText: string): {
  entries: ParsedFeodoEntry[];
  malformedCount: number;
  totalCount: number;
} {
  const trimmed = payloadText.trim();
  if (!trimmed) {
    return { entries: [], malformedCount: 0, totalCount: 0 };
  }

  let list: any[];
  try {
    const parsed = JSON.parse(trimmed);
    list = Array.isArray(parsed) ? parsed : Array.isArray(parsed.blocklist) ? parsed.blocklist : [];
  } catch {
    // If not JSON, try parsing as line-by-line IP list
    const lines = trimmed.split(/\r?\n/);
    const textEntries: ParsedFeodoEntry[] = [];
    let malformed = 0;
    let dataLines = 0;

    for (const line of lines) {
      const lineTrimmed = line.trim();
      if (!lineTrimmed || lineTrimmed.startsWith("#")) continue;
      dataLines++;
      const rec = parseFeodoRecord({ ip_address: lineTrimmed, status: "online", malware: "Botnet C2" });
      if (!rec) {
        malformed++;
      } else {
        textEntries.push(rec);
      }
    }

    return {
      entries: textEntries,
      malformedCount: malformed,
      totalCount: dataLines,
    };
  }

  const entries: ParsedFeodoEntry[] = [];
  let malformedCount = 0;

  for (const item of list) {
    const parsed = parseFeodoRecord(item);
    if (!parsed) {
      malformedCount++;
      continue;
    }
    entries.push(parsed);
  }

  return {
    entries,
    malformedCount,
    totalCount: list.length,
  };
}

export interface FeodoTrackerIngestionResult {
  feed_id: string;
  snapshot_id: string;
  status: "promoted" | "failed";
  total_records: number;
  records_processed: number;
  malformed_records: number;
  active_snapshot_id: string | null;
  error?: string;
}

export class FeodoTrackerIngestionWorker {
  constructor(
    private storage: IFeedStorage,
    private workerId: string = `worker-feodo-${Math.random().toString(36).substring(2, 9)}`,
    private feedUrl: string = FEODOTRACKER_DEFAULT_URL
  ) {}

  async execute(customPayload?: Buffer | string): Promise<FeodoTrackerIngestionResult> {
    const lock = await this.storage.acquireLock(FEODOTRACKER_FEED_ID, this.workerId, DEFAULT_LEASE_MS);

    try {
      let payloadBuffer: Buffer;
      if (customPayload) {
        payloadBuffer = typeof customPayload === "string" ? Buffer.from(customPayload, "utf-8") : customPayload;
      } else {
        const response: SafeFetchResponse = await safeFetchFeed(this.feedUrl);
        payloadBuffer = response.body;
      }

      const payloadHash = sha256Hex(payloadBuffer);
      const snapshotId = generateSnapshotId(FEODOTRACKER_FEED_ID, payloadBuffer);
      const payloadText = payloadBuffer.toString("utf-8");

      const { entries, malformedCount, totalCount } = parseFeodoPayload(payloadText);

      // Checkpoint
      const existingCheckpoint = await this.storage.getCheckpoint(FEODOTRACKER_FEED_ID);
      let startIndex = 0;
      let recordsProcessedSoFar = 0;
      if (existingCheckpoint && existingCheckpoint.snapshot_id === snapshotId) {
        startIndex = existingCheckpoint.last_processed_line;
        recordsProcessedSoFar = existingCheckpoint.records_processed;
      }

      let snapshot: FeedSnapshot | null = await this.storage.getSnapshot(snapshotId);
      if (!snapshot) {
        snapshot = {
          snapshot_id: snapshotId,
          feed_id: FEODOTRACKER_FEED_ID,
          created_at: new Date().toISOString(),
          status: "staging",
          total_records: 0,
          malformed_records: 0,
          sha256: payloadHash,
          byte_size: payloadBuffer.length,
        };
        await this.storage.saveSnapshot(snapshot);
      }

      let validRecordsCount = recordsProcessedSoFar;
      let currentBatch: StagedRecord[] = [];
      const stagedToMaterialize: StagedRecord[] = [];

      for (let i = startIndex; i < entries.length; i++) {
        const entry = entries[i];
        const sourceRecordId = generateSourceRecordId(FEODOTRACKER_FEED_ID, snapshotId, entry.ip_address);
        const severity: IndicatorSeverity = entry.status === "online" ? "high" : "medium";
        const confidence = entry.status === "online" ? 85 : 65;

        const record: StagedRecord = {
          source_record_id: sourceRecordId,
          snapshot_id: snapshotId,
          feed_id: FEODOTRACKER_FEED_ID,
          indicator_type: "ip",
          raw_indicator: entry.ip_address,
          lookup_value: entry.ip_address,
          feed_severity: severity,
          feed_confidence: confidence,
          feed_metadata: {
            port: entry.port,
            status: entry.status,
            hostname: entry.hostname,
            as_number: entry.as_number,
            as_name: entry.as_name,
            country: entry.country,
            malware: entry.malware,
            first_seen: entry.first_seen,
            last_online: entry.last_online,
            upstream_family: FEODOTRACKER_UPSTREAM_FAMILY,
          },
          staged_at: new Date().toISOString(),
        };

        currentBatch.push(record);
        stagedToMaterialize.push(record);
        validRecordsCount++;

        if (currentBatch.length >= BATCH_SIZE) {
          const checkpoint = {
            feed_id: FEODOTRACKER_FEED_ID,
            snapshot_id: snapshotId,
            lock_generation: lock.lock_generation,
            last_processed_line: i + 1,
            records_processed: validRecordsCount,
            updated_at: new Date().toISOString(),
          };
          await this.storage.stageRecordsBatch(
            FEODOTRACKER_FEED_ID,
            snapshotId,
            lock.lock_generation,
            currentBatch,
            checkpoint
          );
          currentBatch = [];
        }
      }

      if (currentBatch.length > 0) {
        const checkpoint = {
          feed_id: FEODOTRACKER_FEED_ID,
          snapshot_id: snapshotId,
          lock_generation: lock.lock_generation,
          last_processed_line: entries.length,
          records_processed: validRecordsCount,
          updated_at: new Date().toISOString(),
        };
        await this.storage.stageRecordsBatch(
          FEODOTRACKER_FEED_ID,
          snapshotId,
          lock.lock_generation,
          currentBatch,
          checkpoint
        );
      }

      // Validation Gate (< 5% malformed)
      const effectiveTotal = Math.max(totalCount, validRecordsCount + malformedCount);
      const malformedRate = effectiveTotal > 0 ? malformedCount / effectiveTotal : 0;

      if (malformedRate >= 0.05 && effectiveTotal > 20) {
        snapshot.status = "failed";
        snapshot.error_message = `Feodo Tracker malformed rate exceeded 5%: ${(malformedRate * 100).toFixed(2)}%`;
        await this.storage.saveSnapshot(snapshot);
        const currentActive = await this.storage.getActiveSnapshotId(FEODOTRACKER_FEED_ID);
        return {
          feed_id: FEODOTRACKER_FEED_ID,
          snapshot_id: snapshotId,
          status: "failed",
          total_records: effectiveTotal,
          records_processed: validRecordsCount,
          malformed_records: malformedCount,
          active_snapshot_id: currentActive,
          error: snapshot.error_message,
        };
      }

      snapshot.status = "validated";
      snapshot.total_records = validRecordsCount;
      snapshot.malformed_records = malformedCount;
      await this.storage.saveSnapshot(snapshot);

      // Materialization (14 days TTL for C2 IP indicators)
      const expiresAt = new Date(Date.now() + 14 * 24 * 3600 * 1000).toISOString();
      const materializedIndicators: ThreatIndicator[] = [];
      const materializedObservations: IndicatorObservation[] = [];

      for (const staged of stagedToMaterialize) {
        const indicatorId = generateIndicatorId(staged.indicator_type, staged.lookup_value);
        const observationId = generateObservationId(FEODOTRACKER_FEED_ID, indicatorId, snapshotId);

        materializedObservations.push({
          observation_id: observationId,
          indicator_id: indicatorId,
          feed_id: FEODOTRACKER_FEED_ID,
          upstream_family: FEODOTRACKER_UPSTREAM_FAMILY,
          observed_at: staged.staged_at,
          feed_severity: staged.feed_severity,
          feed_confidence: staged.feed_confidence,
          source_record_id: staged.source_record_id,
          snapshot_id: snapshotId,
          raw_snippet: staged.raw_indicator,
        });

        const indicator: ThreatIndicator = {
          indicator_id: indicatorId,
          snapshot_id: snapshotId,
          feed_id: FEODOTRACKER_FEED_ID,
          indicator_type: staged.indicator_type,
          raw_value: staged.raw_indicator,
          lookup_value: staged.lookup_value,
          derived_variants: [],
          category: "c2",
          severity: staged.feed_severity,
          confidence_score: staged.feed_confidence,
          primary_family: FEODOTRACKER_UPSTREAM_FAMILY,
          independent_families_count: 1,
          observation_count: 1,
          known_raw_variants: [
            {
              raw_value: staged.raw_indicator,
              first_seen: staged.staged_at,
              feed_id: FEODOTRACKER_FEED_ID,
            },
          ],
          first_seen_at: staged.staged_at,
          last_seen_at: staged.staged_at,
          verification_status: staged.feed_severity === "high" ? "online" : "unverified",
          verified_at: staged.staged_at,
          verification_source: FEODOTRACKER_FEED_ID,
          expires_at: expiresAt,
          is_active: true,
          is_revoked: false,
          created_at: staged.staged_at,
          updated_at: staged.staged_at,
        };
        materializedIndicators.push(indicator);
      }

      for (let i = 0; i < materializedIndicators.length; i += BATCH_SIZE) {
        const indSlice = materializedIndicators.slice(i, i + BATCH_SIZE);
        const obsSlice = materializedObservations.slice(i, i + BATCH_SIZE);
        await this.storage.materializeIndicatorsBatch(
          FEODOTRACKER_FEED_ID,
          snapshotId,
          lock.lock_generation,
          indSlice,
          obsSlice
        );
      }

      await this.storage.promoteSnapshot(FEODOTRACKER_FEED_ID, snapshotId, lock.lock_generation);

      return {
        feed_id: FEODOTRACKER_FEED_ID,
        snapshot_id: snapshotId,
        status: "promoted",
        total_records: effectiveTotal,
        records_processed: validRecordsCount,
        malformed_records: malformedCount,
        active_snapshot_id: snapshotId,
      };
    } finally {
      await this.storage.releaseLock(FEODOTRACKER_FEED_ID, this.workerId, lock.lock_generation);
    }
  }
}
