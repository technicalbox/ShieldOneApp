import { describe, it, expect, beforeEach } from "vitest";
import { ClientIntelligenceStore } from "../client-store";
import {
  runDeterministicIndicators,
  runDeterministicDecision,
} from "../../detector/engine";
import type { AuthenticatedIntelligenceManifest } from "../../detector/manifest";
import type { ClientThreatIndicator } from "../../detector/types";

// Compliant in-memory mock IDB for migration testing
function createCompliantMockIdb(initialStores: string[] = ["metadata", "keywords", "tlds", "trusted_domains"]) {
  const tables = new Map<string, Map<any, any>>();
  for (const name of initialStores) {
    tables.set(name, new Map());
  }

  const db = {
    objectStoreNames: {
      contains: (name: string) => tables.has(name),
    },
    createObjectStore: (name: string, options?: any) => {
      const map = new Map();
      tables.set(name, map);
      return {
        createIndex: () => {},
      };
    },
    transaction: (storeNames: string | string[], mode: string) => {
      const names = Array.isArray(storeNames) ? storeNames : [storeNames];
      const tx: any = {
        oncomplete: null,
        onerror: null,
        objectStore: (name: string) => {
          const map = tables.get(name) || new Map();
          return {
            get: (key: any) => {
              const req: any = { result: map.get(key) };
              setTimeout(() => req.onsuccess?.({ target: req }), 0);
              return req;
            },
            getAll: () => {
              const req: any = { result: Array.from(map.values()) };
              setTimeout(() => req.onsuccess?.({ target: req }), 0);
              return req;
            },
            put: (val: any) => {
              const key = val.key || val.keyword || val.tld || val.domain || val.lookup_value;
              map.set(key, val);
              const req: any = { result: key };
              setTimeout(() => req.onsuccess?.({ target: req }), 0);
              return req;
            },
            delete: (key: any) => {
              map.delete(key);
              const req: any = {};
              setTimeout(() => req.onsuccess?.({ target: req }), 0);
              return req;
            },
            clear: () => {
              map.clear();
              const req: any = {};
              setTimeout(() => req.onsuccess?.({ target: req }), 0);
              return req;
            },
          };
        },
      };
      setTimeout(() => tx.oncomplete?.(), 5);
      return tx;
    },
  };

  return {
    open: (name: string, version: number) => {
      const openReq: any = {
        onsuccess: null,
        onerror: null,
        onupgradeneeded: null,
        result: db,
      };
      setTimeout(() => {
        if (openReq.onupgradeneeded) openReq.onupgradeneeded({ target: openReq });
        if (openReq.onsuccess) openReq.onsuccess({ target: openReq });
      }, 0);
      return openReq;
    },
    _tables: tables,
  };
}

describe("Stage 2.6.6 — IndexedDB Schema Migration & Offline Scan Engine", () => {
  let mockFactory: ReturnType<typeof createCompliantMockIdb>;
  let store: ClientIntelligenceStore;

  beforeEach(async () => {
    // Start with v1 stores to test migration
    mockFactory = createCompliantMockIdb(["metadata", "keywords", "tlds", "trusted_domains"]);
    store = new ClientIntelligenceStore(mockFactory as any);
    await store.init();
  });

  describe("IndexedDB v1 -> v2 Migration", () => {
    it("safely adds threat_indicators store while preserving existing v1 stores", async () => {
      // Confirm threat_indicators store was created
      expect(mockFactory._tables.has("threat_indicators")).toBe(true);

      // Confirm v1 stores are preserved and seeded
      expect(mockFactory._tables.has("keywords")).toBe(true);
      expect(mockFactory._tables.has("tlds")).toBe(true);
      expect(mockFactory._tables.has("trusted_domains")).toBe(true);
      expect(mockFactory._tables.has("metadata")).toBe(true);

      expect(store.counts.keywords).toBeGreaterThan(0);
      expect(store.counts.tlds).toBeGreaterThan(0);
      expect(store.counts.trustedDomains).toBeGreaterThan(0);
    });
  });

  describe("Threat Indicators Persistence & Lookups", () => {
    const sampleIndicators: ClientThreatIndicator[] = [
      {
        indicator_id: "id-mal-1",
        indicator_type: "url",
        lookup_value: "https://urlhaus-c2.net/payload.exe",
        raw_value: "https://urlhaus-c2.net/payload.exe",
        category: "malware",
        severity: "critical",
        confidence_score: 95,
        primary_family: "abusech",
        expires_at: new Date(Date.now() + 14 * 24 * 3600 * 1000).toISOString(),
      },
      {
        indicator_id: "id-dom-1",
        indicator_type: "domain",
        lookup_value: "threatfox-bad.org",
        category: "c2",
        severity: "high",
        confidence_score: 90,
        primary_family: "abusech",
        expires_at: new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString(),
      },
      {
        indicator_id: "id-ip-1",
        indicator_type: "ip",
        lookup_value: "198.51.100.44",
        category: "malware",
        severity: "medium",
        confidence_score: 75,
        primary_family: "abusech",
        expires_at: new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString(),
      },
    ];

    it("installs full snapshot of threat indicators without wiping keywords or tlds", async () => {
      const initialKwCount = store.counts.keywords;

      const manifest: AuthenticatedIntelligenceManifest = {
        manifest_version: 1,
        bundle_version: "2026.11.14.02",
        sequence: 2,
        compiled_at: new Date().toISOString(),
        expires_at: new Date(Date.now() + 14 * 24 * 3600 * 1000).toISOString(),
        payload: {
          sha256: "0".repeat(64),
          size_bytes: 500,
          signature: "SIG_MOCK",
          algorithm: "Ed25519",
        },
        public_key_id: "shieldone-root-2026",
        counts: {
          keywords: initialKwCount,
          tlds: store.counts.tlds,
          trusted_domains: store.counts.trustedDomains,
          threat_indicators: sampleIndicators.length,
        },
      };

      await store.update(manifest, {
        threatIndicators: sampleIndicators,
      });

      // Verify threat indicators were populated in memory
      expect(store.counts.threatIndicators).toBe(3);
      // Verify keywords were NOT wiped
      expect(store.counts.keywords).toBe(initialKwCount);

      // Verify lookups
      const urlHit = store.checkThreatIndicator("https://urlhaus-c2.net/payload.exe");
      expect(urlHit).not.toBeNull();
      expect(urlHit?.category).toBe("malware");

      const domHit = store.checkThreatIndicator("threatfox-bad.org");
      expect(domHit).not.toBeNull();
      expect(domHit?.category).toBe("c2");

      const ipHit = store.checkThreatIndicator("198.51.100.44");
      expect(ipHit).not.toBeNull();

      const miss = store.checkThreatIndicator("https://google.com");
      expect(miss).toBeNull();
    });

    it("applies incremental delta updates with additions and tombstones", async () => {
      // First seed with sample indicators
      const manifest1: AuthenticatedIntelligenceManifest = {
        manifest_version: 1,
        bundle_version: "2026.11.14.01",
        sequence: 2,
        compiled_at: new Date().toISOString(),
        expires_at: new Date(Date.now() + 14 * 24 * 3600 * 1000).toISOString(),
        payload: { sha256: "0".repeat(64), size_bytes: 100, signature: "SIG_MOCK", algorithm: "Ed25519" },
        public_key_id: "shieldone-root-2026",
        counts: { keywords: store.counts.keywords, tlds: store.counts.tlds, trusted_domains: store.counts.trustedDomains, threat_indicators: 3 },
      };
      await store.update(manifest1, { threatIndicators: sampleIndicators });
      expect(store.counts.threatIndicators).toBe(3);

      // Delta: add new IOC, remove threatfox-bad.org via tombstone
      const manifest2: AuthenticatedIntelligenceManifest = {
        manifest_version: 1,
        bundle_version: "2026.11.14.02",
        sequence: 3,
        compiled_at: new Date().toISOString(),
        expires_at: new Date(Date.now() + 14 * 24 * 3600 * 1000).toISOString(),
        payload: { sha256: "0".repeat(64), size_bytes: 100, signature: "SIG_MOCK", algorithm: "Ed25519" },
        public_key_id: "shieldone-root-2026",
        counts: { keywords: store.counts.keywords, tlds: store.counts.tlds, trusted_domains: store.counts.trustedDomains, threat_indicators: 3 },
      };

      await store.update(manifest2, {
        additions: [
          {
            indicator_id: "id-new-1",
            indicator_type: "domain",
            lookup_value: "fresh-c2.org",
            category: "c2",
            severity: "high",
            confidence_score: 90,
            expires_at: new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString(),
          },
        ],
        tombstones: [{ indicator_id: "id-dom-1", lookup_value: "threatfox-bad.org" }],
      });

      // threatfox-bad.org should now be gone
      expect(store.checkThreatIndicator("threatfox-bad.org")).toBeNull();
      // fresh-c2.org should be found
      expect(store.checkThreatIndicator("fresh-c2.org")).not.toBeNull();
    });
  });

  describe("Offline Threat Intelligence Detection Engine Integration", () => {
    it("convicts URLhaus malware URL offline with zero external network access", async () => {
      const manifest: AuthenticatedIntelligenceManifest = {
        manifest_version: 1,
        bundle_version: "2026.11.14.01",
        sequence: 2,
        compiled_at: new Date().toISOString(),
        expires_at: new Date(Date.now() + 14 * 24 * 3600 * 1000).toISOString(),
        payload: { sha256: "0".repeat(64), size_bytes: 100, signature: "SIG_MOCK", algorithm: "Ed25519" },
        public_key_id: "shieldone-root-2026",
        counts: { keywords: store.counts.keywords, tlds: store.counts.tlds, trusted_domains: store.counts.trustedDomains, threat_indicators: 1 },
      };

      await store.update(manifest, {
        threatIndicators: [
          {
            indicator_id: "id-loader",
            indicator_type: "url",
            lookup_value: "https://compromised-site.com/loader.exe",
            category: "malware",
            severity: "critical",
            confidence_score: 95,
            primary_family: "abusech",
            expires_at: new Date(Date.now() + 14 * 24 * 3600 * 1000).toISOString(),
          },
        ],
      });

      const input = {
        text: "Please click here to update your software",
        url: "https://compromised-site.com/loader.exe",
      };

      // Run deterministic indicators using store as lookup
      const indicators = runDeterministicIndicators(input, store);
      expect(indicators.indicators.some((i) => i.id === "threat-feed-malware")).toBe(true);

      // Run decision
      const decision = runDeterministicDecision(indicators, {}, {}, { url: input.url, text: input.text }, store);

      expect(decision.shouldContinue).toBe(false);
      expect(decision.verdict).toBe("malware");
      expect(decision.confidence).toBeGreaterThanOrEqual(90);
      expect(decision.summary).toMatch(/verified malware indicator in the ShieldOne offline threat intelligence database/);
    });
  });
});

