import { describe, it, expect } from "vitest";
import {
  calculateFeedReliability,
  calculateExpirationDate,
  isTombstoneCooldownActive,
  canReinstateTombstone,
  canPruneSnapshot,
  CorroborationEngine,
} from "../corroboration";
import type {
  FeedSource,
  IndicatorObservation,
  RevocationTombstone,
  FeedSnapshot,
} from "../feed-types";

describe("Stage 2.6.4 — Multi-Source Corroboration Engine & Lifecycle", () => {
  describe("Measured Reliability Score ($R_{source}$)", () => {
    it("enforces probationary baseline (0.50) if sample count < 100", () => {
      const res = calculateFeedReliability({
        truePositives: 9,
        falsePositives: 1,
        sampleCount: 10, // < 100
        distinctDays: 35,
        distinctAsns: 25,
      });
      expect(res.isProbationary).toBe(true);
      expect(res.reliabilityScore).toBe(0.5);
    });

    it("enforces probationary baseline if distinct days < 30 or ASNs < 20", () => {
      const resDays = calculateFeedReliability({
        truePositives: 190,
        falsePositives: 10,
        sampleCount: 200,
        distinctDays: 15, // < 30
        distinctAsns: 25,
      });
      expect(resDays.isProbationary).toBe(true);
      expect(resDays.reliabilityScore).toBe(0.5);

      const resAsns = calculateFeedReliability({
        truePositives: 190,
        falsePositives: 10,
        sampleCount: 200,
        distinctDays: 35,
        distinctAsns: 10, // < 20
      });
      expect(resAsns.isProbationary).toBe(true);
      expect(resAsns.reliabilityScore).toBe(0.5);
    });

    it("computes statistically valid precision when all criteria are met", () => {
      const res = calculateFeedReliability({
        truePositives: 95,
        falsePositives: 5,
        sampleCount: 100,
        distinctDays: 32,
        distinctAsns: 22,
      });
      expect(res.isProbationary).toBe(false);
      expect(res.reliabilityScore).toBe(0.95);
    });
  });

  describe("Lineage Tracking & False Corroboration Prevention", () => {
    it("treats URLhaus and ThreatFox as 1 independent family ('abusech')", () => {
      const feedSources = new Map<string, FeedSource>([
        [
          "urlhaus",
          {
            id: "urlhaus",
            upstream_family: "abusech",
            reliability_score: 0.9,
          } as any,
        ],
        [
          "threatfox",
          {
            id: "threatfox",
            upstream_family: "abusech",
            reliability_score: 0.9,
          } as any,
        ],
      ]);

      const engine = new CorroborationEngine(feedSources, new Map());

      const obs1: IndicatorObservation = {
        observation_id: "obs1",
        indicator_id: "shared-ind-1",
        feed_id: "urlhaus",
        upstream_family: "abusech",
        observed_at: "2026-11-13T12:00:00Z",
        feed_severity: "high",
        feed_confidence: 85,
        source_record_id: "src1",
        snapshot_id: "snap1",
        raw_snippet: "https://c2.example.com/malware.exe",
      };

      const obs2: IndicatorObservation = {
        observation_id: "obs2",
        indicator_id: "shared-ind-1",
        feed_id: "threatfox",
        upstream_family: "abusech",
        observed_at: "2026-11-13T12:10:00Z",
        feed_severity: "high",
        feed_confidence: 90,
        source_record_id: "src2",
        snapshot_id: "snap1",
        raw_snippet: "https://c2.example.com/malware.exe",
      };

      const result = engine.corroborate([obs1, obs2], "snap1");
      expect(result.acceptedIndicators.length).toBe(1);
      const indicator = result.acceptedIndicators[0];

      // Invariant: Both belong to abusech, so independent_families_count MUST be 1
      expect(indicator.independent_families_count).toBe(1);
      expect(indicator.observation_count).toBe(2);
      expect(indicator.primary_family).toBe("abusech");
    });

    it("boosts confidence and counts multiple independent families when sources differ in lineage", () => {
      const feedSources = new Map<string, FeedSource>([
        [
          "urlhaus",
          {
            id: "urlhaus",
            upstream_family: "abusech",
            reliability_score: 0.8,
          } as any,
        ],
        [
          "shieldone_community",
          {
            id: "shieldone_community",
            upstream_family: "shieldone",
            reliability_score: 0.8,
          } as any,
        ],
      ]);

      const engine = new CorroborationEngine(feedSources, new Map());

      const obs1: IndicatorObservation = {
        observation_id: "obs1",
        indicator_id: "ind-multi",
        feed_id: "urlhaus",
        upstream_family: "abusech",
        observed_at: "2026-11-13T12:00:00Z",
        feed_severity: "high",
        feed_confidence: 80,
        source_record_id: "src1",
        snapshot_id: "snap1",
        raw_snippet: "https://attacker.com/trojan",
      };

      const obs2: IndicatorObservation = {
        observation_id: "obs2",
        indicator_id: "ind-multi",
        feed_id: "shieldone_community",
        upstream_family: "shieldone",
        observed_at: "2026-11-13T12:05:00Z",
        feed_severity: "high",
        feed_confidence: 80,
        source_record_id: "src2",
        snapshot_id: "snap1",
        raw_snippet: "https://attacker.com/trojan",
      };

      const result = engine.corroborate([obs1, obs2], "snap1");
      expect(result.acceptedIndicators.length).toBe(1);
      const indicator = result.acceptedIndicators[0];

      expect(indicator.independent_families_count).toBe(2);
      expect(indicator.confidence_score).toBeGreaterThan(80); // Multi-source Bayesian boost
    });
  });

  describe("Preserving Raw Variants Across Sources", () => {
    it("aggregates distinct raw representations under the same indicator", () => {
      const feedSources = new Map<string, FeedSource>([
        ["urlhaus", { id: "urlhaus", upstream_family: "abusech", reliability_score: 0.9 } as any],
        ["threatfox", { id: "threatfox", upstream_family: "abusech", reliability_score: 0.9 } as any],
      ]);

      const engine = new CorroborationEngine(feedSources, new Map());

      const obs1: IndicatorObservation = {
        observation_id: "obs1",
        indicator_id: "ind-variants",
        feed_id: "urlhaus",
        upstream_family: "abusech",
        observed_at: "2026-11-13T12:00:00Z",
        feed_severity: "high",
        feed_confidence: 85,
        source_record_id: "src1",
        snapshot_id: "snap1",
        raw_snippet: "http://malware.org/download.php?id=1",
      };

      const obs2: IndicatorObservation = {
        observation_id: "obs2",
        indicator_id: "ind-variants",
        feed_id: "threatfox",
        upstream_family: "abusech",
        observed_at: "2026-11-13T12:15:00Z",
        feed_severity: "high",
        feed_confidence: 90,
        source_record_id: "src2",
        snapshot_id: "snap1",
        raw_snippet: "http://malware.org/download.php?id=1&utm_source=test",
      };

      const result = engine.corroborate([obs1, obs2], "snap1");
      expect(result.acceptedIndicators.length).toBe(1);
      const indicator = result.acceptedIndicators[0];

      expect(indicator.known_raw_variants.length).toBe(2);
      expect(indicator.known_raw_variants[0].raw_value).toBe("http://malware.org/download.php?id=1");
      expect(indicator.known_raw_variants[1].raw_value).toBe("http://malware.org/download.php?id=1&utm_source=test");
    });
  });

  describe("Expiration & Active Verification TTL", () => {
    it("enforces category TTLs and maximum lifetimes", () => {
      const now = 1700000000000;
      const firstSeen = now - 10 * 24 * 3600 * 1000; // 10 days ago

      // Malware URL (initial TTL 14 days, max 30 days)
      const resUnverified = calculateExpirationDate("malware", "url", false, firstSeen, now);
      // Unverified extends from firstSeen + 14 days = 4 days from now
      const expEpoch = new Date(resUnverified.expiresAt).getTime();
      expect(expEpoch).toBe(firstSeen + 14 * 24 * 3600 * 1000);
      expect(resUnverified.maxLifetimeExceeded).toBe(false);

      // Verified active probe extends from now by initial TTL (14 days), capped at max lifetime (firstSeen + 30 days)
      const resVerified = calculateExpirationDate("malware", "url", true, firstSeen, now);
      const expVerifiedEpoch = new Date(resVerified.expiresAt).getTime();
      expect(expVerifiedEpoch).toBe(now + 14 * 24 * 3600 * 1000);
      expect(resVerified.maxLifetimeExceeded).toBe(false);
    });

    it("flags indicator as maxLifetimeExceeded when beyond ceiling", () => {
      const now = 1700000000000;
      const firstSeen = now - 35 * 24 * 3600 * 1000; // 35 days ago (exceeds 30-day max for malware)

      const res = calculateExpirationDate("malware", "url", true, firstSeen, now);
      expect(res.maxLifetimeExceeded).toBe(true);
    });
  });

  describe("Tombstone 90-Day Cooldown & Reinstatement", () => {
    it("drops stale re-introductions during 90-day cooldown", () => {
      const nowEpoch = 1700000000000;
      const tombstone: RevocationTombstone = {
        indicator_id: "tomb-1",
        lookup_value: "false-positive.com",
        indicator_type: "domain",
        revoked_at: new Date(nowEpoch - 10 * 24 * 3600 * 1000).toISOString(),
        cooldown_expires_at: new Date(nowEpoch + 80 * 24 * 3600 * 1000).toISOString(), // 80 days remaining
        reason: "false_positive",
        audit_notes: "Confirmed CDN endpoint",
        reinstated_at: null,
        reinstatement_audit: null,
      };

      expect(isTombstoneCooldownActive(tombstone, nowEpoch)).toBe(true);

      const feedSources = new Map<string, FeedSource>([
        ["urlhaus", { id: "urlhaus", upstream_family: "abusech", reliability_score: 0.9 } as any],
      ]);
      const tombstones = new Map<string, RevocationTombstone>([["tomb-1", tombstone]]);
      const engine = new CorroborationEngine(feedSources, tombstones);

      const staleObs: IndicatorObservation = {
        observation_id: "obs-stale",
        indicator_id: "tomb-1",
        feed_id: "urlhaus",
        upstream_family: "abusech",
        observed_at: new Date(nowEpoch).toISOString(),
        feed_severity: "medium",
        feed_confidence: 60,
        source_record_id: "s1",
        snapshot_id: "snap1",
        raw_snippet: "http://false-positive.com",
      };

      const res = engine.corroborate([staleObs], "snap1", new Date(nowEpoch));
      expect(res.acceptedIndicators.length).toBe(0);
      expect(res.droppedTombstonedCount).toBe(1);
    });

    it("reinstates tombstone on admin override or 2 distinct families with verified active malware", () => {
      const tombstone: RevocationTombstone = {
        indicator_id: "tomb-2",
        lookup_value: "compromised-now.com",
        indicator_type: "domain",
        revoked_at: "2026-10-01T00:00:00Z",
        cooldown_expires_at: "2027-01-01T00:00:00Z",
        reason: "false_positive",
        audit_notes: "Previous FP",
        reinstated_at: null,
        reinstatement_audit: null,
      };

      // 1 family only -> cannot reinstate automatically
      expect(canReinstateTombstone(tombstone, 1, true, false)).toBe(false);

      // 2 families but unverified -> cannot reinstate
      expect(canReinstateTombstone(tombstone, 2, false, false)).toBe(false);

      // 2 families with verified active malware -> reinstated!
      expect(canReinstateTombstone(tombstone, 2, true, false)).toBe(true);

      // Admin override -> always reinstated
      expect(canReinstateTombstone(tombstone, 1, false, true)).toBe(true);
    });
  });

  describe("Snapshot Pruning Safety", () => {
    it("never prunes active snapshot, staging snapshots, or snapshots within grace period", () => {
      const now = 1700000000000;
      const GRACE = 24 * 3600 * 1000;

      // 1. Currently active
      const activeSnap: FeedSnapshot = {
        snapshot_id: "active-snap",
        feed_id: "urlhaus",
        created_at: new Date(now - 48 * 3600 * 1000).toISOString(),
        status: "promoted",
        total_records: 100,
        malformed_records: 0,
        sha256: "0".repeat(64),
        byte_size: 1000,
      };
      expect(canPruneSnapshot(activeSnap, "active-snap", GRACE, now)).toBe(false);

      // 2. In staging/validating status
      const stagingSnap: FeedSnapshot = {
        snapshot_id: "staging-snap",
        feed_id: "urlhaus",
        created_at: new Date(now - 48 * 3600 * 1000).toISOString(),
        status: "staging",
        total_records: 100,
        malformed_records: 0,
        sha256: "0".repeat(64),
        byte_size: 1000,
      };
      expect(canPruneSnapshot(stagingSnap, "other-snap", GRACE, now)).toBe(false);

      // 3. Within grace period
      const youngSnap: FeedSnapshot = {
        snapshot_id: "young-snap",
        feed_id: "urlhaus",
        created_at: new Date(now - 12 * 3600 * 1000).toISOString(), // 12 hours old (< 24h grace)
        status: "promoted",
        total_records: 100,
        malformed_records: 0,
        sha256: "0".repeat(64),
        byte_size: 1000,
      };
      expect(canPruneSnapshot(youngSnap, "other-snap", GRACE, now)).toBe(false);

      // 4. Superseded, promoted, and older than grace period -> safe to prune!
      const oldSupersededSnap: FeedSnapshot = {
        snapshot_id: "old-snap",
        feed_id: "urlhaus",
        created_at: new Date(now - 48 * 3600 * 1000).toISOString(), // 48h old
        status: "promoted",
        total_records: 100,
        malformed_records: 0,
        sha256: "0".repeat(64),
        byte_size: 1000,
      };
      expect(canPruneSnapshot(oldSupersededSnap, "other-snap", GRACE, now)).toBe(true);
    });
  });
});
