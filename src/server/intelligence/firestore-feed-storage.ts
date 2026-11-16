import type { Firestore, QueryDocumentSnapshot } from "firebase-admin/firestore";
import type {
  FeedSource,
  FeedLock,
  FeedCheckpoint,
  FeedSnapshot,
  StagedRecord,
  ThreatIndicator,
  IndicatorObservation,
  RevocationTombstone,
  BundleHistoryRecord,
} from "./feed-types";
import { canPruneSnapshot } from "./feed-schema";
import type { IFeedStorage } from "./feed-storage";
import { getAdminFirestore } from "../../lib/firebase/server-admin";

export class FirestoreStorageUnavailableError extends Error {
  public readonly code = "STORAGE_UNAVAILABLE";
  constructor(message: string, public readonly cause?: unknown) {
    super(message);
    this.name = "FirestoreStorageUnavailableError";
  }
}

/**
 * Production-Grade Persistent Firestore Storage Adapter for Threat Intelligence.
 *
 * Implements IFeedStorage using Firebase Admin SDK Firestore with:
 * 1. Authenticated server-only identity (Service Account or ADC) bypassing client rules safely.
 * 2. Single authoritative active snapshot pointer in `feed_registry/{feedId}.active_snapshot_id`.
 * 3. Distributed locking with fencing generations in `feed_locks/{feedId}`.
 * 4. Atomic snapshot promotion state machine:
 *    staging -> validating -> validated -> promoted (rejects invalid transitions).
 * 5. Materialization completeness verification: record count must match before promotion.
 * 6. Bounded targeted queries: avoids scanning complete collections in serverless runtimes.
 * 7. Fail-closed error handling: never treats unavailable storage as an empty clean database.
 */
export class FirestoreFeedStorage implements IFeedStorage {
  private db: Firestore;

  constructor(customDb?: Firestore) {
    if (customDb) {
      this.db = customDb;
    } else {
      this.db = getAdminFirestore();
    }
  }

  // ---------------- Feed Registry ----------------

  async getFeedSource(feedId: string): Promise<FeedSource | null> {
    try {
      const snap = await this.db.collection("feed_registry").doc(feedId).get();
      if (!snap.exists) return null;
      return snap.data() as FeedSource;
    } catch (err) {
      throw new FirestoreStorageUnavailableError(`Failed to get feed source '${feedId}'`, err);
    }
  }

  async saveFeedSource(source: FeedSource): Promise<void> {
    try {
      await this.db.collection("feed_registry").doc(source.id).set(source, { merge: true });
    } catch (err) {
      throw new FirestoreStorageUnavailableError(`Failed to save feed source '${source.id}'`, err);
    }
  }

  // ---------------- Distributed Locks & Fencing ----------------

  async getLock(feedId: string): Promise<FeedLock | null> {
    try {
      const snap = await this.db.collection("feed_locks").doc(feedId).get();
      if (!snap.exists) return null;
      return snap.data() as FeedLock;
    } catch (err) {
      throw new FirestoreStorageUnavailableError(`Failed to get lock for '${feedId}'`, err);
    }
  }

  async acquireLock(
    feedId: string,
    workerId: string,
    leaseMs: number,
    forceTakeover: boolean = false
  ): Promise<FeedLock> {
    const lockRef = this.db.collection("feed_locks").doc(feedId);
    try {
      return await this.db.runTransaction(async (tx) => {
        const snap = await tx.get(lockRef);
        const now = Date.now();
        let nextGen = 1;

        if (snap.exists) {
          const existing = snap.data() as FeedLock;
          if (!forceTakeover && now < existing.expires_at_ms && existing.locked_by !== workerId) {
            throw new Error(
              `Lock for '${feedId}' is actively held by '${existing.locked_by}' until ${existing.expires_at_ms}`
            );
          }
          nextGen = (existing.lock_generation || 0) + 1;
        }

        const newLock: FeedLock = {
          feed_id: feedId,
          locked_by: workerId,
          lock_generation: nextGen,
          acquired_at: new Date(now).toISOString(),
          heartbeat_at: new Date(now).toISOString(),
          expires_at_ms: now + leaseMs,
        };

        tx.set(lockRef, newLock);
        return newLock;
      });
    } catch (err: any) {
      if (err.message && err.message.includes("is actively held by")) {
        throw err;
      }
      throw new FirestoreStorageUnavailableError(`Failed to acquire lock for '${feedId}'`, err);
    }
  }

  async renewLock(
    feedId: string,
    workerId: string,
    generation: number,
    leaseMs: number
  ): Promise<FeedLock> {
    const lockRef = this.db.collection("feed_locks").doc(feedId);
    try {
      return await this.db.runTransaction(async (tx) => {
        const snap = await tx.get(lockRef);
        if (!snap.exists) {
          throw new Error(`Lock for '${feedId}' does not exist; cannot renew.`);
        }
        const current = snap.data() as FeedLock;
        if (current.locked_by !== workerId || current.lock_generation !== generation) {
          throw new Error(
            `Fencing token rejected: lock held by '${current.locked_by}' (gen ${current.lock_generation}), renew requested by '${workerId}' (gen ${generation})`
          );
        }
        const now = Date.now();
        const updatedLock: FeedLock = {
          ...current,
          heartbeat_at: new Date(now).toISOString(),
          expires_at_ms: now + leaseMs,
        };
        tx.set(lockRef, updatedLock);
        return updatedLock;
      });
    } catch (err: any) {
      if (err.message && (err.message.includes("Fencing token rejected") || err.message.includes("does not exist"))) {
        throw err;
      }
      throw new FirestoreStorageUnavailableError(`Failed to renew lock for '${feedId}'`, err);
    }
  }

  async releaseLock(feedId: string, workerId: string, generation: number): Promise<void> {
    const lockRef = this.db.collection("feed_locks").doc(feedId);
    try {
      await this.db.runTransaction(async (tx) => {
        const snap = await tx.get(lockRef);
        if (!snap.exists) return;
        const current = snap.data() as FeedLock;
        if (current.locked_by === workerId && current.lock_generation === generation) {
          tx.delete(lockRef);
        }
      });
    } catch (err) {
      throw new FirestoreStorageUnavailableError(`Failed to release lock for '${feedId}'`, err);
    }
  }

  // ---------------- Checkpoints ----------------

  async getCheckpoint(feedId: string): Promise<FeedCheckpoint | null> {
    try {
      const snap = await this.db.collection("feed_checkpoints").doc(feedId).get();
      if (!snap.exists) return null;
      return snap.data() as FeedCheckpoint;
    } catch (err) {
      throw new FirestoreStorageUnavailableError(`Failed to get checkpoint for '${feedId}'`, err);
    }
  }

  async saveCheckpoint(checkpoint: FeedCheckpoint): Promise<void> {
    try {
      await this.db.collection("feed_checkpoints").doc(checkpoint.feed_id).set(checkpoint, { merge: true });
    } catch (err) {
      throw new FirestoreStorageUnavailableError(`Failed to save checkpoint for '${checkpoint.feed_id}'`, err);
    }
  }

  // ---------------- Snapshots & Staged Records ----------------

  async getSnapshot(snapshotId: string): Promise<FeedSnapshot | null> {
    try {
      const snap = await this.db.collection("feed_snapshots").doc(snapshotId).get();
      if (!snap.exists) return null;
      return snap.data() as FeedSnapshot;
    } catch (err) {
      throw new FirestoreStorageUnavailableError(`Failed to get snapshot '${snapshotId}'`, err);
    }
  }

  async saveSnapshot(snapshot: FeedSnapshot): Promise<void> {
    try {
      await this.db.collection("feed_snapshots").doc(snapshot.snapshot_id).set(snapshot, { merge: true });
    } catch (err) {
      throw new FirestoreStorageUnavailableError(`Failed to save snapshot '${snapshot.snapshot_id}'`, err);
    }
  }

  async listSnapshots(feedId: string): Promise<FeedSnapshot[]> {
    try {
      const snap = await this.db
        .collection("feed_snapshots")
        .where("feed_id", "==", feedId)
        .limit(50)
        .get();
      const list = snap.docs.map((d) => d.data() as FeedSnapshot);
      return list.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    } catch (err) {
      throw new FirestoreStorageUnavailableError(`Failed to list snapshots for '${feedId}'`, err);
    }
  }

  async stageRecordsBatch(
    feedId: string,
    snapshotId: string,
    workerGeneration: number,
    records: StagedRecord[],
    newCheckpoint: FeedCheckpoint
  ): Promise<void> {
    const lock = await this.getLock(feedId);
    if (!lock || lock.lock_generation !== workerGeneration) {
      throw new Error(
        `Fencing violation: active lock gen ${lock?.lock_generation} does not match worker gen ${workerGeneration}`
      );
    }

    try {
      const CHUNK_SIZE = 200; // Enforces max 200 writes per Firestore batch
      for (let i = 0; i < records.length; i += CHUNK_SIZE) {
        const chunk = records.slice(i, i + CHUNK_SIZE);
        const batch = this.db.batch();
        for (const record of chunk) {
          const recRef = this.db
            .collection("feed_snapshots")
            .doc(snapshotId)
            .collection("staged_records")
            .doc(record.source_record_id);
          batch.set(recRef, record);
        }
        if (i + CHUNK_SIZE >= records.length) {
          const cpRef = this.db.collection("feed_checkpoints").doc(feedId);
          batch.set(cpRef, newCheckpoint, { merge: true });
        }
        await batch.commit();
      }
    } catch (err: any) {
      if (err.message && err.message.includes("Fencing violation")) throw err;
      throw new FirestoreStorageUnavailableError(`Failed to stage records for '${snapshotId}'`, err);
    }
  }

  // ---------------- Materialization & Completeness ----------------

  async getMaterializedCountForSnapshot(feedId: string, snapshotId: string): Promise<number> {
    try {
      const q = this.db
        .collection("threat_indicators")
        .where("feed_id", "==", feedId)
        .where("snapshot_id", "==", snapshotId);

      // Support server-side aggregation count when available
      if (typeof (q as any).count === "function") {
        const countSnap = await (q as any).count().get();
        return countSnap.data().count;
      }
      const snap = await q.get();
      return snap.docs.length;
    } catch (err) {
      throw new FirestoreStorageUnavailableError(
        `Failed to count materialized indicators for '${snapshotId}'`,
        err
      );
    }
  }

  // ---------------- Atomic Promotion State Machine ----------------

  async promoteSnapshot(
    feedId: string,
    snapshotId: string,
    workerGeneration: number
  ): Promise<void> {
    const snapDocRef = this.db.collection("feed_snapshots").doc(snapshotId);
    const snapDoc = await snapDocRef.get();
    if (!snapDoc.exists) {
      throw new Error(`Snapshot '${snapshotId}' not found; cannot promote.`);
    }
    const snapData = snapDoc.data() as FeedSnapshot;

    // Invariant 1: Snapshot must belong to expected feed
    if (snapData.feed_id !== feedId) {
      throw new Error(`Snapshot '${snapshotId}' belongs to feed '${snapData.feed_id}', not '${feedId}'; promotion rejected.`);
    }

    // Invariant 2: Explicit State Machine - Must be strictly 'validated'
    if (snapData.status !== "validated") {
      throw new Error(
        `Cannot promote snapshot '${snapshotId}' in '${snapData.status}' status. Only snapshots with status 'validated' can be promoted.`
      );
    }

    // Invariant 3: Materialization Completeness - Expected records must match materialized records
    const materializedCount = await this.getMaterializedCountForSnapshot(feedId, snapshotId);
    if (snapData.total_records > 0 && materializedCount !== snapData.total_records) {
      throw new Error(
        `Cannot promote snapshot '${snapshotId}': incomplete materialization (${materializedCount}/${snapData.total_records} indicators materialized).`
      );
    }

    const lockRef = this.db.collection("feed_locks").doc(feedId);
    const regRef = this.db.collection("feed_registry").doc(feedId);

    try {
      await this.db.runTransaction(async (tx) => {
        const lockSnap = await tx.get(lockRef);
        if (!lockSnap.exists) {
          throw new Error(`Lock for '${feedId}' does not exist; promotion denied.`);
        }
        const currentLock = lockSnap.data() as FeedLock;
        if (currentLock.lock_generation !== workerGeneration) {
          throw new Error(
            `Fencing token mismatch during promotion: lock is at gen ${currentLock.lock_generation}, worker at gen ${workerGeneration}`
          );
        }

        const regSnap = await tx.get(regRef);
        const now = new Date().toISOString();
        const oldSnapshotId = regSnap.exists ? (regSnap.data() as FeedSource).active_snapshot_id : null;

        // 1. Atomically update feed_registry active_snapshot_id pointer
        tx.set(
          regRef,
          {
            active_snapshot_id: snapshotId,
            updated_at: now,
          },
          { merge: true }
        );

        // 2. Mark newly promoted snapshot
        tx.set(
          snapDocRef,
          {
            status: "promoted",
            promoted_at: now,
          },
          { merge: true }
        );

        // 3. Mark old snapshot superseded if exists
        if (oldSnapshotId && oldSnapshotId !== snapshotId) {
          const oldSnapRef = this.db.collection("feed_snapshots").doc(oldSnapshotId);
          tx.set(oldSnapRef, { status: "superseded" }, { merge: true });
        }
      });
    } catch (err: any) {
      if (
        err.message &&
        (err.message.includes("Fencing token mismatch") ||
          err.message.includes("cannot promote") ||
          err.message.includes("does not exist") ||
          err.message.includes("incomplete materialization"))
      ) {
        throw err;
      }
      throw new FirestoreStorageUnavailableError(`Failed to promote snapshot '${snapshotId}'`, err);
    }
  }

  // ---------------- Materialized Indicators & Observations ----------------

  async materializeIndicatorsBatch(
    feedId: string,
    snapshotId: string,
    workerGeneration: number,
    indicators: ThreatIndicator[],
    observations: IndicatorObservation[]
  ): Promise<void> {
    const lock = await this.getLock(feedId);
    if (!lock || lock.lock_generation !== workerGeneration) {
      throw new Error(
        `Fencing violation during indicator materialization: lock gen ${lock?.lock_generation} !== worker gen ${workerGeneration}`
      );
    }

    try {
      const CHUNK_SIZE = 200;
      for (let i = 0; i < indicators.length; i += CHUNK_SIZE) {
        const indChunk = indicators.slice(i, i + CHUNK_SIZE);
        const batch = this.db.batch();
        for (const ind of indChunk) {
          const docId = `${feedId}_${snapshotId}_${ind.indicator_id}`;
          const indRef = this.db.collection("threat_indicators").doc(docId);
          batch.set(indRef, ind);
        }
        await batch.commit();
      }

      for (let i = 0; i < observations.length; i += CHUNK_SIZE) {
        const obsChunk = observations.slice(i, i + CHUNK_SIZE);
        const batch = this.db.batch();
        for (const obs of obsChunk) {
          const obsRef = this.db.collection("indicator_observations").doc(obs.observation_id);
          batch.set(obsRef, obs);
        }
        await batch.commit();
      }
    } catch (err: any) {
      if (err.message && err.message.includes("Fencing violation")) throw err;
      throw new FirestoreStorageUnavailableError(`Failed to materialize indicators for '${snapshotId}'`, err);
    }
  }

  async getActiveIndicators(feedId: string, activeSnapshotId: string): Promise<ThreatIndicator[]> {
    if (!activeSnapshotId) return [];

    try {
      const results: ThreatIndicator[] = [];
      const PAGE_SIZE = 500;
      let lastDoc: QueryDocumentSnapshot | null = null;
      let hasMore = true;

      while (hasMore) {
        let q = this.db
          .collection("threat_indicators")
          .where("feed_id", "==", feedId)
          .where("snapshot_id", "==", activeSnapshotId)
          .limit(PAGE_SIZE);

        if (lastDoc) {
          q = q.startAfter(lastDoc);
        }
        const snap = await q.get();

        for (const d of snap.docs) {
          results.push(d.data() as ThreatIndicator);
        }

        if (snap.docs.length < PAGE_SIZE) {
          hasMore = false;
        } else {
          lastDoc = snap.docs[snap.docs.length - 1];
        }
      }

      return results;
    } catch (err) {
      throw new FirestoreStorageUnavailableError(
        `Failed to query active indicators for feed '${feedId}' (snapshot '${activeSnapshotId}')`,
        err
      );
    }
  }

  async getActiveSnapshotMap(): Promise<Map<string, string>> {
    try {
      const snap = await this.db.collection("feed_registry").get();
      const map = new Map<string, string>();
      for (const d of snap.docs) {
        const src = d.data() as FeedSource;
        if (src.active_snapshot_id) {
          map.set(src.id, src.active_snapshot_id);
        }
      }
      return map;
    } catch (err) {
      throw new FirestoreStorageUnavailableError("Failed to query active feed snapshots", err);
    }
  }

  async findMatchingActiveIndicators(candidates: string[]): Promise<ThreatIndicator[]> {
    if (!candidates || candidates.length === 0) return [];
    const cleanCandidates = Array.from(
      new Set(candidates.map((c) => c.toLowerCase().trim()).filter(Boolean))
    );
    if (cleanCandidates.length === 0) return [];

    try {
      const activeMap = await this.getActiveSnapshotMap();
      if (activeMap.size === 0) return [];

      const matches: ThreatIndicator[] = [];
      const CHUNK_SIZE = 10;

      for (const [feedId, activeSnapshotId] of activeMap.entries()) {
        for (let i = 0; i < cleanCandidates.length; i += CHUNK_SIZE) {
          const chunk = cleanCandidates.slice(i, i + CHUNK_SIZE);
          const snap = await this.db
            .collection("threat_indicators")
            .where("feed_id", "==", feedId)
            .where("snapshot_id", "==", activeSnapshotId)
            .where("lookup_value", "in", chunk)
            .limit(20)
            .get();

          for (const doc of snap.docs) {
            matches.push(doc.data() as ThreatIndicator);
          }
        }
      }

      return matches;
    } catch (err) {
      throw new FirestoreStorageUnavailableError("Failed targeted active threat indicators lookup", err);
    }
  }

  async getObservationsForSnapshot(feedId: string, snapshotId: string): Promise<IndicatorObservation[]> {
    try {
      const snap = await this.db
        .collection("indicator_observations")
        .where("feed_id", "==", feedId)
        .where("snapshot_id", "==", snapshotId)
        .limit(500)
        .get();
      return snap.docs.map((d) => d.data() as IndicatorObservation);
    } catch (err) {
      throw new FirestoreStorageUnavailableError(`Failed to get observations for '${snapshotId}'`, err);
    }
  }

  async getActiveSnapshotId(feedId: string): Promise<string | null> {
    const source = await this.getFeedSource(feedId);
    return source?.active_snapshot_id || null;
  }

  // ---------------- Tombstones & Pruning ----------------

  async getTombstones(): Promise<RevocationTombstone[]> {
    try {
      const snap = await this.db.collection("revocation_tombstones").limit(500).get();
      return snap.docs.map((d) => d.data() as RevocationTombstone);
    } catch (err) {
      throw new FirestoreStorageUnavailableError("Failed to get revocation tombstones", err);
    }
  }

  async saveTombstone(tombstone: RevocationTombstone): Promise<void> {
    try {
      await this.db
        .collection("revocation_tombstones")
        .doc(tombstone.indicator_id)
        .set(tombstone, { merge: true });
    } catch (err) {
      throw new FirestoreStorageUnavailableError(`Failed to save tombstone '${tombstone.indicator_id}'`, err);
    }
  }

  /**
   * Enforces 90-day tombstone retention policy.
   * Purges tombstones older than maxAgeMs (default: 90 days) in bounded batches.
   */
  async pruneTombstones(
    maxAgeMs: number = 90 * 24 * 3600 * 1000
  ): Promise<{ prunedTombstoneIds: string[] }> {
    try {
      const snap = await this.db.collection("revocation_tombstones").get();
      const now = Date.now();
      const toDelete: string[] = [];

      for (const d of snap.docs) {
        const tomb = d.data() as RevocationTombstone;
        const revokedAtMs = new Date(tomb.revoked_at).getTime();
        if (!isNaN(revokedAtMs) && now - revokedAtMs > maxAgeMs) {
          toDelete.push(d.id);
        }
      }

      const CHUNK_SIZE = 200;
      for (let i = 0; i < toDelete.length; i += CHUNK_SIZE) {
        const chunk = toDelete.slice(i, i + CHUNK_SIZE);
        const batch = this.db.batch();
        for (const docId of chunk) {
          batch.delete(this.db.collection("revocation_tombstones").doc(docId));
        }
        await batch.commit();
      }

      return { prunedTombstoneIds: toDelete };
    } catch (err) {
      throw new FirestoreStorageUnavailableError("Failed to prune revocation tombstones", err);
    }
  }

  async pruneSnapshots(
    feedId: string,
    gracePeriodMs: number = 24 * 3600 * 1000
  ): Promise<{ prunedSnapshotIds: string[] }> {
    try {
      const activeSnapshotId = await this.getActiveSnapshotId(feedId);
      const allSnapshots = await this.listSnapshots(feedId);
      const now = Date.now();
      const pruned: string[] = [];

      for (const snap of allSnapshots) {
        if (canPruneSnapshot(snap, activeSnapshotId, gracePeriodMs, now)) {
          await this.db.collection("feed_snapshots").doc(snap.snapshot_id).delete();
          pruned.push(snap.snapshot_id);
        }
      }

      return { prunedSnapshotIds: pruned };
    } catch (err) {
      throw new FirestoreStorageUnavailableError(`Failed to prune snapshots for '${feedId}'`, err);
    }
  }

  // ---------------- Bundles & Global Intelligence ----------------

  async saveBundleHistory(record: BundleHistoryRecord): Promise<void> {
    try {
      await this.db
        .collection("bundle_history")
        .doc(String(record.sequence))
        .set(record, { merge: true });
    } catch (err) {
      throw new FirestoreStorageUnavailableError(`Failed to save bundle history seq ${record.sequence}`, err);
    }
  }

  async getBundleHistory(sequence: number): Promise<BundleHistoryRecord | null> {
    try {
      const snap = await this.db.collection("bundle_history").doc(String(sequence)).get();
      if (!snap.exists) return null;
      return snap.data() as BundleHistoryRecord;
    } catch (err) {
      throw new FirestoreStorageUnavailableError(`Failed to get bundle history seq ${sequence}`, err);
    }
  }

  async getLatestBundleHistory(): Promise<BundleHistoryRecord | null> {
    try {
      const snap = await this.db
        .collection("bundle_history")
        .orderBy("sequence", "desc")
        .limit(1)
        .get();
      if (snap.empty) return null;
      return snap.docs[0].data() as BundleHistoryRecord;
    } catch (err) {
      throw new FirestoreStorageUnavailableError("Failed to get latest bundle history", err);
    }
  }

  async getAllActiveIndicators(): Promise<ThreatIndicator[]> {
    try {
      const registrySnap = await this.db.collection("feed_registry").get();
      const result: ThreatIndicator[] = [];

      for (const d of registrySnap.docs) {
        const source = d.data() as FeedSource;
        if (source.active_snapshot_id) {
          const indicators = await this.getActiveIndicators(source.id, source.active_snapshot_id);
          result.push(...indicators);
        }
      }
      return result;
    } catch (error: any) {
      // FAIL CLOSED: Never interpret unavailable storage as empty clean intelligence!
      throw new FirestoreStorageUnavailableError(
        `Persistent threat storage unavailable: ${error?.message || String(error)}`,
        error
      );
    }
  }
}
