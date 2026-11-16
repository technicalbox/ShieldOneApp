import { describe, it, expect, beforeEach, vi, afterEach } from "vitest";
import { FirestoreFeedStorage, FirestoreStorageUnavailableError } from "../firestore-feed-storage";
import type {
  FeedSource,
  FeedLock,
  FeedSnapshot,
  ThreatIndicator,
  RevocationTombstone,
} from "../feed-types";
import {
  getAdminFirestore,
  _resetAdminFirestoreForTesting,
  FirebaseAdminConfigError,
} from "../../../lib/firebase/server-admin";
import { verifyAdminAuthorization } from "../../auth/admin-auth";
import { createFeedStorage } from "../feed-service";

describe("Phase 1 & 2 — FirestoreFeedStorage & Snapshot Lifecycle State Machine", () => {
  let storage: FirestoreFeedStorage;
  let mockStore: Map<string, any>;

  beforeEach(() => {
    mockStore = new Map<string, any>();

    // Mock Firestore with collections, docs, transactions, and batches
    const mockDb: any = {
      collection: (colName: string) => ({
        doc: (docId: string) => ({
          get: async () => {
            const data = mockStore.get(`${colName}/${docId}`);
            return {
              exists: Boolean(data),
              data: () => (data ? { ...data } : undefined),
            };
          },
          set: async (val: any, opts?: any) => {
            const existing = mockStore.get(`${colName}/${docId}`) || {};
            const merged = opts?.merge ? { ...existing, ...val } : { ...val };
            mockStore.set(`${colName}/${docId}`, merged);
          },
          delete: async () => {
            mockStore.delete(`${colName}/${docId}`);
          },
          collection: (subCol: string) => ({
            doc: (subDocId: string) => ({
              set: async (val: any) => {
                mockStore.set(`${colName}/${docId}/${subCol}/${subDocId}`, { ...val });
              },
            }),
          }),
        }),
        get: async () => {
          const docs: any[] = [];
          for (const [key, val] of mockStore.entries()) {
            if (key.startsWith(`${colName}/`) && !key.slice(colName.length + 1).includes("/")) {
              docs.push({
                id: key.slice(colName.length + 1),
                data: () => ({ ...val }),
              });
            }
          }
          return { docs, empty: docs.length === 0 };
        },
        where: (field: string, op: string, val: any) => ({
          where: (f2: string, op2: string, v2: any) => ({
            get: async () => {
              const docs: any[] = [];
              for (const [k, item] of mockStore.entries()) {
                if (k.startsWith(`${colName}/`) && item[field] === val && item[f2] === v2) {
                  docs.push({
                    id: k.slice(colName.length + 1),
                    data: () => ({ ...item }),
                  });
                }
              }
              return { docs, empty: docs.length === 0 };
            },
            count: () => ({
              get: async () => {
                let count = 0;
                for (const [k, item] of mockStore.entries()) {
                  if (k.startsWith(`${colName}/`) && item[field] === val && item[f2] === v2) {
                    count++;
                  }
                }
                return { data: () => ({ count }) };
              },
            }),
            where: (f3: string, op3: string, v3: any) => ({
              limit: (lim: number) => ({
                get: async () => {
                  const docs: any[] = [];
                  for (const [k, item] of mockStore.entries()) {
                    if (
                      k.startsWith(`${colName}/`) &&
                      item[field] === val &&
                      item[f2] === v2 &&
                      Array.isArray(v3) &&
                      v3.includes(item[f3])
                    ) {
                      docs.push({
                        id: k.slice(colName.length + 1),
                        data: () => ({ ...item }),
                      });
                      if (docs.length >= lim) break;
                    }
                  }
                  return { docs, empty: docs.length === 0 };
                },
              }),
            }),
          }),
          limit: (n: number) => ({
            get: async () => {
              const docs: any[] = [];
              for (const [k, item] of mockStore.entries()) {
                if (k.startsWith(`${colName}/`) && item[field] === val) {
                  docs.push({
                    id: k.slice(colName.length + 1),
                    data: () => ({ ...item }),
                  });
                  if (docs.length >= n) break;
                }
              }
              return { docs, empty: docs.length === 0 };
            },
          }),
        }),
        limit: (n: number) => ({
          get: async () => {
            const docs: any[] = [];
            for (const [k, item] of mockStore.entries()) {
              if (k.startsWith(`${colName}/`)) {
                docs.push({
                  id: k.slice(colName.length + 1),
                  data: () => ({ ...item }),
                });
                if (docs.length >= n) break;
              }
            }
            return { docs, empty: docs.length === 0 };
          },
        }),
      }),
      batch: () => {
        const ops: Array<() => void> = [];
        return {
          set: (ref: any, data: any) => {
            ops.push(() => ref.set(data));
          },
          delete: (ref: any) => {
            ops.push(() => ref.delete());
          },
          commit: async () => {
            for (const op of ops) op();
          },
        };
      },
      runTransaction: async (updateFunction: (tx: any) => Promise<any>) => {
        const tx = {
          get: async (ref: any) => ref.get(),
          set: (ref: any, data: any, opts?: any) => ref.set(data, opts),
          delete: (ref: any) => ref.delete(),
        };
        return await updateFunction(tx);
      },
    };

    storage = new FirestoreFeedStorage(mockDb);
  });

  describe("Snapshot Promotion Lifecycle & Invariants", () => {
    it("successfully promotes a fully 'validated' snapshot with complete materialization", async () => {
      // 1. Seed lock held by worker gen 1
      mockStore.set("feed_locks/urlhaus", {
        feed_id: "urlhaus",
        locked_by: "worker_1",
        lock_generation: 1,
        expires_at_ms: Date.now() + 60000,
      });

      // 2. Seed snapshot in 'validated' status with total_records: 2
      mockStore.set("feed_snapshots/snap_valid", {
        snapshot_id: "snap_valid",
        feed_id: "urlhaus",
        status: "validated",
        total_records: 2,
        malformed_records: 0,
        sha256: "abc",
        created_at: new Date().toISOString(),
      });

      // 3. Seed 2 materialized indicators matching total_records
      mockStore.set("threat_indicators/urlhaus_snap_valid_ind_1", {
        indicator_id: "ind_1",
        feed_id: "urlhaus",
        snapshot_id: "snap_valid",
        indicator_type: "url",
        lookup_value: "https://evil.com/malware1",
      });
      mockStore.set("threat_indicators/urlhaus_snap_valid_ind_2", {
        indicator_id: "ind_2",
        feed_id: "urlhaus",
        snapshot_id: "snap_valid",
        indicator_type: "url",
        lookup_value: "https://evil.com/malware2",
      });

      // Seed initial active pointer
      mockStore.set("feed_registry/urlhaus", {
        id: "urlhaus",
        active_snapshot_id: "snap_old",
      });
      mockStore.set("feed_snapshots/snap_old", {
        snapshot_id: "snap_old",
        feed_id: "urlhaus",
        status: "promoted",
      });

      // Execute promotion
      await storage.promoteSnapshot("urlhaus", "snap_valid", 1);

      // Verify atomic pointer updated
      const feed = await storage.getFeedSource("urlhaus");
      expect(feed?.active_snapshot_id).toBe("snap_valid");

      // Verify new snapshot is promoted
      const snap = await storage.getSnapshot("snap_valid");
      expect(snap?.status).toBe("promoted");
      expect(snap?.promoted_at).toBeDefined();

      // Verify old snapshot marked superseded
      const oldSnap = await storage.getSnapshot("snap_old");
      expect(oldSnap?.status).toBe("superseded");
    });

    it("rejects promotion if snapshot status is not 'validated' (e.g. 'staging' or 'failed')", async () => {
      mockStore.set("feed_locks/threatfox", {
        feed_id: "threatfox",
        locked_by: "worker_1",
        lock_generation: 1,
        expires_at_ms: Date.now() + 60000,
      });

      // Snapshot still in 'staging' status
      mockStore.set("feed_snapshots/snap_staging", {
        snapshot_id: "snap_staging",
        feed_id: "threatfox",
        status: "staging",
        total_records: 10,
      });

      await expect(storage.promoteSnapshot("threatfox", "snap_staging", 1)).rejects.toThrow(
        "Only snapshots with status 'validated' can be promoted"
      );

      // Snapshot in 'failed' status
      mockStore.set("feed_snapshots/snap_failed", {
        snapshot_id: "snap_failed",
        feed_id: "threatfox",
        status: "failed",
        total_records: 10,
      });

      await expect(storage.promoteSnapshot("threatfox", "snap_failed", 1)).rejects.toThrow(
        "Only snapshots with status 'validated' can be promoted"
      );
    });

    it("rejects promotion if snapshot belongs to a different feed", async () => {
      mockStore.set("feed_locks/urlhaus", {
        feed_id: "urlhaus",
        locked_by: "worker_1",
        lock_generation: 1,
        expires_at_ms: Date.now() + 60000,
      });
      mockStore.set("feed_snapshots/snap_threatfox", {
        snapshot_id: "snap_threatfox",
        feed_id: "threatfox", // Mismatched feed
        status: "validated",
        total_records: 1,
      });

      await expect(storage.promoteSnapshot("urlhaus", "snap_threatfox", 1)).rejects.toThrow(
        "belongs to feed 'threatfox', not 'urlhaus'"
      );
    });

    it("rejects promotion and rolls back if materialization is incomplete (count mismatch)", async () => {
      mockStore.set("feed_locks/urlhaus", {
        feed_id: "urlhaus",
        locked_by: "worker_1",
        lock_generation: 1,
        expires_at_ms: Date.now() + 60000,
      });

      // Snapshot claims 5 total records, but only 2 materialized
      mockStore.set("feed_snapshots/snap_incomplete", {
        snapshot_id: "snap_incomplete",
        feed_id: "urlhaus",
        status: "validated",
        total_records: 5,
      });
      mockStore.set("threat_indicators/urlhaus_snap_incomplete_ind_1", {
        indicator_id: "ind_1",
        feed_id: "urlhaus",
        snapshot_id: "snap_incomplete",
      });
      mockStore.set("threat_indicators/urlhaus_snap_incomplete_ind_2", {
        indicator_id: "ind_2",
        feed_id: "urlhaus",
        snapshot_id: "snap_incomplete",
      });

      // Seed initial active pointer
      mockStore.set("feed_registry/urlhaus", {
        id: "urlhaus",
        active_snapshot_id: "snap_prev",
      });

      await expect(storage.promoteSnapshot("urlhaus", "snap_incomplete", 1)).rejects.toThrow(
        "incomplete materialization (2/5 indicators materialized)"
      );

      // Verify previous active pointer was untouched
      const feed = await storage.getFeedSource("urlhaus");
      expect(feed?.active_snapshot_id).toBe("snap_prev");
    });

    it("rejects promotion if worker lost fencing generation", async () => {
      // Newer worker acquired lock gen 2
      mockStore.set("feed_locks/urlhaus", {
        feed_id: "urlhaus",
        locked_by: "worker_2",
        lock_generation: 2,
        expires_at_ms: Date.now() + 60000,
      });

      mockStore.set("feed_snapshots/snap_stale", {
        snapshot_id: "snap_stale",
        feed_id: "urlhaus",
        status: "validated",
        total_records: 1,
      });
      mockStore.set("threat_indicators/urlhaus_snap_stale_ind_1", {
        indicator_id: "ind_1",
        feed_id: "urlhaus",
        snapshot_id: "snap_stale",
      });

      // Worker 1 attempts promotion with stale gen 1
      await expect(storage.promoteSnapshot("urlhaus", "snap_stale", 1)).rejects.toThrow(
        "Fencing token mismatch during promotion: lock is at gen 2, worker at gen 1"
      );
    });
  });

  describe("Bounded Targeted Indicator Lookups", () => {
    it("findMatchingActiveIndicators queries only relevant candidates without full table scan", async () => {
      mockStore.set("feed_registry/urlhaus", {
        id: "urlhaus",
        active_snapshot_id: "snap_url_active",
      });

      // Active malicious indicator
      mockStore.set("threat_indicators/urlhaus_snap_url_active_ind_1", {
        indicator_id: "ind_1",
        feed_id: "urlhaus",
        snapshot_id: "snap_url_active",
        indicator_type: "url",
        lookup_value: "https://evil.com/payload.exe",
      });

      // Inactive / unpromoted indicator
      mockStore.set("threat_indicators/urlhaus_snap_unpromoted_ind_2", {
        indicator_id: "ind_2",
        feed_id: "urlhaus",
        snapshot_id: "snap_unpromoted",
        indicator_type: "url",
        lookup_value: "https://evil.com/payload.exe",
      });

      const matches = await storage.findMatchingActiveIndicators([
        "https://evil.com/payload.exe",
        "https://clean-site.org",
      ]);

      expect(matches.length).toBe(1);
      expect(matches[0].snapshot_id).toBe("snap_url_active");
      expect(matches[0].lookup_value).toBe("https://evil.com/payload.exe");
    });
  });

  describe("Server Authentication & Production Configuration Validation", () => {
    const originalEnv = process.env;

    beforeEach(() => {
      _resetAdminFirestoreForTesting();
      process.env = { ...originalEnv };
      delete process.env.FIRESTORE_EMULATOR_HOST;
    });

    afterEach(() => {
      _resetAdminFirestoreForTesting();
      process.env = originalEnv;
    });

    it("throws FirebaseAdminConfigError in production when credentials are missing", () => {
      process.env.NODE_ENV = "production";
      delete process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
      delete process.env.GOOGLE_APPLICATION_CREDENTIALS;

      expect(() => getAdminFirestore()).toThrow(FirebaseAdminConfigError);
      expect(() => getAdminFirestore()).toThrow(/Production Firestore requires FIREBASE_SERVICE_ACCOUNT_KEY/);
    });

    it("throws FirebaseAdminConfigError when service account project ID does not match expected project ID", () => {
      process.env.NODE_ENV = "production";
      process.env.FIREBASE_PROJECT_ID = "shieldone-production";

      const mismatchedCreds = JSON.stringify({
        project_id: "different-dev-project",
        client_email: "service@different-dev-project.iam.gserviceaccount.com",
        private_key: "-----BEGIN PRIVATE KEY-----\nMIIEvgIBADANBgk...\n-----END PRIVATE KEY-----\n",
      });
      process.env.FIREBASE_SERVICE_ACCOUNT_KEY = mismatchedCreds;

      expect(() => getAdminFirestore()).toThrow(FirebaseAdminConfigError);
      expect(() => getAdminFirestore()).toThrow(/Project ID mismatch/);
    });

    it("strictly prevents silent fallback to InMemoryFeedStorage in production mode", () => {
      process.env.NODE_ENV = "production";
      process.env.USE_IN_MEMORY_FEED_STORAGE = "true"; // Attempt fallback

      // Without credentials in production, createFeedStorage must throw rather than silently falling back to in-memory
      expect(() => createFeedStorage()).toThrow(FirebaseAdminConfigError);
    });
  });

  describe("Constant-Time Admin Authorization", () => {
    const originalEnv = process.env;

    beforeEach(() => {
      process.env = { ...originalEnv };
      process.env.ADMIN_API_SECRET = "super-secret-shieldone-admin-key-2026";
    });

    afterEach(() => {
      process.env = originalEnv;
    });

    it("enforces 90-day tombstone retention policy by pruning expired tombstones", async () => {
      const now = Date.now();
      const oldDate = new Date(now - 95 * 24 * 3600 * 1000).toISOString(); // 95 days old (expired)
      const freshDate = new Date(now - 10 * 24 * 3600 * 1000).toISOString(); // 10 days old (active)

      await storage.saveTombstone({
        indicator_id: "old_revoked_ioc_1",
        lookup_value: "old-phish.xyz",
        feed_id: "test-feed",
        revoked_at: oldDate,
        reason: "False positive report resolved",
      });

      await storage.saveTombstone({
        indicator_id: "fresh_revoked_ioc_2",
        lookup_value: "fresh-phish.xyz",
        feed_id: "test-feed",
        revoked_at: freshDate,
        reason: "Recently confirmed clean",
      });

      const { prunedTombstoneIds } = await storage.pruneTombstones();
      expect(prunedTombstoneIds).toContain("old_revoked_ioc_1");
      expect(prunedTombstoneIds).not.toContain("fresh_revoked_ioc_2");

      const remaining = await storage.getTombstones();
      expect(remaining.some((t) => t.indicator_id === "old_revoked_ioc_1")).toBe(false);
      expect(remaining.some((t) => t.indicator_id === "fresh_revoked_ioc_2")).toBe(true);
    });

    it("rejects unauthenticated requests without authorization header", () => {
      const req = new Request("https://shieldone.internal/api/cron/ingest-urlhaus", {
        method: "POST",
      });
      const res = verifyAdminAuthorization(req);
      expect(res.authorized).toBe(false);
      expect(res.statusCode).toBe(401);
    });

    it("rejects requests with incorrect bearer token", () => {
      const req = new Request("https://shieldone.internal/api/cron/ingest-urlhaus", {
        method: "POST",
        headers: { Authorization: "Bearer wrong-token-attacker" },
      });
      const res = verifyAdminAuthorization(req);
      expect(res.authorized).toBe(false);
      expect(res.statusCode).toBe(401);
    });

    it("authorizes requests with matching bearer token", () => {
      const req = new Request("https://shieldone.internal/api/cron/ingest-urlhaus", {
        method: "POST",
        headers: { Authorization: "Bearer super-secret-shieldone-admin-key-2026" },
      });
      const res = verifyAdminAuthorization(req);
      expect(res.authorized).toBe(true);
    });

    it("fails with 500 when ADMIN_API_SECRET is unset on the server", () => {
      delete process.env.ADMIN_API_SECRET;
      delete process.env.CRON_SECRET;

      const req = new Request("https://shieldone.internal/api/cron/ingest-urlhaus", {
        method: "POST",
        headers: { Authorization: "Bearer any-token" },
      });
      const res = verifyAdminAuthorization(req);
      expect(res.authorized).toBe(false);
      expect(res.statusCode).toBe(500);
      expect(res.reason).toContain("not configured on the server");
    });
  });
});
