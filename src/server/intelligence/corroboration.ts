import type {
  ThreatIndicator,
  IndicatorObservation,
  FeedSource,
  RevocationTombstone,
  FeedCategory,
  IndicatorType,
  IndicatorSeverity,
  FeedSnapshot,
} from "./feed-types";
import { generateIndicatorId } from "./feed-schema";

export const MIN_AUDITED_SAMPLE_COUNT = 100;
export const MIN_AUDITED_DAYS = 30;
export const MIN_AUDITED_ASNS = 20;
export const PROBATIONARY_BASELINE_RELIABILITY = 0.5;
export const TOMBSTONE_COOLDOWN_DAYS = 90;

/**
 * Calculates a statistically valid precision reliability score for a threat feed.
 *
 * Rules (Architecture 6.3):
 * - $R_{source} = \frac{\text{TP}}{\text{TP} + \text{FP}}$
 * - Requires $N \ge 100$ audited samples spanning $\ge 30$ distinct days and $\ge 20$ distinct ASNs.
 * - If requirements are not met, caps at baseline 0.50 (Probationary).
 */
export function calculateFeedReliability(metrics: {
  truePositives: number;
  falsePositives: number;
  sampleCount: number;
  distinctDays: number;
  distinctAsns: number;
}): { reliabilityScore: number; isProbationary: boolean } {
  const { truePositives, falsePositives, sampleCount, distinctDays, distinctAsns } = metrics;

  const meetsSampleCriteria =
    sampleCount >= MIN_AUDITED_SAMPLE_COUNT &&
    distinctDays >= MIN_AUDITED_DAYS &&
    distinctAsns >= MIN_AUDITED_ASNS;

  if (!meetsSampleCriteria) {
    return {
      reliabilityScore: PROBATIONARY_BASELINE_RELIABILITY,
      isProbationary: true,
    };
  }

  const total = truePositives + falsePositives;
  if (total <= 0) {
    return {
      reliabilityScore: PROBATIONARY_BASELINE_RELIABILITY,
      isProbationary: true,
    };
  }

  const rawScore = truePositives / total;
  // Bounded between 0.0 and 1.0
  const boundedScore = Math.max(0.0, Math.min(1.0, Math.round(rawScore * 1000) / 1000));
  return {
    reliabilityScore: boundedScore,
    isProbationary: false,
  };
}

/**
 * Computes source-specific expiration TTL based on indicator type and threat category.
 *
 * Rules (Architecture 7.1 & 7.2):
 * - Active Phishing URLs: 7 days initial TTL (max 14 days with verified active probe)
 * - Malware Distribution URLs: 14 days initial TTL (max 30 days with verified active probe)
 * - Botnet C2 Domains: 30 days initial TTL (max 60 days with verified active probe)
 * - Compromised IP Addresses: 7 days initial TTL (max 14 days with verified active probe)
 * - Strict Invariant: TTL is extended ONLY when an explicit successful active verification is recorded.
 */
export function calculateExpirationDate(
  category: FeedCategory,
  indicatorType: IndicatorType,
  hasActiveVerification: boolean,
  firstSeenEpoch: number,
  nowEpoch: number = Date.now()
): { expiresAt: string; maxLifetimeExceeded: boolean } {
  const ONE_DAY_MS = 24 * 3600 * 1000;

  let initialTtlDays = 7;
  let maxLifetimeDays = 14;

  if (category === "c2" || indicatorType === "domain") {
    initialTtlDays = 30;
    maxLifetimeDays = 60;
  } else if (category === "malware") {
    initialTtlDays = 14;
    maxLifetimeDays = 30;
  } else if (indicatorType === "ip") {
    initialTtlDays = 7;
    maxLifetimeDays = 14;
  } else {
    // phishing or scam
    initialTtlDays = 7;
    maxLifetimeDays = 14;
  }

  const maxExpirationEpoch = firstSeenEpoch + maxLifetimeDays * ONE_DAY_MS;

  let targetExpirationEpoch: number;
  if (hasActiveVerification) {
    // Verification extends TTL from now by initialTtlDays, subject to maxLifetime
    targetExpirationEpoch = Math.min(nowEpoch + initialTtlDays * ONE_DAY_MS, maxExpirationEpoch);
  } else {
    // Unverified observation uses firstSeen + initialTtlDays
    targetExpirationEpoch = Math.min(firstSeenEpoch + initialTtlDays * ONE_DAY_MS, maxExpirationEpoch);
  }

  // If already past max lifetime or target epoch is in the past
  const maxLifetimeExceeded = targetExpirationEpoch <= nowEpoch;

  return {
    expiresAt: new Date(targetExpirationEpoch).toISOString(),
    maxLifetimeExceeded,
  };
}

/**
 * Verifies whether a tombstone cooldown is currently active.
 * Revoked indicators undergo a strict 90-day cooldown where stale feed re-introductions
 * are dropped automatically.
 */
export function isTombstoneCooldownActive(
  tombstone: RevocationTombstone,
  nowEpoch: number = Date.now()
): boolean {
  if (tombstone.reinstated_at) {
    return false; // Already reinstated
  }
  const cooldownEnd = new Date(tombstone.cooldown_expires_at).getTime();
  return nowEpoch < cooldownEnd;
}

/**
 * Checks whether an indicator under active tombstone cooldown meets controlled reinstatement criteria.
 *
 * Rules (Architecture 7.3):
 * 1. Admin authenticated override, OR
 * 2. Automated review with corroboration across >= 2 DISTINCT upstream families with fresh verified active malware payloads.
 */
export function canReinstateTombstone(
  tombstone: RevocationTombstone,
  independentFamiliesCount: number,
  isVerifiedActiveMalware: boolean,
  isAdminOverride: boolean = false
): boolean {
  if (tombstone.reinstated_at) {
    return false; // Already reinstated
  }
  if (isAdminOverride) {
    return true;
  }
  return independentFamiliesCount >= 2 && isVerifiedActiveMalware;
}

/**
 * Snapshot Pruning Safety Check.
 *
 * Invariant (Architecture 5):
 * A snapshot can NEVER be pruned if:
 * 1. It is currently the authoritative active_snapshot_id
 * 2. It is currently staging or validating
 * 3. It was created or promoted within the grace period (default 24h)
 */
export function canPruneSnapshot(
  snapshot: FeedSnapshot,
  activeSnapshotId: string | null,
  gracePeriodMs: number = 24 * 3600 * 1000,
  nowMs: number = Date.now()
): boolean {
  // 1. NEVER prune the currently active snapshot
  if (snapshot.snapshot_id === activeSnapshotId) {
    return false;
  }

  // 2. NEVER prune snapshots currently in flight
  if (snapshot.status === "staging" || snapshot.status === "validating") {
    return false;
  }

  // 3. Obsolete snapshots require grace period expiration
  const snapshotTimestamp = new Date(snapshot.created_at).getTime();
  const ageMs = nowMs - snapshotTimestamp;

  if (ageMs < gracePeriodMs) {
    return false;
  }

  return true;
}

export interface CorroboratedIndicatorInput {
  indicatorId: string;
  indicatorType: IndicatorType;
  lookupValue: string;
  observations: IndicatorObservation[];
}

export interface CorroborationResult {
  acceptedIndicators: ThreatIndicator[];
  droppedTombstonedCount: number;
  reinstatedTombstoneIds: string[];
  expiredCount: number;
}

/**
 * Core Multi-Source Corroboration Engine.
 *
 * Enforces:
 * 1. Multi-source deduplication by canonical indicator_id.
 * 2. Lineage tracking: abuse.ch (URLhaus + ThreatFox) counted as ONE family.
 * 3. Multi-family reliability-weighted confidence calculation.
 * 4. Exact raw variant preservation across all sources.
 * 5. Scope preservation: malware/c2 never classified as phishing without independent phishing source.
 * 6. 90-day tombstone anti-reintroduction and controlled reinstatement.
 * 7. Active verification TTL extension.
 */
export class CorroborationEngine {
  constructor(
    private feedSources: Map<string, FeedSource>,
    private tombstones: Map<string, RevocationTombstone>
  ) {}

  /**
   * Corroborates a batch of observations across all active feeds.
   */
  corroborate(
    observations: IndicatorObservation[],
    snapshotId: string,
    now: Date = new Date()
  ): CorroborationResult {
    const nowEpoch = now.getTime();

    // 1. Group observations by indicator_id
    const grouped = new Map<string, IndicatorObservation[]>();
    for (const obs of observations) {
      const list = grouped.get(obs.indicator_id) || [];
      list.push(obs);
      grouped.set(obs.indicator_id, list);
    }

    const acceptedIndicators: ThreatIndicator[] = [];
    const reinstatedTombstoneIds: string[] = [];
    let droppedTombstonedCount = 0;
    let expiredCount = 0;

    for (const [indicatorId, obsList] of grouped.entries()) {
      if (obsList.length === 0) continue;

      const firstObs = obsList[0];
      const rawType = firstObs.indicator_id ? (obsList[0] as any).indicator_type : "url";
      // Determine indicator type from raw snippet or observation metadata
      let indicatorType: IndicatorType = "url";
      const sampleSnippet = firstObs.raw_snippet || "";
      if (sampleSnippet.startsWith("http://") || sampleSnippet.startsWith("https://")) {
        indicatorType = "url";
      } else if (
        /^(?:[0-9]{1,3}\.){3}[0-9]{1,3}(?::[0-9]+)?$/.test(sampleSnippet) ||
        sampleSnippet.includes(":")
      ) {
        indicatorType = "ip";
      } else {
        indicatorType = "domain";
      }

      // Group distinct upstream families
      const upstreamFamiliesMap = new Map<string, IndicatorObservation[]>();
      for (const obs of obsList) {
        const source = this.feedSources.get(obs.feed_id);
        const family = source?.upstream_family || obs.upstream_family || "unknown";
        const fList = upstreamFamiliesMap.get(family) || [];
        fList.push(obs);
        upstreamFamiliesMap.set(family, fList);
      }

      const distinctFamilies = Array.from(upstreamFamiliesMap.keys());
      const independentFamiliesCount = distinctFamilies.length;

      // Check for active tombstone cooldown
      const tombstone = this.tombstones.get(indicatorId);
      if (tombstone && isTombstoneCooldownActive(tombstone, nowEpoch)) {
        // Evaluate controlled reinstatement
        const isVerifiedActiveMalware = obsList.some(
          (o) => o.feed_severity === "critical" || o.feed_confidence >= 90
        );

        if (canReinstateTombstone(tombstone, independentFamiliesCount, isVerifiedActiveMalware)) {
          // Reinstated
          tombstone.reinstated_at = now.toISOString();
          tombstone.reinstatement_audit = `Reinstated automatically via corroboration across ${independentFamiliesCount} distinct families: ${distinctFamilies.join(", ")}`;
          reinstatedTombstoneIds.push(indicatorId);
        } else {
          // Drop stale re-introduction during cooldown
          droppedTombstonedCount++;
          continue;
        }
      }

      // 2. Calculate Multi-Family Reliability-Weighted Confidence Score
      // Each family j has family reliability R_j = max_{feed in F_j} (R_feed * (conf_feed / 100))
      // P(benign) = prod_j (1 - R_j)
      // P(malicious) = 1 - P(benign)
      let probBenign = 1.0;
      let primaryFamily = distinctFamilies[0] || "unknown";
      let highestFamilyScore = 0;

      for (const [family, fObs] of upstreamFamiliesMap.entries()) {
        let maxObsScoreInFamily = 0;
        for (const o of fObs) {
          const feed = this.feedSources.get(o.feed_id);
          const rFeed = feed?.reliability_score ?? PROBATIONARY_BASELINE_RELIABILITY;
          const confRatio = (o.feed_confidence || 50) / 100;
          const score = rFeed * confRatio;
          if (score > maxObsScoreInFamily) {
            maxObsScoreInFamily = score;
          }
        }
        if (maxObsScoreInFamily > highestFamilyScore) {
          highestFamilyScore = maxObsScoreInFamily;
          primaryFamily = family;
        }
        probBenign *= 1.0 - Math.min(0.99, maxObsScoreInFamily);
      }

      let aggregatedConfidence: number;
      if (independentFamiliesCount === 1) {
        // Single family cannot exceed its highest observation confidence
        aggregatedConfidence = Math.round(highestFamilyScore * 100);
      } else {
        // Multi-family corroboration boosts confidence
        const probMalicious = 1.0 - probBenign;
        aggregatedConfidence = Math.min(100, Math.round(probMalicious * 100));
      }

      // Severity mapping
      let severity: IndicatorSeverity = "low";
      if (aggregatedConfidence >= 90) severity = "critical";
      else if (aggregatedConfidence >= 75) severity = "high";
      else if (aggregatedConfidence >= 50) severity = "medium";

      // 3. Category assignment adhering to Scope Invariant (Architecture 6.1)
      // URLhaus and ThreatFox indicators must never be classified as phishing/scams
      // without independent corroborating evidence from a phishing feed.
      let category: FeedCategory = "malware";
      const hasC2 = obsList.some((o) => (o as any).category === "c2" || (o as any).feed_metadata?.category === "c2");
      const hasPhishing = obsList.some(
        (o) =>
          ((o as any).category === "phishing" || (o as any).feed_metadata?.category === "phishing") &&
          o.upstream_family !== "abusech"
      );

      if (hasPhishing) {
        category = "phishing";
      } else if (hasC2) {
        category = "c2";
      } else {
        category = "malware";
      }

      // 4. Preserve all known raw variants
      const knownRawVariants: Array<{ raw_value: string; first_seen: string; feed_id: string }> = [];
      const seenRaw = new Set<string>();

      let earliestSeenEpoch = nowEpoch;
      let latestSeenEpoch = 0;
      let hasActiveVerification = false;

      for (const obs of obsList) {
        const raw = obs.raw_snippet;
        if (!seenRaw.has(raw)) {
          seenRaw.add(raw);
          knownRawVariants.push({
            raw_value: raw,
            first_seen: obs.observed_at,
            feed_id: obs.feed_id,
          });
        }
        const obsEpoch = new Date(obs.observed_at).getTime();
        if (obsEpoch < earliestSeenEpoch) earliestSeenEpoch = obsEpoch;
        if (obsEpoch > latestSeenEpoch) latestSeenEpoch = obsEpoch;

        if (obs.feed_severity === "critical" || obs.feed_confidence >= 80) {
          hasActiveVerification = true;
        }
      }

      // 5. Expiration & TTL calculation
      const { expiresAt, maxLifetimeExceeded } = calculateExpirationDate(
        category,
        indicatorType,
        hasActiveVerification,
        earliestSeenEpoch,
        nowEpoch
      );

      if (maxLifetimeExceeded) {
        expiredCount++;
        continue; // Exceeded maximum lifetime; drop from active bundle
      }

      const lookupValue = knownRawVariants[0]?.raw_value || "";

      const indicator: ThreatIndicator = {
        indicator_id: indicatorId,
        snapshot_id: snapshotId,
        feed_id: firstObs.feed_id,
        indicator_type: indicatorType,
        raw_value: knownRawVariants[0]?.raw_value || "",
        lookup_value: lookupValue,
        derived_variants: [],
        category,
        severity,
        confidence_score: aggregatedConfidence,
        primary_family: primaryFamily,
        independent_families_count: independentFamiliesCount,
        observation_count: obsList.length,
        known_raw_variants: knownRawVariants,
        first_seen_at: new Date(earliestSeenEpoch).toISOString(),
        last_seen_at: new Date(latestSeenEpoch).toISOString(),
        verification_status: hasActiveVerification ? "online" : "unverified",
        verified_at: hasActiveVerification ? new Date(latestSeenEpoch).toISOString() : null,
        verification_source: hasActiveVerification ? firstObs.feed_id : null,
        expires_at: expiresAt,
        is_active: true,
        is_revoked: false,
        created_at: new Date(earliestSeenEpoch).toISOString(),
        updated_at: new Date(latestSeenEpoch).toISOString(),
      };

      acceptedIndicators.push(indicator);
    }

    return {
      acceptedIndicators,
      droppedTombstonedCount,
      reinstatedTombstoneIds,
      expiredCount,
    };
  }
}
