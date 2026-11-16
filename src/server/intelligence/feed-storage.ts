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
import {
  validateFencingGeneration,
  canPruneSnapshot,
  isSnapshotAuthoritative,
} from "./feed-schema";

export interface IFeedStorage {
  // Feed Registry
  getFeedSource(feedId: string): Promise<FeedSource | null>;
  saveFeedSource(source: FeedSource): Promise<void>;

  // Distributed Locks & Fencing
  getLock(feedId: string): Promise<FeedLock | null>;
  acquireLock(feedId: string, workerId: string, leaseMs: number, forceTakeover?: boolean): Promise<FeedLock>;
  renewLock(feedId: string, workerId: string, generation: number, leaseMs: number): Promise<FeedLock>;
  releaseLock(feedId: string, workerId: string, generation: number): Promise<void>;

  // Checkpoints
  getCheckpoint(feedId: string): Promise<FeedCheckpoint | null>;
  saveCheckpoint(checkpoint: FeedCheckpoint): Promise<void>;

  // Snapshots & Staged Records
  getSnapshot(snapshotId: string): Promise<FeedSnapshot | null>;
  saveSnapshot(snapshot: FeedSnapshot): Promise<void>;
  listSnapshots(feedId: string): Promise<FeedSnapshot[]>;
  stageRecordsBatch(
    feedId: string,
    snapshotId: string,
    workerGeneration: number,
    records: StagedRecord[],
    newCheckpoint: FeedCheckpoint
  ): Promise<void>;

  // Promotion
  promoteSnapshot(feedId: string, snapshotId: string, workerGeneration: number): Promise<void>;

  // Materialized Indicators & Observations
  materializeIndicatorsBatch(
    feedId: string,
    snapshotId: string,
    workerGeneration: number,
    indicators: ThreatIndicator[],
    observations: IndicatorObservation[]
  ): Promise<void>;
  getActiveIndicators(feedId: string, activeSnapshotId: string): Promise<ThreatIndicator[]>;
  getObservationsForSnapshot(feedId: string, snapshotId: string): Promise<IndicatorObservation[]>;
  getActiveSnapshotId(feedId: string): Promise<string | null>;

  // Tombstones & Pruning
  getTombstones(): Promise<RevocationTombstone[]>;
  saveTombstone(tombstone: RevocationTombstone): Promise<void>;
  pruneTombstones(maxAgeMs?: number): Promise<{ prunedTombstoneIds: string[] }>;
  pruneSnapshots(feedId: string, gracePeriodMs?: number): Promise<{ prunedSnapshotIds: string[] }>;

  // Bundles & Global Intelligence
  saveBundleHistory(record: BundleHistoryRecord): Promise<void>;
  getBundleHistory(sequence: number): Promise<BundleHistoryRecord | null>;
  getLatestBundleHistory(): Promise<BundleHistoryRecord | null>;
  getAllActiveIndicators(): Promise<ThreatIndicator[]>;
  getActiveSnapshotMap(): Promise<Map<string, string>>;
  findMatchingActiveIndicators(candidates: string[]): Promise<ThreatIndicator[]>;
  getMaterializedCountForSnapshot(feedId: string, snapshotId: string): Promise<number>;
}

/**
 * In-Memory ACID-Compliant Transactional Storage.
 *
 * Implements strict fencing generations, atomic promotion, snapshot staging,
 * and concurrency rejection for unit testing and offline execution.
 */
export class InMemoryFeedStorage implements IFeedStorage {
  private sources = new Map<string, FeedSource>();
  private locks = new Map<string, FeedLock>();
  private checkpoints = new Map<string, FeedCheckpoint>();
  private snapshots = new Map<string, FeedSnapshot>();
  private stagedRecords = new Map<string, Map<string, StagedRecord>>(); // snapshotId -> recordId -> record
  private indicators = new Map<string, ThreatIndicator>(); // indicatorId_snapshotId -> indicator
  private observations = new Map<string, IndicatorObservation>(); // obsId -> observation
  private tombstones = new Map<string, RevocationTombstone>(); // tombstoneId -> tombstone
  private bundleHistory = new Map<number, BundleHistoryRecord>(); // sequence -> record

  async getFeedSource(feedId: string): Promise<FeedSource | null> {
    return this.sources.get(feedId) ? { ...this.sources.get(feedId)! } : null;
  }

  async saveFeedSource(source: FeedSource): Promise<void> {
    this.sources.set(source.id, { ...source });
  }

  async getLock(feedId: string): Promise<FeedLock | null> {
    const lock = this.locks.get(feedId);
    return lock ? { ...lock } : null;
  }

  async acquireLock(
    feedId: string,
    workerId: string,
    leaseMs: number,
    forceTakeover: boolean = false
  ): Promise<FeedLock> {
    const now = Date.now();
    const existing = this.locks.get(feedId);

    let nextGeneration = 1;
    if (existing) {
      if (!forceTakeover && now < existing.expires_at_ms && existing.locked_by !== workerId) {
        throw new Error(
          `Lock for '${feedId}' is actively held by '${existing.locked_by}' until ${existing.expires_at_ms}`
        );
      }
      nextGeneration = existing.lock_generation + 1;
    }

    const newLock: FeedLock = {
      feed_id: feedId,
      locked_by: workerId,
      lock_generation: nextGeneration,
      acquired_at: new Date(now).toISOString(),
      heartbeat_at: new Date(now).toISOString(),
      expires_at_ms: now + leaseMs,
    };

    this.locks.set(feedId, { ...newLock });
    return newLock;
  }

  async releaseLock(feedId: string, workerId: string, generation: number): Promise<void> {
    const existing = this.locks.get(feedId);
    if (!existing) return;
    if (existing.locked_by === workerId && existing.lock_generation === generation) {
      // Mark lease immediately expired so next worker can acquire
      this.locks.set(feedId, {
        ...existing,
        expires_at_ms: Date.now() - 1,
      });
    }
  }

  async renewLock(
    feedId: string,
    workerId: string,
    generation: number,
    leaseMs: number
  ): Promise<FeedLock> {
    const now = Date.now();
    const existing = this.locks.get(feedId);
    if (!existing) {
      throw new Error(`Lock for '${feedId}' does not exist to renew`);
    }

    const validation = validateFencingGeneration(existing, generation, now);
    if (!validation.valid) {
      throw new Error(`Cannot renew lock: ${validation.reason}`);
    }

    const renewed: FeedLock = {
      ...existing,
      heartbeat_at: new Date(now).toISOString(),
      expires_at_ms: now + leaseMs,
    };
    this.locks.set(feedId, renewed);
    return { ...renewed };
  }

  async getCheckpoint(feedId: string): Promise<FeedCheckpoint | null> {
    const cp = this.checkpoints.get(feedId);
    return cp ? { ...cp } : null;
  }

  async saveCheckpoint(checkpoint: FeedCheckpoint): Promise<void> {
    this.checkpoints.set(checkpoint.feed_id, { ...checkpoint });
  }

  async getSnapshot(snapshotId: string): Promise<FeedSnapshot | null> {
    const snap = this.snapshots.get(snapshotId);
    return snap ? { ...snap } : null;
  }

  async saveSnapshot(snapshot: FeedSnapshot): Promise<void> {
    this.snapshots.set(snapshot.snapshot_id, { ...snapshot });
  }

  async listSnapshots(feedId: string): Promise<FeedSnapshot[]> {
    return Array.from(this.snapshots.values()).filter((s) => s.feed_id === feedId);
  }

  async stageRecordsBatch(
    feedId: string,
    snapshotId: string,
    workerGeneration: number,
    records: StagedRecord[],
    newCheckpoint: FeedCheckpoint
  ): Promise<void> {
    // 1. Transaction invariant: verify current lock and fencing generation
    const currentLock = this.locks.get(feedId);
    const validation = validateFencingGeneration(currentLock || null, workerGeneration, Date.now());
    if (!validation.valid) {
      throw new Error(`Transaction aborted: ${validation.reason}`);
    }

    // 2. Write staged records
    let snapMap = this.stagedRecords.get(snapshotId);
    if (!snapMap) {
      snapMap = new Map<string, StagedRecord>();
      this.stagedRecords.set(snapshotId, snapMap);
    }

    for (const record of records) {
      snapMap.set(record.source_record_id, { ...record });
    }

    // 3. Atomically update checkpoint
    this.checkpoints.set(feedId, { ...newCheckpoint });
  }

  async promoteSnapshot(
    feedId: string,
    snapshotId: string,
    workerGeneration: number
  ): Promise<void> {
    // 1. Transaction invariant: verify fencing generation
    const currentLock = this.locks.get(feedId);
    const validation = validateFencingGeneration(currentLock || null, workerGeneration, Date.now());
    if (!validation.valid) {
      throw new Error(`Promotion aborted: ${validation.reason}`);
    }

    // 2. Verify snapshot exists, belongs to feed, status is validated, and materialization completed
    const snapshot = this.snapshots.get(snapshotId);
    if (!snapshot) {
      throw new Error(`Snapshot '${snapshotId}' not found for promotion`);
    }
    if (snapshot.feed_id !== feedId) {
      throw new Error(`Snapshot '${snapshotId}' belongs to feed '${snapshot.feed_id}', not '${feedId}'`);
    }
    if (snapshot.status !== "validated") {
      throw new Error(`Cannot promote snapshot '${snapshotId}' with status '${snapshot.status}'. Only fully 'validated' snapshots can be promoted.`);
    }

    // Verify record count completeness
    const materializedCount = await this.getMaterializedCountForSnapshot(feedId, snapshotId);
    if (snapshot.total_records > 0 && materializedCount !== snapshot.total_records) {
      throw new Error(
        `Cannot promote snapshot '${snapshotId}': incomplete materialization (${materializedCount}/${snapshot.total_records} indicators materialized)`
      );
    }

    // 3. Atomic single pointer update in feed_registry
    let source = this.sources.get(feedId);
    if (!source) {
      source = {
        id: feedId,
        name: feedId,
        description: "",
        category: "malware",
        format: "csv",
        url: "",
        homepage_url: "",
        license: "",
        attribution: "",
        upstream_family: "",
        update_interval_hours: 2,
        reliability_score: 0.5,
        sample_count: 0,
        is_probationary: true,
        enabled: true,
        active_snapshot_id: null,
        last_attempt_at: null,
        last_success_at: null,
        last_etag: null,
        last_modified_header: null,
        consecutive_failures: 0,
        health_status: "healthy",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
    }

    source.active_snapshot_id = snapshotId;
    source.last_success_at = new Date().toISOString();
    source.consecutive_failures = 0;
    source.health_status = "healthy";
    source.updated_at = new Date().toISOString();
    this.sources.set(feedId, source);

    // 4. Mark snapshot promoted
    snapshot.status = "promoted";
    snapshot.promoted_at = new Date().toISOString();
    this.snapshots.set(snapshotId, snapshot);
  }

  async materializeIndicatorsBatch(
    feedId: string,
    snapshotId: string,
    workerGeneration: number,
    indicators: ThreatIndicator[],
    observations: IndicatorObservation[]
  ): Promise<void> {
    const currentLock = this.locks.get(feedId);
    const validation = validateFencingGeneration(currentLock || null, workerGeneration, Date.now());
    if (!validation.valid) {
      throw new Error(`Materialization transaction aborted: ${validation.reason}`);
    }

    for (const ind of indicators) {
      this.indicators.set(`${ind.indicator_id}_${snapshotId}`, { ...ind });
    }

    for (const obs of observations) {
      this.observations.set(obs.observation_id, { ...obs });
    }
  }

  async getActiveIndicators(feedId: string, activeSnapshotId: string): Promise<ThreatIndicator[]> {
    return Array.from(this.indicators.values()).filter(
      (ind) => ind.feed_id === feedId && ind.snapshot_id === activeSnapshotId
    );
  }

  async getObservationsForSnapshot(feedId: string, snapshotId: string): Promise<IndicatorObservation[]> {
    return Array.from(this.observations.values()).filter(
      (obs) => obs.feed_id === feedId && obs.snapshot_id === snapshotId
    );
  }

  async getActiveSnapshotId(feedId: string): Promise<string | null> {
    const source = this.sources.get(feedId);
    return source?.active_snapshot_id || null;
  }

  async getTombstones(): Promise<RevocationTombstone[]> {
    return Array.from(this.tombstones.values());
  }

  async saveTombstone(tombstone: RevocationTombstone): Promise<void> {
    this.tombstones.set(tombstone.indicator_id, { ...tombstone });
  }

  async pruneTombstones(
    maxAgeMs: number = 90 * 24 * 3600 * 1000
  ): Promise<{ prunedTombstoneIds: string[] }> {
    const now = Date.now();
    const pruned: string[] = [];
    for (const [id, tomb] of this.tombstones.entries()) {
      const revokedAtMs = new Date(tomb.revoked_at).getTime();
      if (!isNaN(revokedAtMs) && now - revokedAtMs > maxAgeMs) {
        this.tombstones.delete(id);
        pruned.push(id);
      }
    }
    return { prunedTombstoneIds: pruned };
  }

  async pruneSnapshots(
    feedId: string,
    gracePeriodMs: number = 24 * 3600 * 1000
  ): Promise<{ prunedSnapshotIds: string[] }> {
    const source = this.sources.get(feedId);
    const activeSnapshotId = source?.active_snapshot_id || null;
    const now = Date.now();

    const pruned: string[] = [];
    for (const [snapId, snap] of this.snapshots.entries()) {
      if (snap.feed_id !== feedId) continue;

      if (canPruneSnapshot(snap, activeSnapshotId, gracePeriodMs, now)) {
        this.snapshots.delete(snapId);
        this.stagedRecords.delete(snapId);
        pruned.push(snapId);
      }
    }

    return { prunedSnapshotIds: pruned };
  }

  async saveBundleHistory(record: BundleHistoryRecord): Promise<void> {
    this.bundleHistory.set(record.sequence, { ...record });
  }

  async getBundleHistory(sequence: number): Promise<BundleHistoryRecord | null> {
    const record = this.bundleHistory.get(sequence);
    return record ? { ...record } : null;
  }

  async getLatestBundleHistory(): Promise<BundleHistoryRecord | null> {
    const seqs = Array.from(this.bundleHistory.keys()).sort((a, b) => b - a);
    if (seqs.length === 0) return null;
    return { ...this.bundleHistory.get(seqs[0])! };
  }

  async getAllActiveIndicators(): Promise<ThreatIndicator[]> {
    const result: ThreatIndicator[] = [];
    for (const source of this.sources.values()) {
      if (source.active_snapshot_id) {
        const indicators = await this.getActiveIndicators(source.id, source.active_snapshot_id);
        result.push(...indicators);
      }
    }
    return result;
  }

  async getActiveSnapshotMap(): Promise<Map<string, string>> {
    const map = new Map<string, string>();
    for (const [id, src] of this.sources.entries()) {
      if (src.active_snapshot_id) {
        map.set(id, src.active_snapshot_id);
      }
    }
    return map;
  }

  async findMatchingActiveIndicators(candidates: string[]): Promise<ThreatIndicator[]> {
    if (!candidates || candidates.length === 0) return [];
    const candSet = new Set(candidates.map((c) => c.toLowerCase().trim()).filter(Boolean));
    const activeMap = await this.getActiveSnapshotMap();
    const results: ThreatIndicator[] = [];

    for (const ind of this.indicators.values()) {
      const activeSnap = activeMap.get(ind.feed_id);
      if (activeSnap && ind.snapshot_id === activeSnap) {
        const val = (ind.lookup_value || "").toLowerCase().trim();
        if (candSet.has(val)) {
          results.push({ ...ind });
        } else if (
          ind.derived_variants &&
          ind.derived_variants.some((v) => candSet.has((v.value || "").toLowerCase().trim()))
        ) {
          results.push({ ...ind });
        } else if (
          ind.known_raw_variants &&
          ind.known_raw_variants.some((k) => candSet.has((k.raw_value || "").toLowerCase().trim()))
        ) {
          results.push({ ...ind });
        }
      }
    }
    return results;
  }

  async getMaterializedCountForSnapshot(feedId: string, snapshotId: string): Promise<number> {
    let count = 0;
    for (const ind of this.indicators.values()) {
      if (ind.feed_id === feedId && ind.snapshot_id === snapshotId) {
        count++;
      }
    }
    return count;
  }
}
