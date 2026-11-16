/**
 * ShieldOne PhishTank Threat Intelligence Worker
 *
 * Source: PhishTank (OpenDNS / Cisco Talos)
 * Official Documentation: https://phishtank.org/developer_info.php
 * Bulk Feed: https://data.phishtank.com/data/online-valid.json
 * API Endpoint: https://checkurl.phishtank.com/checkurl/
 *
 * License: Creative Commons Attribution-ShareAlike 4.0 International (CC BY-SA 4.0)
 * Commercial use permitted with attribution and share-alike.
 * Update Frequency: Bulk feed updated hourly; API real-time.
 */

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
} from "./feed-types";
import type { IFeedStorage } from "./feed-storage";
import { safeFetchFeed, type SafeFetchResponse } from "./safe-fetch";

export const PHISHTANK_FEED_ID = "phishtank";
export const PHISHTANK_UPSTREAM_FAMILY = "phishtank";
export const PHISHTANK_DEFAULT_URL = "https://data.phishtank.com/data/online-valid.json";
export const BATCH_SIZE = 200;
export const DEFAULT_LEASE_MS = 60000;

export interface ParsedPhishTankEntry {
  phish_id: string;
  url: string;
  phish_detail_url?: string;
  submission_time: string;
  verified: boolean;
  verification_time?: string | null;
  online: boolean;
  target?: string;
}

/**
 * Parses a raw PhishTank record into normalized item.
 */
export function parsePhishTankRecord(raw: any): ParsedPhishTankEntry | null {
  if (!raw || typeof raw !== "object") return null;

  const rawUrl = String(raw.url || "").trim();
  if (!rawUrl || (!rawUrl.startsWith("http://") && !rawUrl.startsWith("https://"))) {
    return null;
  }

  const isVerified =
    raw.verified === "yes" ||
    raw.verified === true ||
    raw.verified === "true" ||
    raw.verified === 1;

  const isOnline =
    raw.online === "yes" ||
    raw.online === true ||
    raw.online === "true" ||
    raw.online === 1;

  return {
    phish_id: String(raw.phish_id || sha256Hex(rawUrl).substring(0, 12)),
    url: rawUrl,
    phish_detail_url: raw.phish_detail_url ? String(raw.phish_detail_url) : undefined,
    submission_time: raw.submission_time ? String(raw.submission_time) : new Date().toISOString(),
    verified: isVerified,
    verification_time: raw.verification_time ? String(raw.verification_time) : null,
    online: isOnline,
    target: raw.target ? String(raw.target).trim() : undefined,
  };
}

/**
 * Parses full PhishTank JSON payload.
 */
export function parsePhishTankPayload(payloadText: string): {
  entries: ParsedPhishTankEntry[];
  malformedCount: number;
  totalCount: number;
} {
  const trimmed = payloadText.trim();
  if (!trimmed) {
    return { entries: [], malformedCount: 0, totalCount: 0 };
  }

  let list: any[];
  try {
    list = JSON.parse(trimmed);
    if (!Array.isArray(list)) {
      list = (list as any).results || (list as any).data || [];
    }
  } catch {
    return { entries: [], malformedCount: 1, totalCount: 1 };
  }

  const entries: ParsedPhishTankEntry[] = [];
  let malformedCount = 0;

  for (const item of list) {
    const parsed = parsePhishTankRecord(item);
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

export interface PhishTankIngestionResult {
  feed_id: string;
  snapshot_id: string;
  status: "promoted" | "failed";
  total_records: number;
  records_processed: number;
  malformed_records: number;
  active_snapshot_id: string | null;
  error?: string;
}

export class PhishTankIngestionWorker {
  constructor(
    private storage: IFeedStorage,
    private workerId: string = `worker-phishtank-${Math.random().toString(36).substring(2, 9)}`,
    private feedUrl: string = PHISHTANK_DEFAULT_URL
  ) {}

  async execute(customPayload?: Buffer | string): Promise<PhishTankIngestionResult> {
    const lock = await this.storage.acquireLock(PHISHTANK_FEED_ID, this.workerId, DEFAULT_LEASE_MS);

    try {
      let payloadBuffer: Buffer;
      if (customPayload) {
        payloadBuffer = typeof customPayload === "string" ? Buffer.from(customPayload, "utf-8") : customPayload;
      } else {
        const appKey = process.env.PHISHTANK_APP_KEY;
        const targetUrl = appKey
          ? `https://data.phishtank.com/data/${appKey}/online-valid.json`
          : this.feedUrl;

        const response: SafeFetchResponse = await safeFetchFeed(targetUrl, {
          headers: {
            "User-Agent": "phishtank/ShieldOne-Cybersecurity",
          },
        });
        payloadBuffer = response.body;
      }

      const payloadHash = sha256Hex(payloadBuffer);
      const snapshotId = generateSnapshotId(PHISHTANK_FEED_ID, payloadBuffer);
      const payloadText = payloadBuffer.toString("utf-8");

      const { entries, malformedCount, totalCount } = parsePhishTankPayload(payloadText);

      // Checkpoint check
      const existingCheckpoint = await this.storage.getCheckpoint(PHISHTANK_FEED_ID);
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
          feed_id: PHISHTANK_FEED_ID,
          created_at: new Date().toISOString(),
          status: "staging",
          total_records: 0,
          malformed_records: 0,
          sha256: payloadHash,
          byte_size: payloadBuffer.length,
        };
        await this.storage.saveSnapshot(snapshot);
      }

      // Staging
      let validRecordsCount = recordsProcessedSoFar;
      let currentBatch: StagedRecord[] = [];
      const stagedToMaterialize: StagedRecord[] = [];

      for (let i = startIndex; i < entries.length; i++) {
        const entry = entries[i];
        const lookupValue = computeLookupValue(entry.url);
        if (!lookupValue) continue;

        const sourceRecordId = generateSourceRecordId(PHISHTANK_FEED_ID, snapshotId, entry.url);
        const severity: IndicatorSeverity = entry.verified ? "high" : "medium";
        const confidence = entry.verified ? 85 : 55;

        const record: StagedRecord = {
          source_record_id: sourceRecordId,
          snapshot_id: snapshotId,
          feed_id: PHISHTANK_FEED_ID,
          indicator_type: "url",
          raw_indicator: entry.url,
          lookup_value: lookupValue,
          feed_severity: severity,
          feed_confidence: confidence,
          feed_metadata: {
            phish_id: entry.phish_id,
            target_brand: entry.target || "Unknown",
            verified: entry.verified,
            online: entry.online,
            submission_time: entry.submission_time,
            verification_time: entry.verification_time,
            upstream_family: PHISHTANK_UPSTREAM_FAMILY,
          },
          staged_at: new Date().toISOString(),
        };

        currentBatch.push(record);
        stagedToMaterialize.push(record);
        validRecordsCount++;

        if (currentBatch.length >= BATCH_SIZE) {
          const checkpoint = {
            feed_id: PHISHTANK_FEED_ID,
            snapshot_id: snapshotId,
            lock_generation: lock.lock_generation,
            last_processed_line: i + 1,
            records_processed: validRecordsCount,
            updated_at: new Date().toISOString(),
          };
          await this.storage.stageRecordsBatch(
            PHISHTANK_FEED_ID,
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
          feed_id: PHISHTANK_FEED_ID,
          snapshot_id: snapshotId,
          lock_generation: lock.lock_generation,
          last_processed_line: entries.length,
          records_processed: validRecordsCount,
          updated_at: new Date().toISOString(),
        };
        await this.storage.stageRecordsBatch(
          PHISHTANK_FEED_ID,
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
        snapshot.error_message = `PhishTank malformed rate exceeded 5%: ${(malformedRate * 100).toFixed(2)}%`;
        await this.storage.saveSnapshot(snapshot);
        const currentActive = await this.storage.getActiveSnapshotId(PHISHTANK_FEED_ID);
        return {
          feed_id: PHISHTANK_FEED_ID,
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

      // Materialization (7 days TTL for phishing sites)
      const expiresAt = new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString();
      const materializedIndicators: ThreatIndicator[] = [];
      const materializedObservations: IndicatorObservation[] = [];

      for (const staged of stagedToMaterialize) {
        const indicatorId = generateIndicatorId(staged.indicator_type, staged.lookup_value);
        const observationId = generateObservationId(PHISHTANK_FEED_ID, indicatorId, snapshotId);

        materializedObservations.push({
          observation_id: observationId,
          indicator_id: indicatorId,
          feed_id: PHISHTANK_FEED_ID,
          upstream_family: PHISHTANK_UPSTREAM_FAMILY,
          observed_at: staged.staged_at,
          feed_severity: staged.feed_severity,
          feed_confidence: staged.feed_confidence,
          source_record_id: staged.source_record_id,
          snapshot_id: snapshotId,
          raw_snippet: staged.raw_indicator.substring(0, 1024),
        });

        // Extract host for derived domain variant
        const derivedVariants: Array<{
          type: "path_variant" | "stripped_analytics" | "subdomain_variant";
          value: string;
          method: string;
        }> = [];

        try {
          const parsedUrl = new URL(staged.raw_indicator);
          const domain = parsedUrl.hostname.toLowerCase();
          const canon = canonicalizeDomain(domain);
          if (canon.isValid) {
            derivedVariants.push({
              type: "subdomain_variant",
              value: canon.punycode || canon.unicode,
              method: "host_extraction",
            });
          }
        } catch {
          // url parsing error
        }

        const indicator: ThreatIndicator = {
          indicator_id: indicatorId,
          snapshot_id: snapshotId,
          feed_id: PHISHTANK_FEED_ID,
          indicator_type: staged.indicator_type,
          raw_value: staged.raw_indicator,
          lookup_value: staged.lookup_value,
          derived_variants: derivedVariants,
          category: "phishing",
          severity: staged.feed_severity,
          confidence_score: staged.feed_confidence,
          primary_family: PHISHTANK_UPSTREAM_FAMILY,
          independent_families_count: 1,
          observation_count: 1,
          known_raw_variants: [
            {
              raw_value: staged.raw_indicator,
              first_seen: staged.staged_at,
              feed_id: PHISHTANK_FEED_ID,
            },
          ],
          first_seen_at: staged.staged_at,
          last_seen_at: staged.staged_at,
          verification_status: staged.feed_severity === "high" ? "online" : "unverified",
          verified_at: staged.staged_at,
          verification_source: PHISHTANK_FEED_ID,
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
          PHISHTANK_FEED_ID,
          snapshotId,
          lock.lock_generation,
          indSlice,
          obsSlice
        );
      }

      await this.storage.promoteSnapshot(PHISHTANK_FEED_ID, snapshotId, lock.lock_generation);

      return {
        feed_id: PHISHTANK_FEED_ID,
        snapshot_id: snapshotId,
        status: "promoted",
        total_records: effectiveTotal,
        records_processed: validRecordsCount,
        malformed_records: malformedCount,
        active_snapshot_id: snapshotId,
      };
    } finally {
      await this.storage.releaseLock(PHISHTANK_FEED_ID, this.workerId, lock.lock_generation);
    }
  }
}

/**
 * Checks a URL against PhishTank real-time API.
 * Endpoint: POST https://checkurl.phishtank.com/checkurl/
 */
export async function lookupPhishTankApi(
  urlToCheck: string,
  appKey?: string
): Promise<{
  in_database: boolean;
  phish_id?: string;
  phish_detail_page?: string;
  verified?: boolean;
  verified_at?: string;
  valid?: boolean;
} | null> {
  const key = appKey || process.env.PHISHTANK_APP_KEY;
  try {
    const postBody = new URLSearchParams({
      url: urlToCheck,
      format: "json",
      ...(key ? { app_key: key } : {}),
    }).toString();

    const response = await safeFetchFeed("https://checkurl.phishtank.com/checkurl/", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        "User-Agent": "phishtank/ShieldOne-Cybersecurity",
      },
      body: postBody,
    });

    const data = JSON.parse(response.body.toString("utf-8"));
    const results = data.results;
    if (results && results.in_database) {
      return {
        in_database: true,
        phish_id: String(results.phish_id),
        phish_detail_page: results.phish_detail_page,
        verified: results.verified === "y" || results.verified === true,
        verified_at: results.verified_at,
        valid: results.valid === "y" || results.valid === true,
      };
    }
    return { in_database: false };
  } catch {
    return null;
  }
}
