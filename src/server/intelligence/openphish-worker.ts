/**
 * ShieldOne OpenPhish Threat Intelligence Worker
 *
 * Source: OpenPhish Community Feed
 * Official Website: https://openphish.com/
 * Feed URL: https://openphish.com/feed.txt
 *
 * LICENSE RESTRICTION NOTICE (User Integration Safeguard 2):
 * OpenPhish Community Feed is licensed strictly for NON-COMMERCIAL USE ONLY.
 * In accordance with ShieldOne's distribution policy, this feed must remain
 * disabled by default for commercial distribution builds unless a commercial
 * license subscription is acquired from OpenPhish.
 *
 * Update Frequency: Every 12 hours
 * Indicator Type: URL (with derived domain extraction)
 * Retention TTL: 12 hours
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

export const OPENPHISH_FEED_ID = "openphish";
export const OPENPHISH_UPSTREAM_FAMILY = "openphish";
export const OPENPHISH_DEFAULT_URL = "https://openphish.com/feed.txt";
export const BATCH_SIZE = 200;
export const DEFAULT_LEASE_MS = 60000;

/**
 * Parses a single URL line from OpenPhish feed.
 */
export function parseOpenPhishLine(line: string): string | null {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith("#")) {
    return null;
  }
  if (!trimmed.startsWith("http://") && !trimmed.startsWith("https://")) {
    return null;
  }
  return trimmed;
}

/**
 * Parses full OpenPhish plain-text payload.
 */
export function parseOpenPhishPayload(payloadText: string): {
  urls: string[];
  malformedCount: number;
  totalLines: number;
} {
  const lines = payloadText.split(/\r?\n/);
  const urls: string[] = [];
  let malformedCount = 0;
  let dataLinesCount = 0;

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) {
      continue;
    }
    dataLinesCount++;
    const parsed = parseOpenPhishLine(line);
    if (!parsed) {
      malformedCount++;
      continue;
    }
    urls.push(parsed);
  }

  return {
    urls,
    malformedCount,
    totalLines: dataLinesCount,
  };
}

export interface OpenPhishIngestionResult {
  feed_id: string;
  snapshot_id: string;
  status: "promoted" | "failed";
  total_records: number;
  records_processed: number;
  malformed_records: number;
  active_snapshot_id: string | null;
  error?: string;
}

export class OpenPhishIngestionWorker {
  constructor(
    private storage: IFeedStorage,
    private workerId: string = `worker-openphish-${Math.random().toString(36).substring(2, 9)}`,
    private feedUrl: string = OPENPHISH_DEFAULT_URL
  ) {}

  async execute(customPayload?: Buffer | string): Promise<OpenPhishIngestionResult> {
    const lock = await this.storage.acquireLock(OPENPHISH_FEED_ID, this.workerId, DEFAULT_LEASE_MS);

    try {
      let payloadBuffer: Buffer;
      if (customPayload) {
        payloadBuffer = typeof customPayload === "string" ? Buffer.from(customPayload, "utf-8") : customPayload;
      } else {
        const response: SafeFetchResponse = await safeFetchFeed(this.feedUrl);
        payloadBuffer = response.body;
      }

      const payloadHash = sha256Hex(payloadBuffer);
      const snapshotId = generateSnapshotId(OPENPHISH_FEED_ID, payloadBuffer);
      const payloadText = payloadBuffer.toString("utf-8");

      const { urls, malformedCount, totalLines } = parseOpenPhishPayload(payloadText);

      // Checkpoint
      const existingCheckpoint = await this.storage.getCheckpoint(OPENPHISH_FEED_ID);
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
          feed_id: OPENPHISH_FEED_ID,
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

      for (let i = startIndex; i < urls.length; i++) {
        const rawUrl = urls[i];
        const lookupValue = computeLookupValue(rawUrl);
        if (!lookupValue) continue;

        const sourceRecordId = generateSourceRecordId(OPENPHISH_FEED_ID, snapshotId, rawUrl);
        const severity: IndicatorSeverity = "high";
        const confidence = 75;

        const record: StagedRecord = {
          source_record_id: sourceRecordId,
          snapshot_id: snapshotId,
          feed_id: OPENPHISH_FEED_ID,
          indicator_type: "url",
          raw_indicator: rawUrl,
          lookup_value: lookupValue,
          feed_severity: severity,
          feed_confidence: confidence,
          feed_metadata: {
            upstream_family: OPENPHISH_UPSTREAM_FAMILY,
            license: "Non-commercial Community",
          },
          staged_at: new Date().toISOString(),
        };

        currentBatch.push(record);
        stagedToMaterialize.push(record);
        validRecordsCount++;

        if (currentBatch.length >= BATCH_SIZE) {
          const checkpoint = {
            feed_id: OPENPHISH_FEED_ID,
            snapshot_id: snapshotId,
            lock_generation: lock.lock_generation,
            last_processed_line: i + 1,
            records_processed: validRecordsCount,
            updated_at: new Date().toISOString(),
          };
          await this.storage.stageRecordsBatch(
            OPENPHISH_FEED_ID,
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
          feed_id: OPENPHISH_FEED_ID,
          snapshot_id: snapshotId,
          lock_generation: lock.lock_generation,
          last_processed_line: urls.length,
          records_processed: validRecordsCount,
          updated_at: new Date().toISOString(),
        };
        await this.storage.stageRecordsBatch(
          OPENPHISH_FEED_ID,
          snapshotId,
          lock.lock_generation,
          currentBatch,
          checkpoint
        );
      }

      // Validation Gate (< 5% malformed)
      const effectiveTotal = Math.max(totalLines, validRecordsCount + malformedCount);
      const malformedRate = effectiveTotal > 0 ? malformedCount / effectiveTotal : 0;

      if (malformedRate >= 0.05 && effectiveTotal > 20) {
        snapshot.status = "failed";
        snapshot.error_message = `OpenPhish malformed rate exceeded 5%: ${(malformedRate * 100).toFixed(2)}%`;
        await this.storage.saveSnapshot(snapshot);
        const currentActive = await this.storage.getActiveSnapshotId(OPENPHISH_FEED_ID);
        return {
          feed_id: OPENPHISH_FEED_ID,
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

      // Materialization (12 hours TTL for OpenPhish rapid rotation)
      const expiresAt = new Date(Date.now() + 12 * 3600 * 1000).toISOString();
      const materializedIndicators: ThreatIndicator[] = [];
      const materializedObservations: IndicatorObservation[] = [];

      for (const staged of stagedToMaterialize) {
        const indicatorId = generateIndicatorId(staged.indicator_type, staged.lookup_value);
        const observationId = generateObservationId(OPENPHISH_FEED_ID, indicatorId, snapshotId);

        materializedObservations.push({
          observation_id: observationId,
          indicator_id: indicatorId,
          feed_id: OPENPHISH_FEED_ID,
          upstream_family: OPENPHISH_UPSTREAM_FAMILY,
          observed_at: staged.staged_at,
          feed_severity: staged.feed_severity,
          feed_confidence: staged.feed_confidence,
          source_record_id: staged.source_record_id,
          snapshot_id: snapshotId,
          raw_snippet: staged.raw_indicator.substring(0, 1024),
        });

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
          // ignore parse errors
        }

        const indicator: ThreatIndicator = {
          indicator_id: indicatorId,
          snapshot_id: snapshotId,
          feed_id: OPENPHISH_FEED_ID,
          indicator_type: staged.indicator_type,
          raw_value: staged.raw_indicator,
          lookup_value: staged.lookup_value,
          derived_variants: derivedVariants,
          category: "phishing",
          severity: staged.feed_severity,
          confidence_score: staged.feed_confidence,
          primary_family: OPENPHISH_UPSTREAM_FAMILY,
          independent_families_count: 1,
          observation_count: 1,
          known_raw_variants: [
            {
              raw_value: staged.raw_indicator,
              first_seen: staged.staged_at,
              feed_id: OPENPHISH_FEED_ID,
            },
          ],
          first_seen_at: staged.staged_at,
          last_seen_at: staged.staged_at,
          verification_status: "online",
          verified_at: staged.staged_at,
          verification_source: OPENPHISH_FEED_ID,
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
          OPENPHISH_FEED_ID,
          snapshotId,
          lock.lock_generation,
          indSlice,
          obsSlice
        );
      }

      await this.storage.promoteSnapshot(OPENPHISH_FEED_ID, snapshotId, lock.lock_generation);

      return {
        feed_id: OPENPHISH_FEED_ID,
        snapshot_id: snapshotId,
        status: "promoted",
        total_records: effectiveTotal,
        records_processed: validRecordsCount,
        malformed_records: malformedCount,
        active_snapshot_id: snapshotId,
      };
    } finally {
      await this.storage.releaseLock(OPENPHISH_FEED_ID, this.workerId, lock.lock_generation);
    }
  }
}
