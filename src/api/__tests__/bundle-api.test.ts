import { describe, it, expect, beforeEach } from "vitest";
import { handleBundleRequest } from "../intelligence/bundle";
import {
  sharedFeedStorage,
  sharedBundleCompiler,
} from "../../server/intelligence/feed-service";
import type { ThreatIndicator } from "../../server/intelligence/feed-types";

describe("Stage 2.6.7 — Bundle Distribution API (/api/intelligence/bundle)", () => {
  beforeEach(async () => {
    // Reset/seed test data in shared feed storage
    const snapId = "3".repeat(64);
    await sharedFeedStorage.saveFeedSource({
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

    const lock = await sharedFeedStorage.acquireLock("urlhaus", "api-worker", 60000, true);

    const ind: ThreatIndicator = {
      indicator_id: "api-test-ind",
      snapshot_id: snapId,
      feed_id: "urlhaus",
      indicator_type: "url",
      raw_value: "https://malware-drop.org/stage1.bin",
      lookup_value: "https://malware-drop.org/stage1.bin",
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

    await sharedFeedStorage.materializeIndicatorsBatch("urlhaus", snapId, lock.lock_generation, [ind], []);
  });

  it("rejects POST or PUT methods with 405 Method Not Allowed", async () => {
    const req = new Request("https://shieldone.local/api/intelligence/bundle", { method: "POST" });
    const res = await handleBundleRequest(req);
    expect(res.status).toBe(405);
    expect(res.headers.get("Allow")).toBe("GET, HEAD");
  });

  it("serves full authenticated bundle on initial client request", async () => {
    const req = new Request("https://shieldone.local/api/intelligence/bundle", { method: "GET" });
    const res = await handleBundleRequest(req);
    expect(res.status).toBe(200);
    expect(res.headers.get("Content-Type")).toBe("application/json");
    expect(res.headers.get("x-shieldone-bundle-type")).toBe("full");
    expect(res.headers.get("ETag")).toBeTruthy();

    const body = await res.json();
    expect(body.manifest).toBeDefined();
    expect(body.manifest.manifest_version).toBe(1);
    expect(body.manifest.sequence).toBeGreaterThanOrEqual(1);
    expect(body.payload.bundleType).toBe("full");
  });

  it("returns HTTP 304 Not Modified when client ETag matches", async () => {
    // 1. Initial request to fetch latest ETag
    const req1 = new Request("https://shieldone.local/api/intelligence/bundle", { method: "GET" });
    const res1 = await handleBundleRequest(req1);
    const etag = res1.headers.get("ETag");
    expect(etag).toBeTruthy();

    // 2. Request with If-None-Match
    const req2 = new Request("https://shieldone.local/api/intelligence/bundle", {
      method: "GET",
      headers: {
        "If-None-Match": etag!,
      },
    });
    const res2 = await handleBundleRequest(req2);
    expect(res2.status).toBe(304);
  });

  it("serves delta bundle when client is at seq - 1 and requests delta", async () => {
    // 1. Compile bundle 1, then compile bundle 2 on server
    const bundle1 = await sharedBundleCompiler.compileFullBundle();
    const seq1 = bundle1.manifest.sequence;
    const bundle2 = await sharedBundleCompiler.compileDeltaBundle(seq1);
    const seq2 = bundle2.manifest.sequence;

    // 2. Client at seq1 requests update with delta preference
    const req = new Request(`https://shieldone.local/api/intelligence/bundle?mode=delta`, {
      method: "GET",
      headers: {
        "x-shieldone-sequence": String(seq1),
        "x-shieldone-manifest-version": "1",
      },
    });

    const res = await handleBundleRequest(req);
    expect(res.status).toBe(200);
    expect(res.headers.get("x-shieldone-bundle-type")).toBe("delta");
    expect(res.headers.get("x-shieldone-base-sequence")).toBe(String(seq1));
    expect(res.headers.get("x-shieldone-sequence")).toBe(String(seq2));

    const body = await res.json();
    expect(body.payload.bundleType).toBe("delta");
    expect(body.payload.baseSequence).toBe(seq1);
    expect(body.payload.sequence).toBe(seq2);
  });

  it("falls back to full snapshot when sequence gap > 1", async () => {
    // Compile seq 1, seq 2, seq 3
    const b1 = await sharedBundleCompiler.compileFullBundle();
    const d2 = await sharedBundleCompiler.compileDeltaBundle(b1.manifest.sequence);
    const d3 = await sharedBundleCompiler.compileDeltaBundle(d2.manifest.sequence);

    // Client requests update from b1.sequence (gap of 2 from current d3)
    const req = new Request(`https://shieldone.local/api/intelligence/bundle`, {
      method: "GET",
      headers: {
        "x-shieldone-sequence": String(b1.manifest.sequence),
      },
    });

    const res = await handleBundleRequest(req);
    expect(res.status).toBe(200);
    // Must fall back to full snapshot
    expect(res.headers.get("x-shieldone-bundle-type")).toBe("full");
    expect(res.headers.get("x-shieldone-fallback-reason")).toMatch(/Sequence gap/);
  });
});
