/**
 * ShieldOne SSLBL (SSL Blacklist) Threat Intelligence Worker
 *
 * Source: SSL Blacklist (abuse.ch)
 * Official Documentation: https://sslbl.abuse.ch/
 * Feeds:
 *   - Malicious SSL Certificate SHA1: https://sslbl.abuse.ch/blacklist/sslblacklist.csv
 *   - Malicious TLS Client JA3: https://sslbl.abuse.ch/blacklist/ja3_fingerprints.csv
 *
 * STRICT SEPARATION REQUIREMENT (User Integration Safeguard 4):
 * Verified SSLBL fingerprint formats are strictly separated:
 *   - SSL/TLS Certificate Fingerprints: 40-character SHA1 hex (`certificate_fingerprint`)
 *   - TLS Client Fingerprints: 32-character MD5 hex (`ja3_fingerprint`)
 * SHA1 certificate fingerprints, JA3 client hashes, and JA4 must NEVER be mixed.
 *
 * License: CC0 1.0 Universal (Public Domain)
 * Update Frequency: Daily
 * Retention TTL: 90 days
 */

import {
  generateSourceRecordId,
  generateObservationId,
  generateIndicatorId,
  generateSnapshotId,
  normalizeCertificateFingerprint,
  normalizeJa3,
  sha256Hex,
} from "./feed-schema";
import type {
  FeedSnapshot,
  StagedRecord,
  ThreatIndicator,
  IndicatorObservation,
  IndicatorSeverity,
  IndicatorType,
} from "./feed-types";
import type { IFeedStorage } from "./feed-storage";
import { safeFetchFeed, type SafeFetchResponse } from "./safe-fetch";

export const SSLBL_FEED_ID = "sslbl";
export const SSLBL_UPSTREAM_FAMILY = "abusech";
export const SSLBL_CERT_URL = "https://sslbl.abuse.ch/blacklist/sslblacklist.csv";
export const SSLBL_JA3_URL = "https://sslbl.abuse.ch/blacklist/ja3_fingerprints.csv";
export const BATCH_SIZE = 200;
export const DEFAULT_LEASE_MS = 60000;

export interface ParsedSslblItem {
  fingerprint: string;
  fingerprint_type: "sha1_certificate" | "ja3_client";
  listing_reason: string;
  listing_date: string;
  last_seen?: string;
}

/**
 * Parses a line from the SSL Blacklist SHA1 CSV.
 * Format: Listingdate,SHA1,Listingreason
 */
export function parseSslblCertCsvLine(line: string): ParsedSslblItem | null {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith("#")) {
    return null;
  }

  const parts = trimmed.split(",").map((p) => p.trim());
  if (parts.length < 3) return null;

  const [date, rawSha1, ...reasonParts] = parts;
  const normalizedSha1 = normalizeCertificateFingerprint(rawSha1);
  if (!normalizedSha1) return null;

  return {
    fingerprint: normalizedSha1,
    fingerprint_type: "sha1_certificate",
    listing_date: date || new Date().toISOString(),
    listing_reason: reasonParts.join(",").replace(/^"|"$/g, "").trim() || "Malicious C2 SSL Certificate",
  };
}

/**
 * Parses a line from the SSLBL JA3 CSV.
 * Format: JA3,first_seen,last_seen,Listingreason
 */
export function parseSslblJa3CsvLine(line: string): ParsedSslblItem | null {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith("#")) {
    return null;
  }

  const parts = trimmed.split(",").map((p) => p.trim());
  if (parts.length < 4) return null;

  const [rawJa3, firstSeen, lastSeen, ...reasonParts] = parts;
  const normalizedJa3 = normalizeJa3(rawJa3);
  if (!normalizedJa3) return null;

  return {
    fingerprint: normalizedJa3,
    fingerprint_type: "ja3_client",
    listing_date: firstSeen || new Date().toISOString(),
    last_seen: lastSeen || undefined,
    listing_reason: reasonParts.join(",").replace(/^"|"$/g, "").trim() || "Malicious TLS Client Fingerprint",
  };
}

/**
 * Parses combined or single SSLBL payload.
 */
export function parseSslblPayload(
  payloadText: string,
  type: "cert" | "ja3" | "both" = "both"
): {
  items: ParsedSslblItem[];
  malformedCount: number;
  totalLines: number;
} {
  const lines = payloadText.split(/\r?\n/);
  const items: ParsedSslblItem[] = [];
  let malformedCount = 0;
  let dataLinesCount = 0;

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    dataLinesCount++;

    let parsed: ParsedSslblItem | null = null;
    if (type === "cert") {
      parsed = parseSslblCertCsvLine(line);
    } else if (type === "ja3") {
      parsed = parseSslblJa3CsvLine(line);
    } else {
      parsed = parseSslblCertCsvLine(line) || parseSslblJa3CsvLine(line);
    }

    if (!parsed) {
      malformedCount++;
    } else {
      items.push(parsed);
    }
  }

  return {
    items,
    malformedCount,
    totalLines: dataLinesCount,
  };
}

export interface SslblIngestionResult {
  feed_id: string;
  snapshot_id: string;
  status: "promoted" | "failed";
  total_records: number;
  records_processed: number;
  malformed_records: number;
  active_snapshot_id: string | null;
  error?: string;
}

export class SslblIngestionWorker {
  constructor(
    private storage: IFeedStorage,
    private workerId: string = `worker-sslbl-${Math.random().toString(36).substring(2, 9)}`,
    private certUrl: string = SSLBL_CERT_URL,
    private ja3Url: string = SSLBL_JA3_URL
  ) {}

  async execute(customPayload?: Buffer | string, type: "cert" | "ja3" | "both" = "both"): Promise<SslblIngestionResult> {
    const lock = await this.storage.acquireLock(SSLBL_FEED_ID, this.workerId, DEFAULT_LEASE_MS);

    try {
      let payloadBuffer: Buffer;
      if (customPayload) {
        payloadBuffer = typeof customPayload === "string" ? Buffer.from(customPayload, "utf-8") : customPayload;
      } else {
        if (type === "both") {
          const [certRes, ja3Res] = await Promise.all([
            safeFetchFeed(this.certUrl),
            safeFetchFeed(this.ja3Url),
          ]);
          payloadBuffer = Buffer.concat([
            certRes.body,
            Buffer.from("\n"),
            ja3Res.body,
          ]);
        } else {
          const fetchUrl = type === "cert" ? this.certUrl : this.ja3Url;
          const response: SafeFetchResponse = await safeFetchFeed(fetchUrl);
          payloadBuffer = response.body;
        }
      }

      const payloadHash = sha256Hex(payloadBuffer);
      const snapshotId = generateSnapshotId(SSLBL_FEED_ID, payloadBuffer);
      const payloadText = payloadBuffer.toString("utf-8");

      const { items, malformedCount, totalLines } = parseSslblPayload(payloadText, type);

      const existingCheckpoint = await this.storage.getCheckpoint(SSLBL_FEED_ID);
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
          feed_id: SSLBL_FEED_ID,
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

      for (let i = startIndex; i < items.length; i++) {
        const item = items[i];
        const indicatorType: IndicatorType =
          item.fingerprint_type === "sha1_certificate"
            ? "certificate_fingerprint"
            : "ja3_fingerprint";

        const sourceRecordId = generateSourceRecordId(
          SSLBL_FEED_ID,
          snapshotId,
          `${item.fingerprint_type}:${item.fingerprint}`
        );
        const severity: IndicatorSeverity = "critical";
        const confidence = 90;

        const record: StagedRecord = {
          source_record_id: sourceRecordId,
          snapshot_id: snapshotId,
          feed_id: SSLBL_FEED_ID,
          indicator_type: indicatorType,
          raw_indicator: item.fingerprint,
          lookup_value: item.fingerprint,
          feed_severity: severity,
          feed_confidence: confidence,
          feed_metadata: {
            fingerprint_type: item.fingerprint_type,
            listing_reason: item.listing_reason,
            listing_date: item.listing_date,
            last_seen: item.last_seen,
            upstream_family: SSLBL_UPSTREAM_FAMILY,
          },
          staged_at: new Date().toISOString(),
        };

        currentBatch.push(record);
        stagedToMaterialize.push(record);
        validRecordsCount++;

        if (currentBatch.length >= BATCH_SIZE) {
          const checkpoint = {
            feed_id: SSLBL_FEED_ID,
            snapshot_id: snapshotId,
            lock_generation: lock.lock_generation,
            last_processed_line: i + 1,
            records_processed: validRecordsCount,
            updated_at: new Date().toISOString(),
          };
          await this.storage.stageRecordsBatch(
            SSLBL_FEED_ID,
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
          feed_id: SSLBL_FEED_ID,
          snapshot_id: snapshotId,
          lock_generation: lock.lock_generation,
          last_processed_line: items.length,
          records_processed: validRecordsCount,
          updated_at: new Date().toISOString(),
        };
        await this.storage.stageRecordsBatch(
          SSLBL_FEED_ID,
          snapshotId,
          lock.lock_generation,
          currentBatch,
          checkpoint
        );
      }

      const effectiveTotal = Math.max(totalLines, validRecordsCount + malformedCount);
      const malformedRate = effectiveTotal > 0 ? malformedCount / effectiveTotal : 0;

      if (malformedRate >= 0.05 && effectiveTotal > 20) {
        snapshot.status = "failed";
        snapshot.error_message = `SSLBL malformed rate exceeded 5%: ${(malformedRate * 100).toFixed(2)}%`;
        await this.storage.saveSnapshot(snapshot);
        const currentActive = await this.storage.getActiveSnapshotId(SSLBL_FEED_ID);
        return {
          feed_id: SSLBL_FEED_ID,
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

      // Materialization (90 days TTL for C2 certificate & JA3 fingerprints)
      const expiresAt = new Date(Date.now() + 90 * 24 * 3600 * 1000).toISOString();
      const materializedIndicators: ThreatIndicator[] = [];
      const materializedObservations: IndicatorObservation[] = [];

      for (const staged of stagedToMaterialize) {
        const indicatorId = generateIndicatorId(staged.indicator_type, staged.lookup_value);
        const observationId = generateObservationId(SSLBL_FEED_ID, indicatorId, snapshotId);

        materializedObservations.push({
          observation_id: observationId,
          indicator_id: indicatorId,
          feed_id: SSLBL_FEED_ID,
          upstream_family: SSLBL_UPSTREAM_FAMILY,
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
          feed_id: SSLBL_FEED_ID,
          indicator_type: staged.indicator_type,
          raw_value: staged.raw_indicator,
          lookup_value: staged.lookup_value,
          derived_variants: [],
          category: "c2",
          severity: staged.feed_severity,
          confidence_score: staged.feed_confidence,
          primary_family: SSLBL_UPSTREAM_FAMILY,
          independent_families_count: 1,
          observation_count: 1,
          known_raw_variants: [
            {
              raw_value: staged.raw_indicator,
              first_seen: staged.staged_at,
              feed_id: SSLBL_FEED_ID,
            },
          ],
          first_seen_at: staged.staged_at,
          last_seen_at: staged.staged_at,
          verification_status: "online",
          verified_at: staged.staged_at,
          verification_source: SSLBL_FEED_ID,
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
          SSLBL_FEED_ID,
          snapshotId,
          lock.lock_generation,
          indSlice,
          obsSlice
        );
      }

      await this.storage.promoteSnapshot(SSLBL_FEED_ID, snapshotId, lock.lock_generation);

      return {
        feed_id: SSLBL_FEED_ID,
        snapshot_id: snapshotId,
        status: "promoted",
        total_records: effectiveTotal,
        records_processed: validRecordsCount,
        malformed_records: malformedCount,
        active_snapshot_id: snapshotId,
      };
    } finally {
      await this.storage.releaseLock(SSLBL_FEED_ID, this.workerId, lock.lock_generation);
    }
  }
}
