import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { ClientIntelligenceStore } from "../client-store";
import {
  type AuthenticatedIntelligenceManifest,
  validateManifestMetadata,
  verifyManifestSignature,
  verifyPayloadIntegrity,
} from "../../detector/manifest";
import { TRUSTED_PUBLIC_KEYS } from "../../detector/keys";
import { createSignedBundle, signCanonicalManifest } from "../../detector/signer";

// Authentic test keys matching TRUSTED_PUBLIC_KEYS
const ROOT_PRIV_HEX =
  "302e020100300506032b65700422042004881b01cf74aad6a0b8c44511e96ec99c27ac9bd0efe03441b2892e333ea9d3";
const BACKUP_PRIV_HEX =
  "302e020100300506032b6570042204203befd866729677a44e9d950edf6058dc73f874d92bc639087c724144c21d2b2a";
const REVOKED_PRIV_HEX =
  "302e020100300506032b657004220420942cec110c1b55ec5b23e8115a05351be5954d26b9fc5efc51ecc8f6be3c47cb";

// Mock IndexedDB Factory for isolated in-memory unit tests
function createMockIdb() {
  const tables: Record<string, Map<string, any>> = {
    metadata: new Map(),
    keywords: new Map(),
    tlds: new Map(),
    trusted_domains: new Map(),
  };

  return {
    open: () => {
      const openReq: any = {
        onsuccess: null,
        onerror: null,
        onupgradeneeded: null,
        result: {
          objectStoreNames: {
            contains: (name: string) => Object.keys(tables).includes(name),
          },
          createObjectStore: (name: string) => {
            if (!tables[name]) tables[name] = new Map();
          },
          transaction: (storeNames: string | string[], mode: string) => {
            const names = Array.isArray(storeNames) ? storeNames : [storeNames];
            const tx: any = {
              oncomplete: null,
              onerror: null,
              abort: vi.fn(),
              objectStore: (name: string) => {
                const map = tables[name] || new Map();
                return {
                  get: (key: string) => {
                    const req: any = { onsuccess: null, onerror: null, result: map.get(key) };
                    setTimeout(() => req.onsuccess && req.onsuccess({ target: req }), 0);
                    return req;
                  },
                  getAll: () => {
                    const req: any = { onsuccess: null, onerror: null, result: Array.from(map.values()) };
                    setTimeout(() => req.onsuccess && req.onsuccess({ target: req }), 0);
                    return req;
                  },
                  put: (val: any) => {
                    const key = val.key || val.keyword || val.tld || val.domain;
                    map.set(key, val);
                    const req: any = { onsuccess: null, onerror: null };
                    setTimeout(() => req.onsuccess && req.onsuccess({ target: req }), 0);
                    return req;
                  },
                };
              },
            };
            setTimeout(() => tx.oncomplete && tx.oncomplete(), 5);
            return tx;
          },
        },
      };
      setTimeout(() => {
        if (openReq.onupgradeneeded) openReq.onupgradeneeded({ target: openReq });
        if (openReq.onsuccess) openReq.onsuccess({ target: openReq });
      }, 0);
      return openReq;
    },
  };
}

describe("Stage 2.5 — Authenticated Intelligence Updates & Cryptographic Verification", () => {
  let mockIdb: any;
  let store: ClientIntelligenceStore;

  beforeEach(async () => {
    mockIdb = createMockIdb();
    store = new ClientIntelligenceStore(mockIdb as any);
    await store.init();
  });

  // 1. Valid Ed25519 signature
  it("verifies and installs bundle with valid Ed25519 signature", async () => {
    const bundle = await createSignedBundle({
      bundleVersion: "2026.11.15.01",
      sequence: 2,
      privateKeyPkcs8Hex: ROOT_PRIV_HEX,
      keyId: "shieldone-root-2026",
      payloadData: {
        keywords: [
          {
            keyword: "tax fraud refund",
            weight: 20,
            category: "banking",
            severity: "critical",
            language: "en",
            source: "test_update",
          },
        ],
        tlds: [
          {
            tld: ".phishingtld",
            severity: "critical",
            source: "test_update",
            notes: "High risk test TLD",
          },
        ],
        trustedDomains: [
          {
            domain: "verified-bank.example.com",
            category: "banking",
            confidence: 99,
          },
        ],
      },
    });

    const success = await store.applyAuthenticatedUpdate(
      bundle.manifest,
      bundle.payloadBytes,
      bundle.payloadData
    );

    expect(success).toBe(true);
    expect(store.metadata.sequence).toBe(2);
    expect(store.metadata.bundle_version).toBe("2026.11.15.01");

    // Verify new indicators are immediately active in memory
    const matches = store.findKeywords("you have a tax fraud refund available");
    expect(matches.length).toBe(1);
    expect(matches[0].keyword).toBe("tax fraud refund");
    expect(matches[0].severity).toBe("critical");

    expect(store.checkTld(".phishingtld")).toBeDefined();
    expect(store.checkTrustedDomain("verified-bank.example.com")).toBeDefined();
  });

  // 2. Invalid digital signature
  it("rejects update when Ed25519 signature is invalid/tampered", async () => {
    const bundle = await createSignedBundle({
      bundleVersion: "2026.11.15.02",
      sequence: 2,
      privateKeyPkcs8Hex: ROOT_PRIV_HEX,
      keyId: "shieldone-root-2026",
      payloadData: {
        keywords: [
          {
            keyword: "malicious keyword",
            weight: 15,
            category: "test",
            severity: "high",
            language: "en",
            source: "test",
          },
        ],
        tlds: [],
        trustedDomains: [],
      },
    });

    // Tamper with signature bytes
    const tamperedSig = "ff" + bundle.manifest.payload.signature.slice(2);
    bundle.manifest.payload.signature = tamperedSig;

    const initialSeq = store.metadata.sequence;
    const initialKws = store.counts.keywords;

    await expect(
      store.applyAuthenticatedUpdate(bundle.manifest, bundle.payloadBytes, bundle.payloadData)
    ).rejects.toThrow("signature verification failed");

    // Existing database is untouched
    expect(store.metadata.sequence).toBe(initialSeq);
    expect(store.counts.keywords).toBe(initialKws);
    expect(store.lastUpdateError).toContain("signature verification failed");
  });

  // 3. Unknown signing key
  it("rejects update signed with unknown key identifier", async () => {
    const bundle = await createSignedBundle({
      bundleVersion: "2026.11.15.03",
      sequence: 2,
      privateKeyPkcs8Hex: ROOT_PRIV_HEX,
      keyId: "rogue-untrusted-key-id",
      payloadData: {
        keywords: [],
        tlds: [],
        trustedDomains: [],
      },
    });

    await expect(
      store.applyAuthenticatedUpdate(bundle.manifest, bundle.payloadBytes, bundle.payloadData)
    ).rejects.toThrow("Unknown signing key identifier");

    expect(store.metadata.sequence).toBe(1);
  });

  // 4. Revoked key
  it("rejects update signed with a revoked key", async () => {
    const bundle = await createSignedBundle({
      bundleVersion: "2026.11.15.04",
      sequence: 2,
      privateKeyPkcs8Hex: REVOKED_PRIV_HEX,
      keyId: "shieldone-revoked-sample",
      payloadData: {
        keywords: [],
        tlds: [],
        trustedDomains: [],
      },
    });

    await expect(
      store.applyAuthenticatedUpdate(bundle.manifest, bundle.payloadBytes, bundle.payloadData)
    ).rejects.toThrow("has been revoked");

    expect(store.metadata.sequence).toBe(1);
  });

  // 5. Expired manifest
  it("rejects expired update bundles to prevent replay attacks", async () => {
    const bundle = await createSignedBundle({
      bundleVersion: "2026.11.15.05",
      sequence: 2,
      privateKeyPkcs8Hex: ROOT_PRIV_HEX,
      keyId: "shieldone-root-2026",
      compiledAt: "2025-01-01T00:00:00Z",
      expiresAt: "2025-02-01T00:00:00Z", // Past date
      payloadData: {
        keywords: [],
        tlds: [],
        trustedDomains: [],
      },
    });

    await expect(
      store.applyAuthenticatedUpdate(bundle.manifest, bundle.payloadBytes, bundle.payloadData)
    ).rejects.toThrow("Bundle is expired");

    expect(store.metadata.sequence).toBe(1);
  });

  // 6. Modified payload (SHA-256 hash mismatch)
  it("rejects update when payload bytes are modified after signing", async () => {
    const bundle = await createSignedBundle({
      bundleVersion: "2026.11.15.06",
      sequence: 2,
      privateKeyPkcs8Hex: ROOT_PRIV_HEX,
      keyId: "shieldone-root-2026",
      payloadData: {
        keywords: [
          {
            keyword: "legit keyword",
            weight: 10,
            category: "banking",
            severity: "low",
            language: "en",
            source: "test",
          },
        ],
        tlds: [],
        trustedDomains: [],
      },
    });

    // Tamper with payload bytes
    const tamperedBytes = new Uint8Array(bundle.payloadBytes);
    tamperedBytes[tamperedBytes.length - 2] = 0x21; // inject '!'

    await expect(
      store.applyAuthenticatedUpdate(bundle.manifest, tamperedBytes, bundle.payloadData)
    ).rejects.toThrow("SHA-256 checksum mismatch");

    expect(store.metadata.sequence).toBe(1);
  });

  // 7. Incorrect payload size
  it("rejects update when payload size does not match declared manifest size", async () => {
    const bundle = await createSignedBundle({
      bundleVersion: "2026.11.15.07",
      sequence: 2,
      privateKeyPkcs8Hex: ROOT_PRIV_HEX,
      keyId: "shieldone-root-2026",
      payloadData: {
        keywords: [],
        tlds: [],
        trustedDomains: [],
      },
    });

    // Truncate payload
    const truncated = bundle.payloadBytes.slice(0, bundle.payloadBytes.length - 5);

    await expect(
      store.applyAuthenticatedUpdate(bundle.manifest, truncated, bundle.payloadData)
    ).rejects.toThrow("byte size mismatch");

    expect(store.metadata.sequence).toBe(1);
  });

  // 8. Incorrect schema version
  it("rejects unsupported manifest schema versions", async () => {
    const bundle = await createSignedBundle({
      bundleVersion: "2026.11.15.08",
      sequence: 2,
      privateKeyPkcs8Hex: ROOT_PRIV_HEX,
      keyId: "shieldone-root-2026",
      payloadData: { keywords: [], tlds: [], trustedDomains: [] },
    });

    (bundle.manifest as any).manifest_version = 2; // Unsupported

    await expect(
      store.applyAuthenticatedUpdate(bundle.manifest, bundle.payloadBytes, bundle.payloadData)
    ).rejects.toThrow("Unsupported manifest version: 2");

    expect(store.metadata.sequence).toBe(1);
  });

  // 9. Rollback sequence
  it("strictly rejects anti-rollback updates where sequence <= current", async () => {
    const bundle = await createSignedBundle({
      bundleVersion: "2026.11.15.09",
      sequence: 1, // Current is 1; must strictly exceed 1
      privateKeyPkcs8Hex: ROOT_PRIV_HEX,
      keyId: "shieldone-root-2026",
      payloadData: { keywords: [], tlds: [], trustedDomains: [] },
    });

    await expect(
      store.applyAuthenticatedUpdate(bundle.manifest, bundle.payloadBytes, bundle.payloadData)
    ).rejects.toThrow("Anti-rollback violation");

    expect(store.metadata.sequence).toBe(1);
  });

  // 10. Duplicate indicators
  it("rejects update containing duplicate indicator records in the same bundle", async () => {
    const duplicateData = {
      keywords: [
        { keyword: "dup_kw", weight: 10, category: "test", severity: "low" as const, language: "en", source: "test" },
        { keyword: "dup_kw", weight: 15, category: "test", severity: "high" as const, language: "en", source: "test" },
      ],
      tlds: [],
      trustedDomains: [],
    };

    const bundle = await createSignedBundle({
      bundleVersion: "2026.11.15.10",
      sequence: 2,
      privateKeyPkcs8Hex: ROOT_PRIV_HEX,
      keyId: "shieldone-root-2026",
      payloadData: duplicateData,
    });

    await expect(
      store.applyAuthenticatedUpdate(bundle.manifest, bundle.payloadBytes, bundle.payloadData)
    ).rejects.toThrow("Duplicate keyword indicator in update bundle");

    expect(store.metadata.sequence).toBe(1);
  });

  // 11. Corrupted update (malformed indicator record)
  it("rejects update containing malformed records", async () => {
    const malformedData = {
      keywords: [
        { keyword: "", weight: 10, category: "test", severity: "low" as any, language: "en", source: "test" },
      ],
      tlds: [],
      trustedDomains: [],
    };

    const bundle = await createSignedBundle({
      bundleVersion: "2026.11.15.11",
      sequence: 2,
      privateKeyPkcs8Hex: ROOT_PRIV_HEX,
      keyId: "shieldone-root-2026",
      payloadData: malformedData,
    });

    await expect(
      store.applyAuthenticatedUpdate(bundle.manifest, bundle.payloadBytes, bundle.payloadData)
    ).rejects.toThrow("Malformed keyword record");

    expect(store.metadata.sequence).toBe(1);
  });

  // 12. Interrupted update & Atomic Rollback
  it("rolls back atomically when an error occurs during persistence", async () => {
    // Inject database error into IDB transaction
    (store as any)._persistUpdateToIdb = vi.fn().mockRejectedValue(new Error("Simulated disk full / quota error"));

    const bundle = await createSignedBundle({
      bundleVersion: "2026.11.15.12",
      sequence: 2,
      privateKeyPkcs8Hex: ROOT_PRIV_HEX,
      keyId: "shieldone-root-2026",
      payloadData: {
        keywords: [
          { keyword: "rollback_kw", weight: 10, category: "test", severity: "low", language: "en", source: "test" },
        ],
        tlds: [],
        trustedDomains: [],
      },
    });

    await expect(
      store.applyAuthenticatedUpdate(bundle.manifest, bundle.payloadBytes, bundle.payloadData)
    ).rejects.toThrow("Simulated disk full");

    // In-memory lookup tables must NOT have the new keyword
    expect(store.findKeywords("this is rollback_kw").length).toBe(0);
    expect(store.metadata.sequence).toBe(1);
    expect(store.lastUpdateError).toContain("Simulated disk full");
  });

  // 13. Offline startup with an existing database
  it("initializes successfully offline without network access using local store", async () => {
    const offlineStore = new ClientIntelligenceStore(mockIdb as any);
    await offlineStore.init();

    expect(offlineStore.status).toBe("ready");
    expect(offlineStore.counts.keywords).toBeGreaterThan(0);
    expect(offlineStore.counts.tlds).toBeGreaterThan(0);
    expect(offlineStore.counts.trustedDomains).toBeGreaterThan(0);

    // Queries succeed immediately offline
    expect(offlineStore.checkTrustedDomain("en.wikipedia.org")).toBeDefined();
    expect(offlineStore.checkTld(".top")).toBeDefined();
  });

  // 14. Existing database survives every failed update
  it("guarantees existing database survives all failed update attempts", async () => {
    const initialKwCount = store.counts.keywords;
    const initialTldCount = store.counts.tlds;
    const initialDomainCount = store.counts.trustedDomains;

    // Execute multiple deliberate invalid update attempts
    const invalidAttempts = [
      createSignedBundle({
        bundleVersion: "2026.11.15.bad1",
        sequence: 1, // rollback
        privateKeyPkcs8Hex: ROOT_PRIV_HEX,
        keyId: "shieldone-root-2026",
        payloadData: { keywords: [], tlds: [], trustedDomains: [] },
      }),
      createSignedBundle({
        bundleVersion: "2026.11.15.bad2",
        sequence: 2,
        privateKeyPkcs8Hex: REVOKED_PRIV_HEX, // revoked
        keyId: "shieldone-revoked-sample",
        payloadData: { keywords: [], tlds: [], trustedDomains: [] },
      }),
    ];

    for (const promise of invalidAttempts) {
      const b = await promise;
      await expect(
        store.applyAuthenticatedUpdate(b.manifest, b.payloadBytes, b.payloadData)
      ).rejects.toBeDefined();
    }

    // All original counts and records survive intact
    expect(store.counts.keywords).toBe(initialKwCount);
    expect(store.counts.tlds).toBe(initialTldCount);
    expect(store.counts.trustedDomains).toBe(initialDomainCount);
    expect(store.metadata.sequence).toBe(1);
  });

  // 15. Android WebView cryptographic compatibility
  it("confirms Web Crypto Ed25519 and SHA-256 compatibility without native dependencies", async () => {
    const { subtle } = globalThis.crypto;
    expect(subtle).toBeDefined();

    // Verify SubtleCrypto can import and verify Ed25519
    const keyRecord = TRUSTED_PUBLIC_KEYS["shieldone-root-2026"];
    const pubBytes = new Uint8Array(
      keyRecord.publicKeyHex.match(/.{1,2}/g)!.map((byte) => parseInt(byte, 16))
    );

    const importedKey = await subtle.importKey(
      "raw",
      pubBytes,
      { name: "Ed25519" },
      false,
      ["verify"]
    );
    expect(importedKey).toBeDefined();
    expect(importedKey.algorithm.name).toBe("Ed25519");

    // Verify SHA-256 hashing works identically
    const data = new TextEncoder().encode("ShieldOne Android Compatibility Test");
    const digest = await subtle.digest("SHA-256", data);
    expect(digest.byteLength).toBe(32);
  });

  // 16. Update Synchronization Manager & Privacy
  it("synchronizes updates with privacy safeguards, throttling, and network resilience", async () => {
    const { IntelligenceUpdateManager } = await import("../update-manager");
    const updateMgr = new IntelligenceUpdateManager({ store, minIntervalMs: 1000 });

    const bundle = await createSignedBundle({
      bundleVersion: "2026.11.16.01",
      sequence: 2,
      privateKeyPkcs8Hex: ROOT_PRIV_HEX,
      keyId: "shieldone-root-2026",
      payloadData: {
        keywords: [
          { keyword: "crypto gift", weight: 12, category: "greed", severity: "medium", language: "en", source: "update" },
        ],
        tlds: [],
        trustedDomains: [],
      },
    });

    let sentHeaders: any = null;
    const mockFetch = vi.fn().mockImplementation(async (url, init) => {
      sentHeaders = init.headers;
      return new Response(
        JSON.stringify({
          manifest: bundle.manifest,
          payloadData: bundle.payloadData,
        }),
        { status: 200, headers: { "content-type": "application/json" } }
      );
    });

    // 1. Initial successful update
    const res1 = await updateMgr.checkForUpdates({ customFetch: mockFetch as any, force: true });
    expect(res1.updated).toBe(true);
    if (res1.updated) {
      expect(res1.newSequence).toBe(2);
    }
    expect(store.metadata.sequence).toBe(2);

    // Verify privacy: only technical sequence headers were sent
    expect(sentHeaders["x-shieldone-sequence"]).toBe("1");
    expect(sentHeaders["x-shieldone-bundle"]).toBeDefined();

    // 2. Throttled check within interval
    const res2 = await updateMgr.checkForUpdates({ customFetch: mockFetch as any, force: false });
    expect(res2.updated).toBe(false);
    expect(res2.reason).toBe("throttled");

    // 3. Network error resilience
    const failingFetch = vi.fn().mockRejectedValue(new Error("Network connection dropped"));
    const res3 = await updateMgr.checkForUpdates({ customFetch: failingFetch as any, force: true });
    expect(res3.updated).toBe(false);
    expect(res3.reason).toBe("verification_failed");

    // Store is intact at sequence 2 with all data preserved
    expect(store.metadata.sequence).toBe(2);
    expect(store.findKeywords("crypto gift").length).toBe(1);
  });

  // 17. Delta Sequence Gap Rejection & Safe Full Snapshot Fallback Requirement
  it("rejects delta update when baseSequence does not match store sequence (delta gap)", async () => {
    // Current store sequence is 1. We create a delta bundle with baseSequence 5 (gap!).
    const deltaBundle = await createSignedBundle({
      bundleVersion: "2026.11.17.01",
      sequence: 6,
      privateKeyPkcs8Hex: ROOT_PRIV_HEX,
      keyId: "shieldone-root-2026",
      payloadData: {
        bundleType: "delta",
        baseSequence: 5, // Gap: expected 1, received 5
        keywords: [],
        tlds: [],
        trustedDomains: [],
        additions: [
          {
            indicator_id: "ioc_delta_gap_1",
            indicator_type: "url",
            lookup_value: "delta-gap-phish.xyz",
            severity: "critical",
            category: "phishing",
            confidence: 90,
            first_seen: new Date().toISOString(),
            last_seen: new Date().toISOString(),
          },
        ],
      },
    });

    await expect(
      store.applyAuthenticatedUpdate(
        deltaBundle.manifest,
        deltaBundle.payloadBytes,
        deltaBundle.payloadData
      )
    ).rejects.toThrow(/Delta sequence gap detected.*Full bundle required/);

    // Verify database remains untouched at sequence 1
    expect(store.metadata.sequence).toBe(1);
  });
});
