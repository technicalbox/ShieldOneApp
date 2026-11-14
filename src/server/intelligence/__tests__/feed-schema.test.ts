import { describe, it, expect } from "vitest";
import {
  feedSourceSchema,
  feedLockSchema,
  feedCheckpointSchema,
  feedSnapshotSchema,
  stagedRecordSchema,
  threatIndicatorSchema,
  indicatorObservationSchema,
  revocationTombstoneSchema,
  vulnerabilityRecordSchema,
  generateSourceRecordId,
  generateObservationId,
  generateIndicatorId,
  generateSnapshotId,
  computeLookupValue,
  canonicalizeDomain,
  computeDomainSkeleton,
  isConfusableLookalike,
  analyzeConfusableLookalike,
  hasMixedScripts,
  validateFencingGeneration,
  canPruneSnapshot,
  isSnapshotAuthoritative,
  calculateSourceReliability,
  MIN_RELIABLE_SAMPLE_SIZE,
} from "../feed-schema";
import type {
  FeedSource,
  FeedLock,
  FeedCheckpoint,
  FeedSnapshot,
  StagedRecord,
  ThreatIndicator,
  IndicatorObservation,
  RevocationTombstone,
  VulnerabilityRecord,
} from "../feed-types";

describe("Stage 2.6.1 — Threat Feed Schema & Models", () => {
  /* ------------------------------------------------------------------ */
  /* 1. Zod Schema Validations                                          */
  /* ------------------------------------------------------------------ */
  describe("Zod Model Validation", () => {
    it("validates a compliant FeedSource record", () => {
      const validSource: FeedSource = {
        id: "urlhaus",
        name: "abuse.ch URLhaus",
        description: "Malware distribution and payload URLs",
        category: "malware",
        format: "csv",
        url: "https://urlhaus.abuse.ch/downloads/csv_online/",
        homepage_url: "https://urlhaus.abuse.ch",
        license: "CC0 1.0 Universal",
        attribution: "abuse.ch URLhaus",
        upstream_family: "abusech",
        update_interval_hours: 2,
        reliability_score: 0.94,
        sample_count: 500,
        is_probationary: false,
        enabled: true,
        active_snapshot_id: "a".repeat(64),
        last_attempt_at: "2026-11-14T00:00:00Z",
        last_success_at: "2026-11-14T00:00:00Z",
        last_etag: '"abc123etag"',
        last_modified_header: "Fri, 14 Nov 2026 00:00:00 GMT",
        consecutive_failures: 0,
        health_status: "healthy",
        created_at: "2026-11-14T00:00:00Z",
        updated_at: "2026-11-14T00:00:00Z",
      };

      const result = feedSourceSchema.safeParse(validSource);
      expect(result.success).toBe(true);
    });

    it("rejects invalid FeedSource records with negative intervals or invalid URLs", () => {
      const invalidSource = {
        id: "bad_feed",
        name: "Bad Feed",
        description: "Invalid",
        category: "malware",
        format: "csv",
        url: "not-a-url",
        homepage_url: "invalid",
        license: "CC0",
        attribution: "Test",
        upstream_family: "test",
        update_interval_hours: -5, // Invalid
        reliability_score: 1.5, // Invalid: must be <= 1
        sample_count: 10,
        is_probationary: true,
        enabled: true,
        active_snapshot_id: null,
        last_attempt_at: null,
        last_success_at: null,
        last_etag: null,
        last_modified_header: null,
        consecutive_failures: 0,
        health_status: "healthy",
        created_at: "invalid-date",
        updated_at: "invalid-date",
      };

      const result = feedSourceSchema.safeParse(invalidSource);
      expect(result.success).toBe(false);
    });

    it("validates FeedLock, Checkpoint and Snapshot schemas", () => {
      const lock: FeedLock = {
        feed_id: "urlhaus",
        locked_by: "worker-node-1",
        lock_generation: 42,
        acquired_at: "2026-11-14T00:00:00Z",
        heartbeat_at: "2026-11-14T00:00:30Z",
        expires_at_ms: Date.now() + 300000,
      };
      expect(feedLockSchema.safeParse(lock).success).toBe(true);

      const checkpoint: FeedCheckpoint = {
        feed_id: "urlhaus",
        snapshot_id: "b".repeat(64),
        lock_generation: 42,
        last_processed_line: 1500,
        records_processed: 1450,
        updated_at: "2026-11-14T00:00:30Z",
      };
      expect(feedCheckpointSchema.safeParse(checkpoint).success).toBe(true);

      const snapshot: FeedSnapshot = {
        snapshot_id: "c".repeat(64),
        feed_id: "urlhaus",
        created_at: "2026-11-14T00:00:00Z",
        status: "staging",
        total_records: 2500,
        malformed_records: 5,
        sha256: "d".repeat(64),
        byte_size: 1048576,
      };
      expect(feedSnapshotSchema.safeParse(snapshot).success).toBe(true);
    });

    it("validates ThreatIndicator and IndicatorObservation schemas", () => {
      const indicator: ThreatIndicator = {
        indicator_id: "e".repeat(64),
        snapshot_id: "f".repeat(64),
        feed_id: "urlhaus",
        indicator_type: "url",
        raw_value: "https://example.com/Login.php?ref=scam&user=1",
        lookup_value: "https://example.com/Login.php?ref=scam&user=1",
        derived_variants: [
          { type: "path_variant", value: "example.com/Login.php", method: "strip_query" },
        ],
        category: "malware",
        severity: "high",
        confidence_score: 85,
        primary_family: "abusech",
        independent_families_count: 1,
        observation_count: 3,
        known_raw_variants: [
          { raw_value: "https://example.com/Login.php?ref=scam&user=1", first_seen: "2026-11-14T00:00:00Z", feed_id: "urlhaus" },
        ],
        first_seen_at: "2026-11-14T00:00:00Z",
        last_seen_at: "2026-11-14T00:00:00Z",
        verification_status: "online",
        verified_at: "2026-11-14T00:00:00Z",
        verification_source: "urlhaus",
        expires_at: "2026-11-28T00:00:00Z",
        is_active: true,
        is_revoked: false,
        created_at: "2026-11-14T00:00:00Z",
        updated_at: "2026-11-14T00:00:00Z",
      };
      expect(threatIndicatorSchema.safeParse(indicator).success).toBe(true);

      const observation: IndicatorObservation = {
        observation_id: "1".repeat(64),
        indicator_id: indicator.indicator_id,
        feed_id: "urlhaus",
        upstream_family: "abusech",
        observed_at: "2026-11-14T00:00:00Z",
        feed_severity: "high",
        feed_confidence: 90,
        source_record_id: "2".repeat(64),
        snapshot_id: indicator.snapshot_id,
        raw_snippet: "urlhaus,https://example.com/Login.php,online,malware",
      };
      expect(indicatorObservationSchema.safeParse(observation).success).toBe(true);
    });

    it("validates RevocationTombstone and VulnerabilityRecord schemas", () => {
      const tombstone: RevocationTombstone = {
        indicator_id: "3".repeat(64),
        lookup_value: "https://legitimate-service.org/login",
        indicator_type: "url",
        revoked_at: "2026-11-14T00:00:00Z",
        cooldown_expires_at: "2027-02-12T00:00:00Z",
        reason: "false_positive",
        audit_notes: "Confirmed legitimate enterprise service misclassified in upstream feed",
        reinstated_at: null,
        reinstatement_audit: null,
      };
      expect(revocationTombstoneSchema.safeParse(tombstone).success).toBe(true);

      const cve: VulnerabilityRecord = {
        cve_id: "CVE-2023-34362",
        vendor_project: "Progress",
        product: "MOVEit Transfer",
        vulnerability_name: "SQL Injection",
        date_added: "2023-06-02",
        short_description: "MOVEit Transfer SQL Injection Vulnerability",
        required_action: "Apply patches immediately",
        due_date: "2023-06-16",
        known_ransomware_campaign_use: true,
      };
      expect(vulnerabilityRecordSchema.safeParse(cve).success).toBe(true);
    });
  });

  /* ------------------------------------------------------------------ */
  /* 2. Deterministic ID Generators                                      */
  /* ------------------------------------------------------------------ */
  describe("Deterministic ID Generation", () => {
    it("generates reproducible IDs across invocations with identical inputs", () => {
      const feedId = "urlhaus";
      const snapshotId = "a".repeat(64);
      const rawIndicator = "https://malware.example/bin/payload.exe?v=1";

      const id1 = generateSourceRecordId(feedId, snapshotId, rawIndicator);
      const id2 = generateSourceRecordId(feedId, snapshotId, rawIndicator);
      expect(id1).toBe(id2);
      expect(id1).toHaveLength(64);

      const indId1 = generateIndicatorId("url", rawIndicator);
      const indId2 = generateIndicatorId("url", rawIndicator);
      expect(indId1).toBe(indId2);

      const obsId1 = generateObservationId(feedId, indId1, snapshotId);
      const obsId2 = generateObservationId(feedId, indId1, snapshotId);
      expect(obsId1).toBe(obsId2);
    });

    it("changes deterministic ID if raw indicator, snapshot, or feed ID differs", () => {
      const feedA = generateSourceRecordId("urlhaus", "a".repeat(64), "https://target.com/a");
      const feedB = generateSourceRecordId("threatfox", "a".repeat(64), "https://target.com/a");
      const diffSnapshot = generateSourceRecordId("urlhaus", "b".repeat(64), "https://target.com/a");
      const diffUrl = generateSourceRecordId("urlhaus", "a".repeat(64), "https://target.com/b");

      expect(feedA).not.toBe(feedB);
      expect(feedA).not.toBe(diffSnapshot);
      expect(feedA).not.toBe(diffUrl);
    });

    it("ensures different snapshots produce distinct observation and source record IDs", () => {
      const snap1 = "1".repeat(64);
      const snap2 = "2".repeat(64);
      const indId = generateIndicatorId("url", "https://example.com/payload");

      const obs1 = generateObservationId("urlhaus", indId, snap1);
      const obs2 = generateObservationId("urlhaus", indId, snap2);
      expect(obs1).not.toBe(obs2);

      const src1 = generateSourceRecordId("urlhaus", snap1, "https://example.com/payload");
      const src2 = generateSourceRecordId("urlhaus", snap2, "https://example.com/payload");
      expect(src1).not.toBe(src2);
    });

    it("preserves independent provenance for distinct raw records that normalize to the same indicator", () => {
      const snap = "c".repeat(64);
      // Three distinct raw records from upstream feeds
      const raw1 = "https://example.com/malware.exe?k=1";
      const raw2 = "HTTPS://EXAMPLE.COM/malware.exe?k=1";
      const raw3 = "https://example.com:443/malware.exe?k=1";

      // 1. All three normalize to the exact same conservative lookup value
      const lookup1 = computeLookupValue(raw1);
      const lookup2 = computeLookupValue(raw2);
      const lookup3 = computeLookupValue(raw3);
      expect(lookup1).toBe("https://example.com/malware.exe?k=1");
      expect(lookup2).toBe("https://example.com/malware.exe?k=1");
      expect(lookup3).toBe("https://example.com/malware.exe?k=1");

      // 2. Therefore all three map to the exact same canonical indicator_id
      const indId1 = generateIndicatorId("url", lookup1);
      const indId2 = generateIndicatorId("url", lookup2);
      const indId3 = generateIndicatorId("url", lookup3);
      expect(indId1).toBe(indId2);
      expect(indId2).toBe(indId3);

      // 3. BUT their source_record_id values remain strictly distinct to preserve raw forensics
      const srcId1 = generateSourceRecordId("urlhaus", snap, raw1);
      const srcId2 = generateSourceRecordId("urlhaus", snap, raw2);
      const srcId3 = generateSourceRecordId("urlhaus", snap, raw3);
      expect(srcId1).not.toBe(srcId2);
      expect(srcId2).not.toBe(srcId3);
      expect(srcId1).not.toBe(srcId3);
    });

    it("prevents delimiter injection and ambiguous input concatenation collisions", () => {
      const validSnap = "a".repeat(64);
      const validInd = "b".repeat(64);

      // Reject colon injection in feed_id
      expect(() => generateSourceRecordId("urlhaus:fake", validSnap, "test")).toThrow(
        /Feed ID cannot contain colon delimiters/
      );
      expect(() => generateObservationId("threatfox:injected", validInd, validSnap)).toThrow(
        /Feed ID cannot contain colon delimiters/
      );

      // Reject malformed snapshot_id that does not match 64 hex characters
      expect(() => generateSourceRecordId("urlhaus", "short_snap", "test")).toThrow(
        /Invalid snapshot_id format/
      );
      expect(() => generateObservationId("urlhaus", validInd, "invalid_snap")).toThrow(
        /Invalid snapshot_id format/
      );

      // Mathematical non-collision: feed_id has no colons, snapshot_id is fixed 64 chars
      // Boundary shifting cannot produce identical hash inputs
      const idA = generateSourceRecordId("feed-a", validSnap, "foo:bar");
      const idB = generateSourceRecordId("feed-b", validSnap, "foo:bar");
      expect(idA).not.toBe(idB);
    });
  });

  /* ------------------------------------------------------------------ */
  /* 3. Conservative URL Normalization                                  */
  /* ------------------------------------------------------------------ */
  describe("Conservative URL Normalization", () => {
    it("preserves exact query parameter order verbatim (does not sort)", () => {
      const raw = "https://example.com/login.php?z=99&a=1&m=50";
      const lookup = computeLookupValue(raw);
      expect(lookup).toBe("https://example.com/login.php?z=99&a=1&m=50");
    });

    it("preserves duplicate query parameters and their relative order", () => {
      const raw = "https://example.com/search?tag=malware&tag=dropper&tag=trojan";
      const lookup = computeLookupValue(raw);
      expect(lookup).toBe("https://example.com/search?tag=malware&tag=dropper&tag=trojan");
    });

    it("preserves path casing and repeated slashes", () => {
      const raw = "https://example.com//Admin//Login.PHP?id=12";
      const lookup = computeLookupValue(raw);
      expect(lookup).toBe("https://example.com//Admin//Login.PHP?id=12");
    });

    it("preserves reserved percent-encoded characters", () => {
      const raw = "https://example.com/download%2Ffile%20name.exe?param=%3Ftest%23";
      const lookup = computeLookupValue(raw);
      expect(lookup).toBe("https://example.com/download%2Ffile%20name.exe?param=%3Ftest%23");
    });

    it("strips trailing anchor fragment only", () => {
      const raw = "https://example.com/form?id=1#anchor-section";
      const lookup = computeLookupValue(raw);
      expect(lookup).toBe("https://example.com/form?id=1");
    });

    it("lowercases scheme and hostname while preserving port", () => {
      const raw = "HTTPS://WWW.MALICIOUS-HOST.EXAMPLE:8080/Payload?Key=VAL";
      const lookup = computeLookupValue(raw);
      expect(lookup).toBe("https://www.malicious-host.example:8080/Payload?Key=VAL");
    });
  });

  /* ------------------------------------------------------------------ */
  /* 4. IDNA2008 & UTS #39 Confusable Detection                          */
  /* ------------------------------------------------------------------ */
  describe("IDNA2008 & Unicode UTS #39 Confusables", () => {
    it("correctly canonicalizes valid internationalized domain to Punycode", () => {
      const { unicode, punycode, isValid } = canonicalizeDomain("раypal.com");
      expect(isValid).toBe(true);
      expect(punycode).toBe("xn--ypal-43d9g.com");
      expect(unicode).toBe("раypal.com");
    });

    it("rejects invalid labels per RFC 5891", () => {
      // Empty domain or label
      expect(canonicalizeDomain("").isValid).toBe(false);
      expect(canonicalizeDomain("example..com").isValid).toBe(false);

      // Label exceeding 63 chars
      const longLabel = "a".repeat(64) + ".com";
      expect(canonicalizeDomain(longLabel).isValid).toBe(false);

      // Label starting or ending with hyphen
      expect(canonicalizeDomain("-bad.com").isValid).toBe(false);
      expect(canonicalizeDomain("bad-.com").isValid).toBe(false);

      // Invalid consecutive hyphens in positions 3-4 not starting with xn--
      expect(canonicalizeDomain("ab--c.com").isValid).toBe(false);
      // Valid punycode starting with xn--
      expect(canonicalizeDomain("xn--test-4ve.com").isValid).toBe(true);
    });

    it("detects mixed scripts within a single label as strong homoglyph indicator", () => {
      // Cyrillic small 'а' mixed into Latin "paypal"
      expect(hasMixedScripts("раypal")).toBe(true);
      // Greek small 'α' mixed into Latin "apple"
      expect(hasMixedScripts("αpple")).toBe(true);
      // Pure Latin
      expect(hasMixedScripts("paypal")).toBe(false);
      // Pure Cyrillic
      expect(hasMixedScripts("дети")).toBe(false);
      // Pure Latin with accents/umlaut (German)
      expect(hasMixedScripts("münchen")).toBe(false);
    });

    it("detects confusable lookalike targeting a protected brand via UTS #39 skeleton", () => {
      // Cyrillic 'а' targeting Latin paypal.com
      const cyrillicPaypal = "раypal.com";
      const targetPaypal = "paypal.com";

      expect(isConfusableLookalike(cyrillicPaypal, targetPaypal)).toBe(true);

      // Detailed analysis verification
      const analysis = analyzeConfusableLookalike(cyrillicPaypal, targetPaypal);
      expect(analysis.isLookalike).toBe(true);
      expect(analysis.hasMixedScript).toBe(true);
      expect(analysis.verdict).toBe("suspicious_lookalike");

      // Greek 'α' targeting apple.com
      const greekApple = "αpple.com";
      const targetApple = "apple.com";
      const appleAnalysis = analyzeConfusableLookalike(greekApple, targetApple);
      expect(appleAnalysis.isLookalike).toBe(true);
      expect(appleAnalysis.verdict).toBe("suspicious_lookalike");

      // Identical domains are not lookalikes of themselves
      expect(isConfusableLookalike("paypal.com", "paypal.com")).toBe(false);
      expect(analyzeConfusableLookalike("paypal.com", "paypal.com").verdict).toBe("benign");

      // Completely unrelated domains do not trigger lookalike match
      expect(isConfusableLookalike("google.com", "paypal.com")).toBe(false);
    });

    it("does not falsely mark legitimate single-script non-confusable domains as lookalikes", () => {
      expect(isConfusableLookalike("विकिपीडिया.org", "wikipedia.org")).toBe(false);
      expect(isConfusableLookalike("яндекс.рф", "yandex.ru")).toBe(false);
      expect(isConfusableLookalike("münchen.de", "munchen.de")).toBe(false);
    });

    it("proves confusable detection alone NEVER produces an automatic malicious/blocked verdict", () => {
      const cyrillicSpoof = "раypal.com";
      const target = "paypal.com";
      const result = analyzeConfusableLookalike(cyrillicSpoof, target);

      // The invariant: Verdict is strictly a visual inspection flag, NOT a malicious block
      expect(result.verdict).toBe("suspicious_lookalike");
      expect((result as any).verdict).not.toBe("malicious");
      expect((result as any).verdict).not.toBe("blocked");
    });
  });

  /* ------------------------------------------------------------------ */
  /* 5. Fencing Generations & Concurrency Safety                         */
  /* ------------------------------------------------------------------ */
  describe("Fencing Generation & Lock Validation", () => {
    it("accepts worker with matching generation and unexpired lease", () => {
      const now = 1700000000000;
      const lock: FeedLock = {
        feed_id: "urlhaus",
        locked_by: "worker-A",
        lock_generation: 15,
        acquired_at: new Date(now).toISOString(),
        heartbeat_at: new Date(now).toISOString(),
        expires_at_ms: now + 300000, // 5 min future
      };

      const result = validateFencingGeneration(lock, 15, now);
      expect(result.valid).toBe(true);
    });

    it("rejects stale worker carrying older fencing generation", () => {
      const now = 1700000000000;
      const currentLock: FeedLock = {
        feed_id: "urlhaus",
        locked_by: "worker-B",
        lock_generation: 16, // Incremented by replacement worker
        acquired_at: new Date(now).toISOString(),
        heartbeat_at: new Date(now).toISOString(),
        expires_at_ms: now + 300000,
      };

      // Worker A still holds generation 15
      const result = validateFencingGeneration(currentLock, 15, now);
      expect(result.valid).toBe(false);
      if (!result.valid) {
        expect(result.reason).toContain("Stale fencing token");
      }
    });

    it("rejects worker when lease time has expired, even if generation matches", () => {
      const now = 1700000000000;
      const lock: FeedLock = {
        feed_id: "urlhaus",
        locked_by: "worker-A",
        lock_generation: 15,
        acquired_at: new Date(now - 400000).toISOString(),
        heartbeat_at: new Date(now - 350000).toISOString(),
        expires_at_ms: now - 1000, // Expired 1 second ago
      };

      const result = validateFencingGeneration(lock, 15, now);
      expect(result.valid).toBe(false);
      if (!result.valid) {
        expect(result.reason).toContain("Worker lease expired");
      }
    });

    it("rejects validation when lock document does not exist", () => {
      const result = validateFencingGeneration(null, 15);
      expect(result.valid).toBe(false);
    });
  });

  /* ------------------------------------------------------------------ */
  /* 6. Snapshot Promotion & Safe Pruning Logic                         */
  /* ------------------------------------------------------------------ */
  describe("Snapshot Lifecycle & Safe Pruning", () => {
    it("NEVER prunes the currently active promoted snapshot", () => {
      const activeId = "active-snap-123";
      const snapshot: FeedSnapshot = {
        snapshot_id: activeId,
        feed_id: "urlhaus",
        created_at: "2026-01-01T00:00:00Z", // Very old
        status: "promoted",
        total_records: 5000,
        malformed_records: 0,
        sha256: "x".repeat(64),
        byte_size: 2000000,
        promoted_at: "2026-01-01T00:05:00Z",
      };

      expect(canPruneSnapshot(snapshot, activeId, 24 * 3600 * 1000)).toBe(false);
    });

    it("prunes failed snapshots older than 1 hour", () => {
      const now = Date.now();
      const failedSnap: FeedSnapshot = {
        snapshot_id: "failed-snap-1",
        feed_id: "urlhaus",
        created_at: new Date(now - 2 * 3600 * 1000).toISOString(), // 2 hours ago
        status: "failed",
        total_records: 0,
        malformed_records: 100,
        sha256: "y".repeat(64),
        byte_size: 1000,
        error_message: "Network dropped",
      };

      expect(canPruneSnapshot(failedSnap, "other-active-id", undefined, now)).toBe(true);
    });

    it("prunes obsolete promoted snapshots only after grace period expires", () => {
      const now = Date.now();
      const gracePeriodMs = 24 * 3600 * 1000; // 24 hours

      const recentlyPromoted: FeedSnapshot = {
        snapshot_id: "old-snap-1",
        feed_id: "urlhaus",
        created_at: new Date(now - 10 * 3600 * 1000).toISOString(),
        status: "promoted",
        total_records: 5000,
        malformed_records: 0,
        sha256: "z".repeat(64),
        byte_size: 2000000,
        promoted_at: new Date(now - 10 * 3600 * 1000).toISOString(), // 10 hours ago (<24h)
      };

      // Inside grace period: cannot prune
      expect(canPruneSnapshot(recentlyPromoted, "current-active-id", gracePeriodMs, now)).toBe(false);

      // Outside grace period (26 hours ago): can prune
      recentlyPromoted.promoted_at = new Date(now - 26 * 3600 * 1000).toISOString();
      expect(canPruneSnapshot(recentlyPromoted, "current-active-id", gracePeriodMs, now)).toBe(true);
    });

    it("verifies isSnapshotAuthoritative dynamically against authoritative active pointer", () => {
      const activePointer = "a".repeat(64);
      const unpromotedCandidate = "b".repeat(64);

      // Matches active pointer -> authoritative
      expect(isSnapshotAuthoritative(activePointer, activePointer)).toBe(true);

      // Does not match active pointer (unpromoted / obsolete) -> not authoritative
      expect(isSnapshotAuthoritative(activePointer, unpromotedCandidate)).toBe(false);

      // Null or empty active pointer -> cannot be authoritative
      expect(isSnapshotAuthoritative(null, unpromotedCandidate)).toBe(false);
      expect(isSnapshotAuthoritative(undefined, unpromotedCandidate)).toBe(false);
      expect(isSnapshotAuthoritative("", unpromotedCandidate)).toBe(false);
    });
  });

  /* ------------------------------------------------------------------ */
  /* 7. Source Reliability Calculator & Sample Gate                     */
  /* ------------------------------------------------------------------ */
  describe("Source Reliability Sample Gate", () => {
    it("caps reliability at baseline 0.50 if sample count is below minimum gate (N < 100)", () => {
      // 5 true positives, 0 false positives (naive precision = 100%, but N=5 is insufficient)
      const result = calculateSourceReliability(5, 0);
      expect(result.isProbationary).toBe(true);
      expect(result.score).toBe(0.5);
      expect(result.sampleCount).toBe(5);
    });

    it("computes true precision when sample count meets or exceeds minimum gate (N >= 100)", () => {
      // 95 true positives, 5 false positives (N=100)
      const result = calculateSourceReliability(95, 5);
      expect(result.isProbationary).toBe(false);
      expect(result.score).toBe(0.95);
      expect(result.sampleCount).toBe(MIN_RELIABLE_SAMPLE_SIZE);
    });

    it("handles zero sample gracefully", () => {
      const result = calculateSourceReliability(0, 0);
      expect(result.isProbationary).toBe(true);
      expect(result.score).toBe(0.5);
      expect(result.sampleCount).toBe(0);
    });
  });
});

