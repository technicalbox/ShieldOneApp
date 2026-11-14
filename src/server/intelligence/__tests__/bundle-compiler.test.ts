import { describe, it, expect, beforeEach } from "vitest";
import {
  BundleCompiler,
  DEFAULT_ROOT_KEY_ID,
  DEFAULT_ROOT_PRIV_PKCS8_HEX,
} from "../bundle-compiler";
import { InMemoryFeedStorage } from "../feed-storage";
import {
  validateManifestMetadata,
  verifyManifestSignature,
  verifyPayloadIntegrity,
} from "../../../lib/detector/manifest";
import { TRUSTED_PUBLIC_KEYS } from "../../../lib/detector/keys";
import type { ThreatIndicator, RevocationTombstone } from "../feed-types";

describe("Stage 2.6.5 — Full & Delta Signed Bundle Compiler", () => {
  let storage: InMemoryFeedStorage;
  let compiler: BundleCompiler;

  beforeEach(() => {
    storage = new InMemoryFeedStorage();
    compiler = new BundleCompiler(
      storage,
      DEFAULT_ROOT_PRIV_PKCS8_HEX,
      DEFAULT_ROOT_KEY_ID
    );
  });

  describe("Full Bundle Compilation & Cryptographic Verification", () => {
    it("compiles and signs full bundle verified by Stage 2.5 Web Crypto verifier", async () => {
      // Seed feed registry with active snapshot
      const snapId = "1".repeat(64);
      await storage.saveFeedSource({
        id: "urlhaus",
        name: "URLhaus",
        description: "Malware URLs",
        category: "malware",
        format: "csv",
        url: "https://urlhaus.abuse.ch",
        homepage_url: "https://urlhaus.abuse.ch",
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

      const indicator: ThreatIndicator = {
        indicator_id: "ind-1",
        snapshot_id: snapId,
        feed_id: "urlhaus",
        indicator_type: "url",
        raw_value: "https://evil-sample.com/loader.exe",
        lookup_value: "https://evil-sample.com/loader.exe",
        derived_variants: [],
        category: "malware",
        severity: "high",
        confidence_score: 95,
        primary_family: "abusech",
        independent_families_count: 1,
        observation_count: 1,
        known_raw_variants: [{ raw_value: "https://evil-sample.com/loader.exe", first_seen: new Date().toISOString(), feed_id: "urlhaus" }],
        first_seen_at: new Date().toISOString(),
        last_seen_at: new Date().toISOString(),
        verification_status: "online",
        verified_at: new Date().toISOString(),
        verification_source: "urlhaus",
        expires_at: new Date(Date.now() + 14 * 24 * 3600 * 1000).toISOString(),
        is_active: true,
        is_revoked: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      const lock = await storage.acquireLock("urlhaus", "worker-1", 60000);
      await storage.materializeIndicatorsBatch("urlhaus", snapId, lock.lock_generation, [indicator], []);

      const result = await compiler.compileFullBundle({
        keywords: [
          {
            keyword: "urgent verification",
            weight: 8,
            category: "urgency",
            severity: "high",
            language: "en",
            source: "test",
          },
        ],
        tlds: [{ tld: ".tk", severity: "high", source: "test", notes: "Suspicious TLD" }],
        trustedDomains: [{ domain: "google.com", category: "search", confidence: 100 }],
      });

      expect(result.manifest.sequence).toBe(1);
      expect(result.manifest.counts.threat_indicators).toBe(1);
      expect(result.manifest.counts.keywords).toBe(1);

      // Verify metadata schema
      const metaVal = validateManifestMetadata(result.manifest, 0);
      expect(metaVal.valid).toBe(true);

      // Verify authentic Ed25519 signature using genuine public keystore
      const sigVal = await verifyManifestSignature(result.manifest, TRUSTED_PUBLIC_KEYS);
      expect(sigVal.valid).toBe(true);

      // Verify payload SHA-256 integrity
      const payloadVal = await verifyPayloadIntegrity(result.payloadBytes, result.manifest, result.payloadData as any);
      expect(payloadVal.valid).toBe(true);
    });

    it("filters out indicators with active tombstones", async () => {
      const snapId = "2".repeat(64);
      await storage.saveFeedSource({
        id: "urlhaus",
        name: "URLhaus",
        description: "Malware URLs",
        category: "malware",
        format: "csv",
        url: "https://urlhaus.abuse.ch",
        homepage_url: "https://urlhaus.abuse.ch",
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

      const ind1: ThreatIndicator = {
        indicator_id: "ind-good",
        snapshot_id: snapId,
        feed_id: "urlhaus",
        indicator_type: "url",
        raw_value: "https://real-malware.com/evil",
        lookup_value: "https://real-malware.com/evil",
        derived_variants: [],
        category: "malware",
        severity: "high",
        confidence_score: 90,
        primary_family: "abusech",
        independent_families_count: 1,
        observation_count: 1,
        known_raw_variants: [],
        first_seen_at: new Date().toISOString(),
        last_seen_at: new Date().toISOString(),
        verification_status: "online",
        verified_at: new Date().toISOString(),
        verification_source: "urlhaus",
        expires_at: new Date(Date.now() + 14 * 24 * 3600 * 1000).toISOString(),
        is_active: true,
        is_revoked: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      const ind2: ThreatIndicator = {
        indicator_id: "ind-revoked",
        snapshot_id: snapId,
        feed_id: "urlhaus",
        indicator_type: "url",
        raw_value: "https://false-positive.com/benign",
        lookup_value: "https://false-positive.com/benign",
        derived_variants: [],
        category: "malware",
        severity: "low",
        confidence_score: 50,
        primary_family: "abusech",
        independent_families_count: 1,
        observation_count: 1,
        known_raw_variants: [],
        first_seen_at: new Date().toISOString(),
        last_seen_at: new Date().toISOString(),
        verification_status: "unverified",
        verified_at: null,
        verification_source: null,
        expires_at: new Date(Date.now() + 14 * 24 * 3600 * 1000).toISOString(),
        is_active: true,
        is_revoked: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      const lock = await storage.acquireLock("urlhaus", "worker-2", 60000);
      await storage.materializeIndicatorsBatch("urlhaus", snapId, lock.lock_generation, [ind1, ind2], []);

      // Add tombstone for ind2
      const tomb: RevocationTombstone = {
        indicator_id: "ind-revoked",
        lookup_value: "https://false-positive.com/benign",
        indicator_type: "url",
        revoked_at: new Date().toISOString(),
        cooldown_expires_at: new Date(Date.now() + 90 * 24 * 3600 * 1000).toISOString(),
        reason: "false_positive",
        audit_notes: "CDN benign endpoint",
        reinstated_at: null,
        reinstatement_audit: null,
      };
      await storage.saveTombstone(tomb);

      const res = await compiler.compileFullBundle();
      expect(res.manifest.counts.threat_indicators).toBe(1);
      const fullPayload = res.payloadData as any;
      expect(fullPayload.threatIndicators.length).toBe(1);
      expect(fullPayload.threatIndicators[0].indicator_id).toBe("ind-good");
    });
  });

  describe("Delta Bundle Compilation & Fallback Contract", () => {
    it("compiles delta bundle for sequence diff 1 and enforces base sequence verification", async () => {
      // Step 1: Compile base full bundle (sequence 1)
      const bundle1 = await compiler.compileFullBundle();
      expect(bundle1.manifest.sequence).toBe(1);

      // Step 2: Compile delta bundle (from sequence 1 to sequence 2)
      const deltaResult = await compiler.compileDeltaBundle(1);
      expect(deltaResult.manifest.sequence).toBe(2);
      expect(deltaResult.historyRecord.base_sequence).toBe(1);

      const deltaPayload = deltaResult.payloadData as any;
      expect(deltaPayload.bundleType).toBe("delta");
      expect(deltaPayload.baseSequence).toBe(1);
      expect(deltaPayload.sequence).toBe(2);

      // Verify Ed25519 signature on delta
      const sigVal = await verifyManifestSignature(deltaResult.manifest, TRUSTED_PUBLIC_KEYS);
      expect(sigVal.valid).toBe(true);

      // Base sequence 999 not found -> throws not found
      await expect(compiler.compileDeltaBundle(999)).rejects.toThrow(/not found in bundle history/);

      // Now compile seq 3 so next sequence will be 4
      await compiler.compileDeltaBundle(2);

      // Attempt delta from sequence 1 (gap of 3: next=4, base=1) -> must throw sequence gap too large
      await expect(compiler.compileDeltaBundle(1)).rejects.toThrow(/Delta sequence gap too large/);
    });

    it("evaluates client requests according to the Architecture Fallback Matrix", async () => {
      // Compile seq 1 and seq 2
      await compiler.compileFullBundle();
      await compiler.compileDeltaBundle(1);

      // Scenario 1: Client at seq 2 -> 304 Not Modified
      const evalUpToDate = await compiler.evaluateClientRequest({ clientSequence: 2 });
      expect(evalUpToDate.action).toBe("not_modified");

      // Scenario 2: Client at seq 1 with delta support -> serve_delta
      const evalDelta = await compiler.evaluateClientRequest({
        clientSequence: 1,
        clientManifestVersion: 1,
        clientSupportsDelta: true,
      });
      expect(evalDelta.action).toBe("serve_delta");

      // Scenario 3: Client at seq 0 or missing sequence -> serve_full
      const evalNewClient = await compiler.evaluateClientRequest({});
      expect(evalNewClient.action).toBe("serve_full");

      // Scenario 4: Sequence gap > 1 (e.g. server compiles seq 3)
      await compiler.compileDeltaBundle(2);
      const evalGap = await compiler.evaluateClientRequest({
        clientSequence: 1, // Gap of 2 (3 - 1 = 2)
        clientSupportsDelta: true,
      });
      expect(evalGap.action).toBe("serve_full");
      expect(evalGap.reason).toMatch(/Sequence gap/);
    });
  });
});
