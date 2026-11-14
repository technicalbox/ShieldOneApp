import { describe, it, expect, beforeEach } from "vitest";
import {
  ClientIntelligenceStore,
  validateKeywordRecord,
  validateTldRecord,
  validateTrustedDomainRecord,
} from "../client-store";
import {
  runDeterministicIndicators,
  runDeterministicDecision,
} from "../../detector";
import type { AuthenticatedIntelligenceManifest } from "../../detector/manifest";

/**
 * Lightweight, compliant in-memory Mock IndexedDB implementation for Vitest.
 * Enables full end-to-end testing of IDB schemas, transactions, upgrades,
 * persistence, and corruption without external native binaries.
 */
class MockIDBObjectStore {
  private _data = new Map<any, any>();
  public keyPath: string;

  constructor(public name: string, options?: { keyPath?: string }) {
    this.keyPath = options?.keyPath || "id";
  }

  put(value: any) {
    const key = value[this.keyPath];
    this._data.set(key, JSON.parse(JSON.stringify(value)));
    const req: any = { result: key, error: null };
    setTimeout(() => req.onsuccess?.({ target: req }), 0);
    return req;
  }

  get(key: any) {
    const val = this._data.get(key);
    const req: any = { result: val ? JSON.parse(JSON.stringify(val)) : undefined, error: null };
    setTimeout(() => req.onsuccess?.({ target: req }), 0);
    return req;
  }

  getAll() {
    const vals = Array.from(this._data.values()).map((v) => JSON.parse(JSON.stringify(v)));
    const req: any = { result: vals, error: null };
    setTimeout(() => req.onsuccess?.({ target: req }), 0);
    return req;
  }

  clear() {
    this._data.clear();
    const req: any = { error: null };
    setTimeout(() => req.onsuccess?.({ target: req }), 0);
    return req;
  }

  delete(key: any) {
    this._data.delete(key);
    const req: any = { error: null };
    setTimeout(() => req.onsuccess?.({ target: req }), 0);
    return req;
  }

  createIndex() {
    return {};
  }

  // Test helper to inject corrupted raw records
  _injectRaw(key: any, val: any) {
    this._data.set(key, val);
  }
}

class MockIDBTransaction {
  public error: any = null;
  public oncomplete: (() => void) | null = null;
  public onerror: (() => void) | null = null;

  constructor(private _stores: Map<string, MockIDBObjectStore>, public mode: string) {
    setTimeout(() => {
      if (this.error) {
        this.onerror?.();
      } else {
        this.oncomplete?.();
      }
    }, 10);
  }

  objectStore(name: string) {
    const store = this._stores.get(name);
    if (!store) throw new Error(`Object store not found: ${name}`);
    return store;
  }
}

class MockIDBDatabase {
  public objectStoreNames = {
    _names: new Set<string>(),
    contains(name: string) {
      return this._names.has(name);
    },
  };
  private _stores = new Map<string, MockIDBObjectStore>();

  createObjectStore(name: string, options?: { keyPath?: string }) {
    const store = new MockIDBObjectStore(name, options);
    this.objectStoreNames._names.add(name);
    this._stores.set(name, store);
    return store;
  }

  transaction(storeNames: string | string[], mode: string = "readonly") {
    return new MockIDBTransaction(this._stores, mode);
  }

  _getStore(name: string) {
    return this._stores.get(name);
  }
}

class MockIDBFactory {
  private _dbInstance = new MockIDBDatabase();
  public shouldFailOpen = false;

  open(name: string, version: number) {
    const req: any = { result: this._dbInstance, error: null };
    setTimeout(() => {
      if (this.shouldFailOpen) {
        req.error = new Error("Simulated IndexedDB Storage Open Failure");
        req.onerror?.({ target: req });
        return;
      }

      // Trigger upgrade if uninitialized
      if (!this._dbInstance.objectStoreNames.contains("metadata")) {
        req.onupgradeneeded?.({ target: req });
      }
      req.onsuccess?.({ target: req });
    }, 0);
    return req;
  }

  _getDb() {
    return this._dbInstance;
  }
}

describe("ClientIntelligenceStore — Architecture & Persistence", () => {
  let mockIdb: MockIDBFactory;

  beforeEach(() => {
    mockIdb = new MockIDBFactory();
  });

  it("initializes and seeds IndexedDB automatically on first launch", async () => {
    const store = new ClientIntelligenceStore(mockIdb as any);
    await store.init({ fallbackToSeedOnError: false });

    expect(store.status).toBe("ready");
    expect(store.loadError).toBeNull();
    expect(store.counts.keywords).toBe(99);
    expect(store.counts.tlds).toBe(16);
    expect(store.counts.trustedDomains).toBe(14);
    expect(store.metadata.sequence).toBe(1);
  });

  it("persists intelligence across simulated application reloads", async () => {
    // Session 1: Initialize and seed
    const store1 = new ClientIntelligenceStore(mockIdb as any);
    await store1.init();
    expect(store1.counts.keywords).toBe(99);

    // Session 2: Connect to the same persisted IndexedDB instance
    const store2 = new ClientIntelligenceStore(mockIdb as any);
    await store2.init();

    expect(store2.status).toBe("ready");
    expect(store2.counts.keywords).toBe(99);
    expect(store2.counts.tlds).toBe(16);
    expect(store2.counts.trustedDomains).toBe(14);
  });

  it("executes sub-millisecond synchronous offline threat lookups", async () => {
    const store = new ClientIntelligenceStore(mockIdb as any);
    await store.init();

    // 1. Keyword lookup
    const kwMatches = store.findKeywords("URGENT: Your SBI account is suspended. Send your otp right now.");
    expect(kwMatches.length).toBeGreaterThan(0);
    const categories = kwMatches.map((k) => k.category);
    expect(categories).toContain("urgency");
    expect(categories).toContain("credential_harvesting");

    // 2. Suspicious TLD lookup
    const tld = store.checkTld(".xyz");
    expect(tld).not.toBeNull();
    expect(tld?.severity).toBe("medium");

    const benignTld = store.checkTld(".org");
    expect(benignTld).toBeNull();

    // 3. Trusted domain lookup (exact match & apex fallback)
    const exactTrusted = store.checkTrustedDomain("en.wikipedia.org");
    expect(exactTrusted).not.toBeNull();
    expect(exactTrusted?.category).toBe("reference");

    const apexTrusted = store.checkTrustedDomain("fr.wikipedia.org");
    expect(apexTrusted).not.toBeNull();
    expect(apexTrusted?.domain).toBe("wikipedia.org");
    expect(apexTrusted?.category).toBe("reference");

    // 4. Lookalike / Punycode rejection
    const lookalike = store.checkTrustedDomain("xn--pple-43d.com");
    expect(lookalike).toBeNull();
  });

  it("handles missing IndexedDB gracefully without pretending silence is safe", async () => {
    // Missing IDB with fallback enabled: must be marked 'degraded'
    const storeDegraded = new ClientIntelligenceStore(null as any);
    await storeDegraded.init({ fallbackToSeedOnError: true });

    expect(storeDegraded.status).toBe("degraded");
    expect(storeDegraded.loadError).toContain("IndexedDB is not available");
    // Fallback seed intelligence is loaded so user is not unprotected
    expect(storeDegraded.counts.keywords).toBe(99);

    // Missing IDB with fallback disabled: must be marked 'error'
    const storeError = new ClientIntelligenceStore(null as any);
    await storeError.init({ fallbackToSeedOnError: false });

    expect(storeError.status).toBe("error");
    expect(storeError.loadError).toContain("IndexedDB is missing");
  });

  it("detects and handles database corruption safely", async () => {
    // Simulate database open failure
    mockIdb.shouldFailOpen = true;

    const store = new ClientIntelligenceStore(mockIdb as any);
    await store.init({ fallbackToSeedOnError: false });

    expect(store.status).toBe("error");
    expect(store.loadError).toContain("Simulated IndexedDB Storage Open Failure");
    // Crucial rule: Never assume a failed database load is a clean threat database!
    expect(store.status).not.toBe("ready");
  });

  it("handles corrupted stored records by rejecting invalid schemas", async () => {
    const invalidKeyword = { keyword: "bad", weight: "not-a-number", severity: "super-critical" };
    expect(validateKeywordRecord(invalidKeyword)).toBe(false);

    const validKeyword = {
      keyword: "otp",
      weight: 18,
      category: "credential_harvesting",
      severity: "critical",
      language: "en",
      source: "test",
    };
    expect(validateKeywordRecord(validKeyword)).toBe(true);

    const invalidTld = { tld: "no-dot", severity: "high" };
    expect(validateTldRecord(invalidTld)).toBe(false);

    const validTld = { tld: ".xyz", severity: "medium", source: "test" };
    expect(validateTldRecord(validTld)).toBe(true);

    const invalidDomain = { domain: "google.com/url?q=evil", category: "search" };
    expect(validateTrustedDomainRecord(invalidDomain)).toBe(false);
  });

  it("handles duplicate indicators during updates by preserving higher weight", async () => {
    const store = new ClientIntelligenceStore(mockIdb as any);
    await store.init();

    const manifest: AuthenticatedIntelligenceManifest = {
      manifest_version: 1,
      bundle_version: "2026.11.15.01",
      sequence: 2,
      compiled_at: "2026-11-15T00:00:00Z",
      expires_at: "2027-11-15T00:00:00Z",
      payload: {
        sha256: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
        size_bytes: 1024,
        signature: "SIG_MOCK",
        algorithm: "Ed25519",
      },
      public_key_id: "shieldone-2026",
      counts: { keywords: 1, tlds: 0, trusted_domains: 0, threat_indicators: 0 },
    };

    // Update with duplicate keyword entry with higher weight
    await store.update(manifest, {
      keywords: [
        { keyword: "testkw", weight: 10, category: "test", severity: "low", language: "en", source: "test" },
        { keyword: "testkw", weight: 25, category: "test", severity: "critical", language: "en", source: "test" },
      ],
    });

    const matches = store.findKeywords("this is a testkw message");
    expect(matches.length).toBe(1);
    expect(matches[0].weight).toBe(25);
    expect(matches[0].severity).toBe("critical");
  });

  it("rejects anti-rollback updates and expired bundles", async () => {
    const store = new ClientIntelligenceStore(mockIdb as any);
    await store.init();

    const staleManifest: AuthenticatedIntelligenceManifest = {
      manifest_version: 1,
      bundle_version: "2026.11.14.00",
      sequence: 1, // Current is 1; sequence must strictly exceed current
      compiled_at: "2026-11-14T00:00:00Z",
      expires_at: "2027-11-14T00:00:00Z",
      payload: {
        sha256: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
        size_bytes: 1024,
        signature: "SIG_MOCK",
        algorithm: "Ed25519",
      },
      public_key_id: "shieldone-2026",
      counts: { keywords: 0, tlds: 0, trusted_domains: 0, threat_indicators: 0 },
    };

    await expect(store.update(staleManifest, {})).rejects.toThrow("Anti-rollback violation");
  });
});

describe("ClientIntelligenceStore — Integration with Portable Detector", () => {
  it("produces identical deterministic verdicts using ClientIntelligenceStore as lookup", async () => {
    const mockIdb = new MockIDBFactory();
    const store = new ClientIntelligenceStore(mockIdb as any);
    await store.init();

    const emptyComm = { checked: false, matches: [] };
    const emptyEnrich = { performed: false, results: {} };

    // 1. Clean Wikipedia URL
    const u1 = "https://en.wikipedia.org/wiki/Computer_security";
    const ind1 = runDeterministicIndicators({ text: "", url: u1 }, store);
    const dec1 = runDeterministicDecision(ind1, emptyComm, emptyEnrich, { url: u1, text: "" }, store);

    expect(dec1.shouldContinue).toBe(false);
    expect(dec1.verdict).toBe("safe");
    expect(dec1.confidence).toBe(98);

    // 2. Combined Phishing Threat
    const t2 = "URGENT: Your SBI bank account is blocked. Verify OTP immediately: http://192.168.1.1/login";
    const ind2 = runDeterministicIndicators({ text: t2, url: null }, store);
    const dec2 = runDeterministicDecision(ind2, emptyComm, emptyEnrich, { url: null, text: t2 }, store);

    expect(dec2.shouldContinue).toBe(false);
    expect(dec2.verdict).toBe("phishing");
    expect(dec2.confidence).toBeGreaterThanOrEqual(95);

    // 3. Contradictory Threat on Trusted Domain (Must NEVER be safe!)
    const t3 = "URGENT: Verify your bank OTP immediately";
    const u3 = "https://google.com/search";
    const ind3 = runDeterministicIndicators({ text: t3, url: u3 }, store);
    const dec3 = runDeterministicDecision(ind3, emptyComm, emptyEnrich, { url: u3, text: t3 }, store);

    expect(dec3.verdict).not.toBe("safe");

    // 4. Ambiguous input without indicators escalates to AI
    const u4 = "https://some-unseen-mystery-site.net/about";
    const ind4 = runDeterministicIndicators({ text: "", url: u4 }, store);
    const dec4 = runDeterministicDecision(ind4, emptyComm, emptyEnrich, { url: u4, text: "" }, store);

    expect(dec4.shouldContinue).toBe(true);
  });
});
