import { describe, it, expect, beforeEach } from "vitest";
import { lookupIndicator, deriveCandidateKeys } from "../indicator-lookup";
import { InMemoryFeedStorage } from "../feed-storage";
import type { ThreatIndicator, RevocationTombstone } from "../feed-types";
import { generateIndicatorId } from "../feed-schema";

describe("Authoritative lookupIndicator Service (Phase 7)", () => {
  let storage: InMemoryFeedStorage;

  beforeEach(() => {
    storage = new InMemoryFeedStorage();
  });

  describe("Candidate Key Derivation", () => {
    it("derives normalized URL and domain variants for URLs", () => {
      const { type, keys } = deriveCandidateKeys("https://evil.example.com/payload.exe?v=1#frag");
      expect(type).toBe("url");
      expect(keys.some((k) => k.includes("evil.example.com"))).toBe(true);
    });

    it("derives normalized hash for SHA256", () => {
      const { type, keys } = deriveCandidateKeys(
        "275A021BBFB6489E54D471899F7DB9D1663FC695EC2FE2A2C4538AABF651FD0F"
      );
      expect(type).toBe("sha256");
      expect(keys[0]).toBe("275a021bbfb6489e54d471899f7db9d1663fc695ec2fe2a2c4538aabf651fd0f");
    });

    it("filters out private IP addresses from IP lookups", () => {
      const { keys } = deriveCandidateKeys("192.168.1.100", "ip");
      expect(keys.length).toBe(0);
    });
  });

  describe("Indicator Matching & Safeguards", () => {
    const snapId = "a".repeat(64);

    beforeEach(async () => {
      // Seed active feed source and snapshot map
      await storage.saveFeedSource({
        id: "urlhaus",
        name: "URLhaus",
        description: "Malware URLs",
        category: "malware",
        format: "csv",
        url: "https://urlhaus.abuse.ch/",
        homepage_url: "https://urlhaus.abuse.ch/",
        license: "CC0",
        attribution: "abuse.ch",
        upstream_family: "abusech",
        update_interval_hours: 1,
        reliability_score: 0.95,
        sample_count: 500,
        is_probationary: false,
        enabled: true,
        active_snapshot_id: snapId,
        last_attempt_at: null,
        last_success_at: null,
        last_etag: null,
        last_modified_header: null,
        consecutive_failures: 0,
        health_status: "healthy",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });
    });

    it("returns matched: false when indicator is not present", async () => {
      const result = await lookupIndicator("https://clean-site.example.com", "url", storage);
      expect(result.matched).toBe(false);
      expect(result.threatCategory).toBeNull();
    });

    it("matches exact active threat indicator and returns full evidence", async () => {
      const testUrl = "https://confirmed-malware.com/drop.exe";
      const lookupVal = testUrl.toLowerCase();
      const indicatorId = generateIndicatorId("url", lookupVal);

      const activeIndicator: ThreatIndicator = {
        indicator_id: indicatorId,
        snapshot_id: snapId,
        feed_id: "urlhaus",
        indicator_type: "url",
        raw_value: testUrl,
        lookup_value: lookupVal,
        derived_variants: [],
        category: "malware",
        severity: "critical",
        confidence_score: 95,
        primary_family: "abusech",
        independent_families_count: 1,
        observation_count: 1,
        known_raw_variants: [{ raw_value: testUrl, first_seen: new Date().toISOString(), feed_id: "urlhaus" }],
        first_seen_at: new Date().toISOString(),
        last_seen_at: new Date().toISOString(),
        verification_status: "online",
        verified_at: new Date().toISOString(),
        verification_source: "urlhaus",
        expires_at: new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString(), // 7 days future
        is_active: true,
        is_revoked: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      const lock = await storage.acquireLock("urlhaus", "worker-test", 60000);
      await storage.materializeIndicatorsBatch("urlhaus", snapId, lock.lock_generation, [activeIndicator], []);
      await storage.releaseLock("urlhaus", "worker-test", lock.lock_generation);

      const result = await lookupIndicator(testUrl, "url", storage);
      expect(result.matched).toBe(true);
      expect(result.threatCategory).toBe("malware");
      expect(result.severity).toBe("critical");
      expect(result.confidence).toBe(95);
      expect(result.sourceAttribution).toContain("urlhaus");
      expect(result.isExpired).toBe(false);
    });

    it("SAFEGUARD 3: skips expired indicators and reports isExpired: true", async () => {
      const expiredUrl = "https://old-malware.example.com/bin";
      const lookupVal = expiredUrl.toLowerCase();
      const indicatorId = generateIndicatorId("url", lookupVal);

      const expiredIndicator: ThreatIndicator = {
        indicator_id: indicatorId,
        snapshot_id: snapId,
        feed_id: "urlhaus",
        indicator_type: "url",
        raw_value: expiredUrl,
        lookup_value: lookupVal,
        derived_variants: [],
        category: "malware",
        severity: "high",
        confidence_score: 80,
        primary_family: "abusech",
        independent_families_count: 1,
        observation_count: 1,
        known_raw_variants: [],
        first_seen_at: new Date(Date.now() - 30 * 24 * 3600 * 1000).toISOString(),
        last_seen_at: new Date(Date.now() - 25 * 24 * 3600 * 1000).toISOString(),
        verification_status: "online",
        verified_at: null,
        verification_source: null,
        expires_at: new Date(Date.now() - 5000).toISOString(), // Expired 5 seconds ago!
        is_active: true,
        is_revoked: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      const lock = await storage.acquireLock("urlhaus", "worker-test", 60000);
      await storage.materializeIndicatorsBatch("urlhaus", snapId, lock.lock_generation, [expiredIndicator], []);
      await storage.releaseLock("urlhaus", "worker-test", lock.lock_generation);

      const result = await lookupIndicator(expiredUrl, "url", storage);
      expect(result.matched).toBe(false); // Does NOT convict!
      expect(result.isExpired).toBe(true);
      expect(result.explanation).toContain("expired");
    });

    it("SAFEGUARD: ignores tombstoned indicators (false-positive prevention)", async () => {
      const fpUrl = "https://benign-service.com/api";
      const lookupVal = fpUrl.toLowerCase();
      const indicatorId = generateIndicatorId("url", lookupVal);

      const indicator: ThreatIndicator = {
        indicator_id: indicatorId,
        snapshot_id: snapId,
        feed_id: "urlhaus",
        indicator_type: "url",
        raw_value: fpUrl,
        lookup_value: lookupVal,
        derived_variants: [],
        category: "malware",
        severity: "high",
        confidence_score: 85,
        primary_family: "abusech",
        independent_families_count: 1,
        observation_count: 1,
        known_raw_variants: [],
        first_seen_at: new Date().toISOString(),
        last_seen_at: new Date().toISOString(),
        verification_status: "online",
        verified_at: null,
        verification_source: null,
        expires_at: new Date(Date.now() + 86400000).toISOString(),
        is_active: true,
        is_revoked: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      const lock = await storage.acquireLock("urlhaus", "worker-test", 60000);
      await storage.materializeIndicatorsBatch("urlhaus", snapId, lock.lock_generation, [indicator], []);
      await storage.releaseLock("urlhaus", "worker-test", lock.lock_generation);

      // Add tombstone
      const tombstone: RevocationTombstone = {
        indicator_id: indicatorId,
        lookup_value: lookupVal,
        indicator_type: "url",
        revoked_at: new Date().toISOString(),
        cooldown_expires_at: new Date(Date.now() + 90 * 86400000).toISOString(),
        reason: "false_positive",
        audit_notes: "Legitimate CDN endpoint mistakenly flagged",
        reinstated_at: null,
        reinstatement_audit: null,
      };
      await storage.saveTombstone(tombstone);

      const result = await lookupIndicator(fpUrl, "url", storage);
      expect(result.matched).toBe(false); // Protected by tombstone!
    });
  });
});
