/**
 * ShieldOne MISP Open Source Threat Intelligence Adapter
 *
 * Implements discovery, manifest reading, parsing, and ingestion of structured
 * OSINT threat intelligence from approved MISP project feeds.
 *
 * Curated Allowlist Feeds (User Integration Safeguard 5):
 * 1. CIRCL OSINT Feed: https://www.circl.lu/doc/misp/feed-osint/
 *    Published by CIRCL (Computer Incident Response Center Luxembourg).
 *    License: Open Source Intelligence (CC0 / Public Domain for defense).
 * 2. Botvrij.eu OSINT Feed: https://www.botvrij.eu/data/feed-osint/
 *    Published by the Botvrij project for free cyber threat intelligence.
 *    License: Open Source Community (CC0 / Open OSINT).
 *
 * Indicator Types Supported: url, domain, ip, sha256, sha1, md5
 * Update Frequency: Daily
 * Retention TTL: 30 days
 */

import {
  generateSourceRecordId,
  generateObservationId,
  generateIndicatorId,
  generateSnapshotId,
  computeLookupValue,
  canonicalizeDomain,
  normalizeHash,
  isPrivateIp,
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

export const MISP_CIRCL_FEED_ID = "misp_circl";
export const MISP_BOTVRIJ_FEED_ID = "misp_botvrij";
export const MISP_UPSTREAM_FAMILY = "misp";

export const CIRCL_BASE_URL = "https://www.circl.lu/doc/misp/feed-osint/";
export const BOTVRIJ_BASE_URL = "https://www.botvrij.eu/data/feed-osint/";

export const BATCH_SIZE = 200;
export const DEFAULT_LEASE_MS = 60000;

export interface ParsedMispAttribute {
  uuid: string;
  type: string;
  category: string;
  value: string;
  comment?: string;
  timestamp?: string;
}

export interface NormalizedMispIndicator {
  indicatorType: IndicatorType;
  lookupValue: string;
  rawValue: string;
  category: FeedCategory;
  severity: IndicatorSeverity;
  confidence: number;
  comment?: string;
  uuid: string;
}

/**
 * Maps MISP attribute types to canonical IndicatorType and normalizes value.
 */
export function normalizeMispAttribute(attr: ParsedMispAttribute): NormalizedMispIndicator | null {
  const rawValue = String(attr.value || "").trim();
  if (!rawValue) return null;

  const rawType = String(attr.type || "").toLowerCase().trim();
  const rawCat = String(attr.category || "").toLowerCase().trim();
  const comment = attr.comment ? String(attr.comment).trim() : "";

  // Category mapping
  let category: FeedCategory = "malware";
  if (rawCat.includes("c2") || rawCat.includes("command and control") || rawCat.includes("network activity")) {
    category = "c2";
  } else if (rawCat.includes("phishing") || rawCat.includes("social engineering")) {
    category = "phishing";
  }

  // Severity and confidence
  const isHighRisk = /ransomware|apt\d+|zero-day|cve-|exploit/i.test(comment);
  const severity: IndicatorSeverity = isHighRisk ? "high" : "medium";
  const confidence = isHighRisk ? 75 : 65;

  // Type mapping and normalization
  if (rawType === "url" || rawType === "uri") {
    if (!rawValue.startsWith("http://") && !rawValue.startsWith("https://")) return null;
    const lookup = computeLookupValue(rawValue);
    if (!lookup) return null;
    return {
      indicatorType: "url",
      lookupValue: lookup,
      rawValue,
      category,
      severity,
      confidence,
      comment,
      uuid: attr.uuid || sha256Hex(rawValue).substring(0, 16),
    };
  }

  if (rawType === "domain" || rawType === "hostname" || rawType === "domain|ip") {
    const domainVal = rawType === "domain|ip" ? rawValue.split("|")[0].trim() : rawValue;
    const canon = canonicalizeDomain(domainVal);
    if (!canon.isValid) return null;
    return {
      indicatorType: "domain",
      lookupValue: canon.punycode || canon.unicode,
      rawValue: domainVal,
      category,
      severity,
      confidence,
      comment,
      uuid: attr.uuid || sha256Hex(domainVal).substring(0, 16),
    };
  }

  if (rawType === "ip-dst" || rawType === "ip-src" || rawType === "ip") {
    if (isPrivateIp(rawValue)) return null;
    return {
      indicatorType: "ip",
      lookupValue: rawValue.toLowerCase(),
      rawValue,
      category: category === "phishing" ? "phishing" : "c2",
      severity,
      confidence,
      comment,
      uuid: attr.uuid || sha256Hex(rawValue).substring(0, 16),
    };
  }

  // Hash types
  if (rawType === "sha256") {
    const norm = normalizeHash(rawValue);
    if (!norm || norm.type !== "sha256") return null;
    return {
      indicatorType: "sha256",
      lookupValue: norm.hash,
      rawValue,
      category: "malware",
      severity,
      confidence,
      comment,
      uuid: attr.uuid || norm.hash.substring(0, 16),
    };
  }

  if (rawType === "sha1") {
    const norm = normalizeHash(rawValue);
    if (!norm || norm.type !== "sha1") return null;
    return {
      indicatorType: "sha1",
      lookupValue: norm.hash,
      rawValue,
      category: "malware",
      severity,
      confidence,
      comment,
      uuid: attr.uuid || norm.hash.substring(0, 16),
    };
  }

  if (rawType === "md5") {
    const norm = normalizeHash(rawValue);
    if (!norm || norm.type !== "md5") return null;
    return {
      indicatorType: "md5",
      lookupValue: norm.hash,
      rawValue,
      category: "malware",
      severity,
      confidence,
      comment,
      uuid: attr.uuid || norm.hash.substring(0, 16),
    };
  }

  return null;
}

/**
 * Parses a MISP event JSON object.
 */
export function parseMispEventJson(jsonText: string): {
  indicators: NormalizedMispIndicator[];
  eventInfo: string;
} {
  try {
    const data = JSON.parse(jsonText);
    const event = data.Event || data;
    const eventInfo = String(event.info || "MISP OSINT Event");
    const rawAttrs: any[] = Array.isArray(event.Attribute) ? event.Attribute : [];

    const indicators: NormalizedMispIndicator[] = [];
    for (const raw of rawAttrs) {
      const parsed = normalizeMispAttribute({
        uuid: String(raw.uuid || ""),
        type: String(raw.type || ""),
        category: String(raw.category || ""),
        value: String(raw.value || ""),
        comment: raw.comment ? String(raw.comment) : undefined,
        timestamp: raw.timestamp ? String(raw.timestamp) : undefined,
      });
      if (parsed) indicators.push(parsed);
    }

    return { indicators, eventInfo };
  } catch {
    return { indicators: [], eventInfo: "Failed to parse MISP JSON" };
  }
}

/**
 * Parses MISP CSV format (# value,category,type,comment).
 */
export function parseMispCsv(csvText: string): NormalizedMispIndicator[] {
  const lines = csvText.split(/\r?\n/);
  const results: NormalizedMispIndicator[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;

    const parts = trimmed.split(",").map((p) => p.replace(/^"|"$/g, "").trim());
    if (parts.length < 3) continue;

    const [value, category, type, comment] = parts;
    const parsed = normalizeMispAttribute({
      uuid: sha256Hex(value).substring(0, 16),
      type,
      category,
      value,
      comment,
    });
    if (parsed) results.push(parsed);
  }

  return results;
}

export interface MispIngestionResult {
  feed_id: string;
  snapshot_id: string;
  status: "promoted" | "failed";
  total_records: number;
  records_processed: number;
  malformed_records: number;
  active_snapshot_id: string | null;
  error?: string;
}

export class MispFeedAdapter {
  constructor(
    private storage: IFeedStorage,
    private feedId: "misp_circl" | "misp_botvrij" = "misp_circl",
    private workerId: string = `worker-misp-${Math.random().toString(36).substring(2, 9)}`
  ) {}

  async execute(customPayload?: Buffer | string): Promise<MispIngestionResult> {
    const lock = await this.storage.acquireLock(this.feedId, this.workerId, DEFAULT_LEASE_MS);

    try {
      let payloadBuffer: Buffer;
      let indicators: NormalizedMispIndicator[] = [];

      if (customPayload) {
        payloadBuffer = typeof customPayload === "string" ? Buffer.from(customPayload, "utf-8") : customPayload;
        const text = payloadBuffer.toString("utf-8");
        if (text.trim().startsWith("{")) {
          indicators = parseMispEventJson(text).indicators;
        } else {
          indicators = parseMispCsv(text);
        }
      } else {
        // Fetch from live allowlist endpoint
        const baseUrl = this.feedId === "misp_circl" ? CIRCL_BASE_URL : BOTVRIJ_BASE_URL;
        const manifestUrl = `${baseUrl}manifest.json`;

        const manifestResp: SafeFetchResponse = await safeFetchFeed(manifestUrl);
        const manifest = JSON.parse(manifestResp.body.toString("utf-8"));
        const eventKeys = Object.keys(manifest).slice(0, 5); // Bounded ingestion: top 5 most recent events

        const allEventBuffers: Buffer[] = [];
        for (const key of eventKeys) {
          try {
            const eventUrl = `${baseUrl}${key}.json`;
            const evResp = await safeFetchFeed(eventUrl);
            allEventBuffers.push(evResp.body);
            const { indicators: evInds } = parseMispEventJson(evResp.body.toString("utf-8"));
            indicators.push(...evInds);
          } catch {
            // continue on individual event failure
          }
        }
        payloadBuffer = Buffer.concat(allEventBuffers.length > 0 ? allEventBuffers : [manifestResp.body]);
      }

      const payloadHash = sha256Hex(payloadBuffer);
      const snapshotId = generateSnapshotId(this.feedId, payloadBuffer);

      let snapshot: FeedSnapshot | null = await this.storage.getSnapshot(snapshotId);
      if (!snapshot) {
        snapshot = {
          snapshot_id: snapshotId,
          feed_id: this.feedId,
          created_at: new Date().toISOString(),
          status: "staging",
          total_records: 0,
          malformed_records: 0,
          sha256: payloadHash,
          byte_size: payloadBuffer.length,
        };
        await this.storage.saveSnapshot(snapshot);
      }

      // Deduplicate indicators by type:lookupValue to match unique materialization invariants
      const uniqueMap = new Map<string, NormalizedMispIndicator>();
      for (const ind of indicators) {
        const key = `${ind.indicatorType}:${ind.lookupValue}`;
        if (!uniqueMap.has(key)) {
          uniqueMap.set(key, ind);
        }
      }
      const uniqueIndicators = Array.from(uniqueMap.values());

      let validRecordsCount = 0;
      let currentBatch: StagedRecord[] = [];
      const stagedToMaterialize: StagedRecord[] = [];

      for (let i = 0; i < uniqueIndicators.length; i++) {
        const ind = uniqueIndicators[i];
        const sourceRecordId = generateSourceRecordId(this.feedId, snapshotId, ind.rawValue);

        const record: StagedRecord = {
          source_record_id: sourceRecordId,
          snapshot_id: snapshotId,
          feed_id: this.feedId,
          indicator_type: ind.indicatorType,
          raw_indicator: ind.rawValue,
          lookup_value: ind.lookupValue,
          feed_severity: ind.severity,
          feed_confidence: ind.confidence,
          feed_metadata: {
            misp_uuid: ind.uuid,
            comment: ind.comment,
            category: ind.category,
            upstream_family: MISP_UPSTREAM_FAMILY,
          },
          staged_at: new Date().toISOString(),
        };

        currentBatch.push(record);
        stagedToMaterialize.push(record);
        validRecordsCount++;

        if (currentBatch.length >= BATCH_SIZE) {
          const checkpoint = {
            feed_id: this.feedId,
            snapshot_id: snapshotId,
            lock_generation: lock.lock_generation,
            last_processed_line: i + 1,
            records_processed: validRecordsCount,
            updated_at: new Date().toISOString(),
          };
          await this.storage.stageRecordsBatch(this.feedId, snapshotId, lock.lock_generation, currentBatch, checkpoint);
          currentBatch = [];
        }
      }

      if (currentBatch.length > 0) {
        const checkpoint = {
          feed_id: this.feedId,
          snapshot_id: snapshotId,
          lock_generation: lock.lock_generation,
          last_processed_line: uniqueIndicators.length,
          records_processed: validRecordsCount,
          updated_at: new Date().toISOString(),
        };
        await this.storage.stageRecordsBatch(this.feedId, snapshotId, lock.lock_generation, currentBatch, checkpoint);
      }

      snapshot.status = "validated";
      snapshot.total_records = validRecordsCount;
      snapshot.malformed_records = 0;
      await this.storage.saveSnapshot(snapshot);

      // Materialization (30 days TTL for MISP OSINT)
      const expiresAt = new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString();
      const materializedIndicators: ThreatIndicator[] = [];
      const materializedObservations: IndicatorObservation[] = [];

      for (const staged of stagedToMaterialize) {
        const indicatorId = generateIndicatorId(staged.indicator_type, staged.lookup_value);
        const observationId = generateObservationId(this.feedId, indicatorId, snapshotId);

        materializedObservations.push({
          observation_id: observationId,
          indicator_id: indicatorId,
          feed_id: this.feedId,
          upstream_family: MISP_UPSTREAM_FAMILY,
          observed_at: staged.staged_at,
          feed_severity: staged.feed_severity,
          feed_confidence: staged.feed_confidence,
          source_record_id: staged.source_record_id,
          snapshot_id: snapshotId,
          raw_snippet: staged.raw_indicator.substring(0, 1024),
        });

        const indicator: ThreatIndicator = {
          indicator_id: indicatorId,
          snapshot_id: snapshotId,
          feed_id: this.feedId,
          indicator_type: staged.indicator_type,
          raw_value: staged.raw_indicator,
          lookup_value: staged.lookup_value,
          derived_variants: [],
          category: (staged.feed_metadata?.category as FeedCategory) || "malware",
          severity: staged.feed_severity,
          confidence_score: staged.feed_confidence,
          primary_family: MISP_UPSTREAM_FAMILY,
          independent_families_count: 1,
          observation_count: 1,
          known_raw_variants: [
            {
              raw_value: staged.raw_indicator,
              first_seen: staged.staged_at,
              feed_id: this.feedId,
            },
          ],
          first_seen_at: staged.staged_at,
          last_seen_at: staged.staged_at,
          verification_status: "online",
          verified_at: staged.staged_at,
          verification_source: this.feedId,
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
        await this.storage.materializeIndicatorsBatch(this.feedId, snapshotId, lock.lock_generation, indSlice, obsSlice);
      }

      await this.storage.promoteSnapshot(this.feedId, snapshotId, lock.lock_generation);

      return {
        feed_id: this.feedId,
        snapshot_id: snapshotId,
        status: "promoted",
        total_records: indicators.length,
        records_processed: validRecordsCount,
        malformed_records: 0,
        active_snapshot_id: snapshotId,
      };
    } finally {
      await this.storage.releaseLock(this.feedId, this.workerId, lock.lock_generation);
    }
  }
}
