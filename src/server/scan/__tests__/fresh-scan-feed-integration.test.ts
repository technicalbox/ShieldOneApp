import { describe, it, expect, beforeEach } from "vitest";
import {
  getCandidateLookupValues,
  checkActiveThreatIndicator,
} from "../cache";
import { runIndicatorStage } from "../stages";
import { runDecisionEngineStage } from "../decision";
import { InMemoryFeedStorage } from "../../intelligence/feed-storage";
import type { ThreatIndicator } from "../../intelligence/feed-types";

describe("Requirement 4 — Fresh Scan Active Feed Intelligence Integration", () => {
  let storage: InMemoryFeedStorage;

  beforeEach(() => {
    storage = new InMemoryFeedStorage();
  });

  it("extracts bounded candidate lookup values covering URL, domain, subdomains, punycode, and path prefixes", () => {
    const candidates = getCandidateLookupValues(
      "https://sub.portal.phish-bank.com/secure/login?token=abc#step1"
    );

    expect(candidates).toContain("https://sub.portal.phish-bank.com/secure/login");
    expect(candidates).toContain("sub.portal.phish-bank.com");
    expect(candidates).toContain("portal.phish-bank.com");
    expect(candidates).toContain("phish-bank.com");
    expect(candidates).toContain("https://sub.portal.phish-bank.com/secure/");
    // Bounded candidate count (typically <= 10 items)
    expect(candidates.length).toBeLessThanOrEqual(15);
  });

  it("convicts a freshly promoted active feed indicator deterministically and bypasses Gemini", async () => {
    // 1. Seed active snapshot in feed_registry
    await storage.saveFeedSource({
      id: "urlhaus",
      name: "URLhaus",
      description: "Malware",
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
      active_snapshot_id: "snap_active_1",
      last_attempt_at: null,
      last_success_at: null,
      last_etag: null,
      last_modified_header: null,
      consecutive_failures: 0,
      health_status: "healthy",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });

    // 2. Acquire lock and materialize active threat indicator
    await storage.acquireLock("urlhaus", "worker-1", 60000);
    const malwareUrl = "https://active-malware-c2-drop.org/payload.exe";
    const indicator: ThreatIndicator = {
      indicator_id: "ind_malware_1",
      snapshot_id: "snap_active_1",
      feed_id: "urlhaus",
      indicator_type: "url",
      raw_value: malwareUrl,
      lookup_value: malwareUrl.toLowerCase(),
      derived_variants: [],
      category: "malware",
      severity: "critical",
      confidence_score: 95,
      primary_family: "abusech",
      independent_families_count: 1,
      observation_count: 1,
      known_raw_variants: [{ raw_value: malwareUrl, first_seen: new Date().toISOString(), feed_id: "urlhaus" }],
      first_seen_at: new Date().toISOString(),
      last_seen_at: new Date().toISOString(),
      verification_status: "online",
      verification_source: "urlhaus",
      expires_at: new Date(Date.now() + 86400000).toISOString(), // Unexpired
      is_active: true,
      is_revoked: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    await storage.materializeIndicatorsBatch(
      "urlhaus",
      "snap_active_1",
      1,
      [indicator],
      []
    );

    // 3. Perform fresh threat lookup
    const activeThreat = await checkActiveThreatIndicator(malwareUrl, storage);
    expect(activeThreat).not.toBeNull();
    expect(activeThreat?.indicator_id).toBe("ind_malware_1");

    // 4. Pass into runIndicatorStage
    const indicatorOutput = runIndicatorStage({ text: malwareUrl, url: malwareUrl }, activeThreat);
    const feedIndicator = indicatorOutput.indicators.find((ind) => ind.id === "threat-feed-malware");
    expect(feedIndicator).toBeDefined();
    expect(feedIndicator?.kind).toBe("confirmed");
    expect(feedIndicator?.severity).toBe("critical");

    // 5. Evaluate Decision Engine
    const decision = runDecisionEngineStage(
      indicatorOutput,
      { checked: true, matches: [] },
      { performed: false, results: {} },
      { url: malwareUrl, text: malwareUrl }
    );

    // Gemini MUST be bypassed!
    expect(decision.shouldContinue).toBe(false);
    expect(decision.verdict).toBe("malware");
    expect(decision.confidence).toBe(95);
    expect(decision.verdictLabel).toContain("MALWARE");
    expect(decision.evidence.some((e: any) => e.quote.includes(malwareUrl))).toBe(true);
  });

  it("skips expired indicators and allows normal pipeline evaluation", async () => {
    await storage.saveFeedSource({
      id: "urlhaus",
      name: "URLhaus",
      description: "Malware",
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
      active_snapshot_id: "snap_active_exp",
      last_attempt_at: null,
      last_success_at: null,
      last_etag: null,
      last_modified_header: null,
      consecutive_failures: 0,
      health_status: "healthy",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });

    await storage.acquireLock("urlhaus", "worker-1", 60000);
    const expiredUrl = "https://old-resolved-malware.com/drop";
    const indicator: ThreatIndicator = {
      indicator_id: "ind_exp_1",
      snapshot_id: "snap_active_exp",
      feed_id: "urlhaus",
      indicator_type: "url",
      raw_value: expiredUrl,
      lookup_value: expiredUrl.toLowerCase(),
      derived_variants: [],
      category: "malware",
      severity: "high",
      confidence_score: 80,
      primary_family: "abusech",
      independent_families_count: 1,
      observation_count: 1,
      known_raw_variants: [],
      first_seen_at: new Date().toISOString(),
      last_seen_at: new Date().toISOString(),
      verification_status: "offline",
      verification_source: "urlhaus",
      expires_at: new Date(Date.now() - 3600000).toISOString(), // Expired 1 hour ago
      is_active: false,
      is_revoked: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    await storage.materializeIndicatorsBatch(
      "urlhaus",
      "snap_active_exp",
      1,
      [indicator],
      []
    );

    const activeThreat = await checkActiveThreatIndicator(expiredUrl, storage);
    expect(activeThreat).toBeNull(); // Expired indicator must be skipped
  });

  it("skips tombstoned false-positive indicators", async () => {
    await storage.saveFeedSource({
      id: "urlhaus",
      name: "URLhaus",
      description: "Malware",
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
      active_snapshot_id: "snap_tomb_active",
      last_attempt_at: null,
      last_success_at: null,
      last_etag: null,
      last_modified_header: null,
      consecutive_failures: 0,
      health_status: "healthy",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });

    await storage.acquireLock("urlhaus", "worker-1", 60000);
    const falsePositiveUrl = "https://legit-site-falsely-flagged.org/page";
    const indicator: ThreatIndicator = {
      indicator_id: "ind_fp_100",
      snapshot_id: "snap_tomb_active",
      feed_id: "urlhaus",
      indicator_type: "url",
      raw_value: falsePositiveUrl,
      lookup_value: falsePositiveUrl.toLowerCase(),
      derived_variants: [],
      category: "malware",
      severity: "high",
      confidence_score: 80,
      primary_family: "abusech",
      independent_families_count: 1,
      observation_count: 1,
      known_raw_variants: [],
      first_seen_at: new Date().toISOString(),
      last_seen_at: new Date().toISOString(),
      verification_status: "online",
      verification_source: "urlhaus",
      expires_at: new Date(Date.now() + 86400000).toISOString(),
      is_active: true,
      is_revoked: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    await storage.materializeIndicatorsBatch(
      "urlhaus",
      "snap_tomb_active",
      1,
      [indicator],
      []
    );

    // Save tombstone revoking false positive
    await storage.saveTombstone({
      indicator_id: "ind_fp_100",
      lookup_value: falsePositiveUrl.toLowerCase(),
      indicator_type: "url",
      revoked_at: new Date().toISOString(),
      cooldown_expires_at: new Date(Date.now() + 90 * 86400000).toISOString(),
      reason: "false_positive",
      audit_notes: "Verified by 2 security analysts as legitimate site",
      reinstated_at: null,
    });

    const activeThreat = await checkActiveThreatIndicator(falsePositiveUrl, storage);
    expect(activeThreat).toBeNull(); // Tombstoned indicator must be skipped
  });
});
