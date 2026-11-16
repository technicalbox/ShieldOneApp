/**
 * ShieldOne Canonical Threat Indicator Lookup Service (Phase 7)
 *
 * Implements the authoritative `lookupIndicator` interface for the ShieldOne
 * threat detection pipeline.
 *
 * Evaluates candidate indicators against the active, promoted threat database
 * with strict integrity gates:
 * 1. Conservative normalization across all indicator types (URL, domain, IP, hash, cert)
 * 2. Revocation tombstone filtering (false-positive protection)
 * 3. Temporal expiration check (prevents expired indicators from generating blocks)
 * 4. Multi-feed provenance & attribution deduplication
 * 5. Explainable threat evidence preventing AI downgrades of verified indicators
 */

import type { IFeedStorage } from "./feed-storage";
import { sharedFeedStorage } from "./feed-service";
import type {
  ThreatIndicator,
  IndicatorType,
  FeedCategory,
  IndicatorSeverity,
} from "./feed-types";
import {
  computeLookupValue,
  canonicalizeDomain,
  normalizeHash,
  normalizeCertificateFingerprint,
  normalizeJa3,
  isPrivateIp,
} from "./feed-schema";

export interface IndicatorLookupResult {
  matched: boolean;
  indicatorType: IndicatorType | null;
  threatCategory: FeedCategory | null;
  severity: IndicatorSeverity | null;
  confidence: number | null;
  sourceAttribution: string[];
  firstSeen: string | null;
  lastSeen: string | null;
  expiresAt: string | null;
  isExpired: boolean;
  explanation: string;
  rawIndicator: string | null;
  matchedIndicator: ThreatIndicator | null;
}

const SEVERITY_RANK: Record<IndicatorSeverity, number> = {
  critical: 4,
  high: 3,
  medium: 2,
  low: 1,
};

/**
 * Derives candidate lookup keys based on indicator value and type.
 */
export function deriveCandidateKeys(value: string, explicitType?: IndicatorType): {
  type: IndicatorType;
  keys: string[];
} {
  const trimmed = value.trim();

  // 1. URL detection
  if (explicitType === "url" || trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    const keys: string[] = [];
    const lookup = computeLookupValue(trimmed);
    if (lookup) keys.push(lookup);

    try {
      const parsed = new URL(trimmed.includes("://") ? trimmed : `http://${trimmed}`);
      const domain = parsed.hostname.toLowerCase();
      const canon = canonicalizeDomain(domain);
      if (canon.isValid) {
        if (canon.punycode) keys.push(canon.punycode);
        if (canon.unicode && canon.unicode !== canon.punycode) keys.push(canon.unicode);
      }
    } catch {
      // ignore parse errors
    }
    return { type: "url", keys };
  }

  // 2. Certificate SHA1 Fingerprint (checked before bare hash if explicitly specified or colon-formatted)
  if (explicitType === "certificate_fingerprint" || (trimmed.includes(":") && trimmed.replace(/[: -]/g, "").length === 40)) {
    const norm = normalizeCertificateFingerprint(trimmed);
    if (norm) return { type: "certificate_fingerprint", keys: [norm] };
  }

  // 3. JA3 Fingerprint
  if (explicitType === "ja3_fingerprint") {
    const norm = normalizeJa3(trimmed);
    if (norm) return { type: "ja3_fingerprint", keys: [norm] };
  }

  // 4. Hash detection (SHA256, SHA1, MD5)
  if (explicitType === "sha256" || explicitType === "sha1" || explicitType === "md5" || /^[a-f0-9]{32,64}$/i.test(trimmed)) {
    const norm = normalizeHash(trimmed);
    if (norm) {
      return { type: explicitType || norm.type, keys: [norm.hash] };
    }
  }

  // 5. IP Address
  if (explicitType === "ip" || /^(\d{1,3}\.){3}\d{1,3}$/.test(trimmed) || trimmed.includes(":")) {
    const cleanIp = trimmed.split(":")[0].toLowerCase();
    if (!isPrivateIp(cleanIp)) {
      return { type: "ip", keys: [cleanIp] };
    }
    return { type: "ip", keys: [] };
  }

  // 6. Domain
  const canon = canonicalizeDomain(trimmed);
  if (canon.isValid) {
    const keys = [canon.punycode];
    if (canon.unicode && canon.unicode !== canon.punycode) keys.push(canon.unicode);
    return { type: "domain", keys };
  }

  return { type: explicitType || "keyword", keys: [trimmed.toLowerCase()] };
}

/**
 * Authoritative indicator lookup against the active threat database.
 */
export async function lookupIndicator(
  value: string,
  indicatorType?: IndicatorType,
  storage: IFeedStorage = sharedFeedStorage
): Promise<IndicatorLookupResult> {
  const notFoundResult: IndicatorLookupResult = {
    matched: false,
    indicatorType: null,
    threatCategory: null,
    severity: null,
    confidence: null,
    sourceAttribution: [],
    firstSeen: null,
    lastSeen: null,
    expiresAt: null,
    isExpired: false,
    explanation: "Indicator not found in active threat intelligence database.",
    rawIndicator: value,
    matchedIndicator: null,
  };

  if (!value || !value.trim()) return notFoundResult;

  const { type: derivedType, keys } = deriveCandidateKeys(value, indicatorType);
  if (keys.length === 0) return notFoundResult;

  // Retrieve active matches
  const matches = await storage.findMatchingActiveIndicators(keys);
  if (!matches || matches.length === 0) return notFoundResult;

  // Retrieve tombstones to protect against false positives
  const tombstones = await storage.getTombstones();
  const tombstonedSet = new Set(tombstones.map((t) => t.lookup_value.toLowerCase().trim()));

  const now = Date.now();
  const validActiveMatches: ThreatIndicator[] = [];
  const expiredMatches: ThreatIndicator[] = [];

  for (const match of matches) {
    // Check tombstone
    if (match.is_revoked || tombstonedSet.has(match.lookup_value.toLowerCase().trim())) {
      continue; // Filtered: indicator was explicitly revoked as a false positive
    }

    // Check expiration (User Safeguard 3)
    const expiresMs = new Date(match.expires_at).getTime();
    if (!isNaN(expiresMs) && expiresMs <= now) {
      expiredMatches.push(match);
      continue;
    }

    validActiveMatches.push(match);
  }

  // If only expired matches found
  if (validActiveMatches.length === 0 && expiredMatches.length > 0) {
    const exp = expiredMatches[0];
    return {
      matched: false,
      indicatorType: exp.indicator_type,
      threatCategory: exp.category,
      severity: exp.severity,
      confidence: exp.confidence_score,
      sourceAttribution: Array.from(new Set(expiredMatches.map((m) => m.feed_id))),
      firstSeen: exp.first_seen_at,
      lastSeen: exp.last_seen_at,
      expiresAt: exp.expires_at,
      isExpired: true,
      explanation: `Indicator was previously associated with ${exp.category} (${exp.feed_id}) but is now expired.`,
      rawIndicator: value,
      matchedIndicator: exp,
    };
  }

  if (validActiveMatches.length === 0) {
    return notFoundResult;
  }

  // Prioritize match with highest severity, then highest confidence
  validActiveMatches.sort((a, b) => {
    const sevDiff = (SEVERITY_RANK[b.severity] || 0) - (SEVERITY_RANK[a.severity] || 0);
    if (sevDiff !== 0) return sevDiff;
    return b.confidence_score - a.confidence_score;
  });

  const bestMatch = validActiveMatches[0];
  const allAttributions = Array.from(new Set(validActiveMatches.map((m) => m.feed_id)));

  const explanation = `Verified active ${bestMatch.category.toUpperCase()} indicator confirmed by ${allAttributions.join(", ")} (Confidence: ${bestMatch.confidence_score}%).`;

  return {
    matched: true,
    indicatorType: bestMatch.indicator_type,
    threatCategory: bestMatch.category,
    severity: bestMatch.severity,
    confidence: bestMatch.confidence_score,
    sourceAttribution: allAttributions,
    firstSeen: bestMatch.first_seen_at,
    lastSeen: bestMatch.last_seen_at,
    expiresAt: bestMatch.expires_at,
    isExpired: false,
    explanation,
    rawIndicator: value,
    matchedIndicator: bestMatch,
  };
}
