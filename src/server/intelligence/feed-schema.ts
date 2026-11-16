import { z } from "zod";
import crypto from "node:crypto";
import { domainToASCII, domainToUnicode } from "node:url";
import type {
  FeedSource,
  FeedLock,
  FeedCheckpoint,
  FeedSnapshot,
  StagedRecord,
  ThreatIndicator,
  IndicatorObservation,
  RevocationTombstone,
  VulnerabilityRecord,
  IndicatorType,
  FeedCategory,
  IndicatorSeverity,
} from "./feed-types";

/* ------------------------------------------------------------------ */
/* Zod Validation Schemas                                              */
/* ------------------------------------------------------------------ */

export const feedIdSchema = z
  .string()
  .min(2)
  .max(64)
  .regex(/^[a-z0-9_-]+$/, "Feed ID must be lowercase alphanumeric with hyphens or underscores (no colons)");

export const hex64Schema = z
  .string()
  .length(64)
  .regex(/^[a-f0-9]{64}$/i, "Must be a 64-character hex string");

export const feedCategorySchema = z.enum(["malware", "c2", "phishing", "scam", "vulnerability"]);
export const feedFormatSchema = z.enum(["csv", "json", "text", "stix2"]);
export const feedHealthStatusSchema = z.enum(["healthy", "degraded", "failing", "disabled"]);
export const indicatorTypeSchema = z.enum([
  "url",
  "domain",
  "ip",
  "keyword",
  "sha256",
  "sha1",
  "md5",
  "certificate_fingerprint",
  "ja3_fingerprint",
]);
export const indicatorSeveritySchema = z.enum(["low", "medium", "high", "critical"]);
export const snapshotStatusSchema = z.enum(["staging", "validating", "validated", "promoted", "failed", "pruned"]);
export const tombstoneReasonSchema = z.enum(["false_positive", "remediated", "legal_order"]);

export const feedSourceSchema = z.object({
  id: feedIdSchema,
  name: z.string().min(2).max(128),
  description: z.string().max(512),
  category: feedCategorySchema,
  format: feedFormatSchema,
  url: z.string().url(),
  homepage_url: z.string().url(),
  license: z.string().min(2).max(128),
  attribution: z.string().min(2).max(256),
  upstream_family: z.string().min(2).max(64),
  update_interval_hours: z.number().int().min(1).max(168),
  reliability_score: z.number().min(0).max(1),
  sample_count: z.number().int().min(0),
  is_probationary: z.boolean(),
  enabled: z.boolean(),
  active_snapshot_id: hex64Schema.nullable(),
  last_attempt_at: z.string().datetime().nullable(),
  last_success_at: z.string().datetime().nullable(),
  last_etag: z.string().nullable(),
  last_modified_header: z.string().nullable(),
  consecutive_failures: z.number().int().min(0),
  health_status: feedHealthStatusSchema,
  created_at: z.string().datetime(),
  updated_at: z.string().datetime(),
});

export const feedLockSchema = z.object({
  feed_id: feedIdSchema,
  locked_by: z.string().min(2).max(128),
  lock_generation: z.number().int().min(1),
  acquired_at: z.string().datetime(),
  heartbeat_at: z.string().datetime(),
  expires_at_ms: z.number().int().positive(),
});

export const feedCheckpointSchema = z.object({
  feed_id: feedIdSchema,
  snapshot_id: hex64Schema,
  lock_generation: z.number().int().min(1),
  last_processed_line: z.number().int().min(0),
  records_processed: z.number().int().min(0),
  updated_at: z.string().datetime(),
});

export const feedSnapshotSchema = z.object({
  snapshot_id: hex64Schema,
  feed_id: feedIdSchema,
  created_at: z.string().datetime(),
  status: snapshotStatusSchema,
  total_records: z.number().int().min(0),
  malformed_records: z.number().int().min(0),
  sha256: hex64Schema,
  byte_size: z.number().int().nonnegative(),
  error_message: z.string().nullable().optional(),
  promoted_at: z.string().datetime().nullable().optional(),
  pruned_at: z.string().datetime().nullable().optional(),
});

export const stagedRecordSchema = z.object({
  source_record_id: hex64Schema,
  snapshot_id: hex64Schema,
  feed_id: feedIdSchema,
  indicator_type: indicatorTypeSchema,
  raw_indicator: z.string().min(1).max(4096),
  lookup_value: z.string().min(1).max(4096),
  feed_severity: indicatorSeveritySchema,
  feed_confidence: z.number().min(0).max(100),
  feed_metadata: z.record(z.unknown()),
  staged_at: z.string().datetime(),
});

export const threatIndicatorSchema = z.object({
  indicator_id: hex64Schema,
  snapshot_id: hex64Schema,
  feed_id: feedIdSchema,
  indicator_type: indicatorTypeSchema,
  raw_value: z.string().min(1).max(4096),
  lookup_value: z.string().min(1).max(4096),
  derived_variants: z.array(
    z.object({
      type: z.enum(["path_variant", "stripped_analytics", "subdomain_variant"]),
      value: z.string(),
      method: z.string(),
    })
  ),
  unicode_domain: z.string().nullable().optional(),
  punycode_domain: z.string().nullable().optional(),
  category: feedCategorySchema,
  severity: indicatorSeveritySchema,
  confidence_score: z.number().min(0).max(100),
  primary_family: z.string().min(2).max(64),
  independent_families_count: z.number().int().min(1),
  observation_count: z.number().int().min(1),
  known_raw_variants: z.array(
    z.object({
      raw_value: z.string(),
      first_seen: z.string(),
      feed_id: z.string(),
    })
  ),
  first_seen_at: z.string().datetime(),
  last_seen_at: z.string().datetime(),
  verification_status: z.enum(["online", "accessible", "unverified"]),
  verified_at: z.string().datetime().nullable(),
  verification_source: z.string().nullable(),
  expires_at: z.string().datetime(),
  is_active: z.boolean(),
  is_revoked: z.boolean(),
  revocation_reason: z.string().nullable().optional(),
  created_at: z.string().datetime(),
  updated_at: z.string().datetime(),
});

export const indicatorObservationSchema = z.object({
  observation_id: hex64Schema,
  indicator_id: hex64Schema,
  feed_id: feedIdSchema,
  upstream_family: z.string().min(2).max(64),
  observed_at: z.string().datetime(),
  feed_severity: indicatorSeveritySchema,
  feed_confidence: z.number().min(0).max(100),
  source_record_id: hex64Schema,
  snapshot_id: hex64Schema,
  raw_snippet: z.string().max(2048).optional(),
});

export const revocationTombstoneSchema = z.object({
  indicator_id: z.string().length(64),
  lookup_value: z.string().min(1).max(4096),
  indicator_type: indicatorTypeSchema,
  revoked_at: z.string().datetime(),
  cooldown_expires_at: z.string().datetime(),
  reason: tombstoneReasonSchema,
  audit_notes: z.string().min(5).max(1024),
  reinstated_at: z.string().datetime().nullable(),
  reinstatement_audit: z.string().nullable(),
});

export const vulnerabilityRecordSchema = z.object({
  cve_id: z.string().regex(/^CVE-\d{4}-\d{4,}$/, "Invalid CVE format"),
  vendor_project: z.string().min(1).max(128),
  product: z.string().min(1).max(128),
  vulnerability_name: z.string().min(1).max(256),
  date_added: z.string(),
  short_description: z.string().max(2048),
  required_action: z.string().max(1024),
  due_date: z.string(),
  known_ransomware_campaign_use: z.boolean(),
  notes: z.string().optional(),
});

/* ------------------------------------------------------------------ */
/* Deterministic ID Generators (SHA-256)                               */
/* ------------------------------------------------------------------ */

export function sha256Hex(content: string | Uint8Array): string {
  const hash = crypto.createHash("sha256");
  hash.update(content);
  return hash.digest("hex");
}

export function generateSourceRecordId(feedId: string, snapshotId: string, rawString: string): string {
  if (feedId.includes(":")) {
    throw new Error(`Feed ID cannot contain colon delimiters: '${feedId}'`);
  }
  if (!/^[a-f0-9]{64}$/i.test(snapshotId)) {
    throw new Error(`Invalid snapshot_id format (must be 64-char hex string): '${snapshotId}'`);
  }
  return sha256Hex(`${feedId.toLowerCase()}:${snapshotId}:${rawString}`);
}

export function generateObservationId(feedId: string, indicatorId: string, snapshotId: string): string {
  if (feedId.includes(":")) {
    throw new Error(`Feed ID cannot contain colon delimiters: '${feedId}'`);
  }
  if (!/^[a-f0-9]{64}$/i.test(indicatorId)) {
    throw new Error(`Invalid indicator_id format: '${indicatorId}'`);
  }
  if (!/^[a-f0-9]{64}$/i.test(snapshotId)) {
    throw new Error(`Invalid snapshot_id format: '${snapshotId}'`);
  }
  return sha256Hex(`${feedId.toLowerCase()}:${indicatorId}:${snapshotId}`);
}

export function generateIndicatorId(indicatorType: IndicatorType, lookupValue: string): string {
  return sha256Hex(`${indicatorType}:${lookupValue}`);
}

export function generateTombstoneId(indicatorType: IndicatorType, lookupValue: string): string {
  return generateIndicatorId(indicatorType, lookupValue);
}

export function generateSnapshotId(feedId: string, payloadBytes: Uint8Array): string {
  if (feedId.includes(":")) {
    throw new Error(`Feed ID cannot contain colon delimiters: '${feedId}'`);
  }
  const payloadHash = sha256Hex(payloadBytes);
  return sha256Hex(`${feedId.toLowerCase()}:${payloadHash}`);
}

/* ------------------------------------------------------------------ */
/* Conservative URL Normalization (Exact Query & Case Preservation)   */
/* ------------------------------------------------------------------ */

/**
 * Computes the conservative `lookup_value` matching key.
 *
 * Requirements:
 * 1. Lowercase ONLY scheme and hostname.
 * 2. Preserve path case, repeated slashes, and percent-encoded reserved characters.
 * 3. Strip trailing anchor fragment (#...).
 * 4. PRESERVE query parameter order, duplicate keys, and values verbatim.
 */
export function computeLookupValue(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return "";

  // Strip fragment (#...)
  const hashIndex = trimmed.indexOf("#");
  const withoutFragment = hashIndex >= 0 ? trimmed.substring(0, hashIndex) : trimmed;

  try {
    // Parse using standard URL constructor
    const parsed = new URL(withoutFragment.includes("://") ? withoutFragment : `http://${withoutFragment}`);

    const scheme = parsed.protocol.toLowerCase();
    const host = parsed.hostname.toLowerCase();
    const port = parsed.port && !["80", "443"].includes(parsed.port) ? `:${parsed.port}` : "";

    // Preserve original path verbatim from the input string (avoiding URL constructor decoding)
    let originalPathAndQuery = withoutFragment;
    const protoIndex = originalPathAndQuery.indexOf("://");
    if (protoIndex >= 0) {
      originalPathAndQuery = originalPathAndQuery.substring(protoIndex + 3);
    }
    const slashIndex = originalPathAndQuery.indexOf("/");
    const questionIndex = originalPathAndQuery.indexOf("?");

    let pathPart = "/";
    let queryPart = "";

    if (slashIndex >= 0) {
      if (questionIndex >= 0 && questionIndex > slashIndex) {
        pathPart = originalPathAndQuery.substring(slashIndex, questionIndex);
        queryPart = originalPathAndQuery.substring(questionIndex);
      } else {
        pathPart = originalPathAndQuery.substring(slashIndex);
      }
    } else if (questionIndex >= 0) {
      pathPart = "/";
      queryPart = originalPathAndQuery.substring(questionIndex);
    }

    return `${scheme}//${host}${port}${pathPart}${queryPart}`;
  } catch {
    // Fallback if URL parsing fails
    return withoutFragment;
  }
}

/* ------------------------------------------------------------------ */
/* IDNA2008 & Unicode UTS #39 Confusables Mapping                     */
/* ------------------------------------------------------------------ */

/**
 * Canonicalizes an internationalized domain name using IDNA2008 (tr46).
 */
export function canonicalizeDomain(domain: string): {
  unicode: string;
  punycode: string;
  isValid: boolean;
  error?: string;
} {
  const clean = domain.trim().toLowerCase().replace(/\.$/, "");
  if (!clean) {
    return { unicode: "", punycode: "", isValid: false, error: "Empty domain" };
  }

  // Label length checks (RFC 5891)
  const labels = clean.split(".");
  for (const label of labels) {
    if (label.length === 0) {
      return { unicode: "", punycode: "", isValid: false, error: "Empty label in domain" };
    }
    if (label.length > 63) {
      return { unicode: "", punycode: "", isValid: false, error: "Label exceeds 63 characters" };
    }
    if (label.startsWith("-") || label.endsWith("-")) {
      return { unicode: "", punycode: "", isValid: false, error: "Label starts or ends with hyphen" };
    }
    if (label.length >= 4 && label.slice(2, 4) === "--" && !label.startsWith("xn--")) {
      return { unicode: "", punycode: "", isValid: false, error: "Invalid consecutive hyphens in positions 3-4" };
    }
  }

  try {
    let punycode = "";
    if (typeof domainToASCII === "function") {
      punycode = domainToASCII(clean);
    } else {
      // In browser/worker runtimes, use the WHATWG URL constructor
      const parsed = new URL(`http://${clean}`);
      punycode = parsed.hostname;
    }

    if (!punycode) {
      return { unicode: clean, punycode: clean, isValid: false, error: "Failed to convert domain to Punycode" };
    }

    let unicode = clean;
    if (typeof domainToUnicode === "function") {
      unicode = domainToUnicode(punycode);
    } else {
      // In browser environments without domainToUnicode, preserve clean string or Punycode
      unicode = clean;
    }

    return { unicode, punycode, isValid: true };
  } catch (err: any) {
    return { unicode: clean, punycode: clean, isValid: false, error: err?.message || String(err) };
  }
}

/**
 * Detects whether a domain label contains mixed scripts (e.g. Latin mixed with Cyrillic or Greek).
 * Mixed-script labels are strongly indicative of homoglyph spoofing attempts.
 */
export function hasMixedScripts(label: string): boolean {
  const hasLatin = /\p{Script=Latin}/u.test(label);
  const hasCyrillic = /\p{Script=Cyrillic}/u.test(label);
  const hasGreek = /\p{Script=Greek}/u.test(label);
  const scriptCount = (hasLatin ? 1 : 0) + (hasCyrillic ? 1 : 0) + (hasGreek ? 1 : 0);
  return scriptCount > 1;
}

/**
 * PARTIAL Unicode UTS #39 Confusable Prototype Mapping Table.
 *
 * IMPORTANT LIMITATION NOTICE:
 * This table is a CURATED PARTIAL PROTOTYPE containing 22 high-risk Cyrillic and Greek
 * homoglyphs targeting ASCII Latin characters. It does NOT constitute a complete Unicode
 * UTS #39 implementation. Full UTS #39 support requires integrating the official
 * Unicode Consortium `confusables.txt` table (>3,000 mappings) and Identifier_Status
 * algorithms, which is slated for `src/lib/detector/confusables.ts`.
 */
const CONFUSABLE_PROTOTYPES: Record<string, string> = {
  // Cyrillic small letters
  "\u0430": "a", // а
  "\u0441": "c", // с
  "\u0434": "d", // д
  "\u0435": "e", // е
  "\u04bb": "h", // һ
  "\u0456": "i", // і
  "\u0458": "j", // ј
  "\u043a": "k", // к
  "\u043e": "o", // о
  "\u0440": "p", // р
  "\u0455": "s", // ѕ
  "\u0445": "x", // х
  "\u0443": "y", // у
  // Greek small letters
  "\u03b1": "a", // α
  "\u03b5": "e", // ε
  "\u03b9": "i", // ι
  "\u03bf": "o", // ο
  "\u03c1": "p", // ρ
  "\u03c5": "u", // υ
  "\u03bd": "v", // ν
  "\u03c9": "w", // ω
  "\u03c7": "x", // χ
};

/**
 * Computes the confusable skeleton string per Unicode UTS #39.
 */
export function computeDomainSkeleton(domain: string): string {
  const { unicode } = canonicalizeDomain(domain);
  let skeleton = "";
  for (const char of unicode) {
    skeleton += CONFUSABLE_PROTOTYPES[char] || char;
  }
  return skeleton.toLowerCase();
}

export interface ConfusableAnalysisResult {
  isLookalike: boolean;
  hasMixedScript: boolean;
  verdict: "suspicious_lookalike" | "benign";
  reason?: string;
}

/**
 * Detailed confusable character analysis.
 *
 * CRITICAL SAFETY INVARIANT:
 * Confusable detection alone NEVER establishes a malicious verdict.
 * It produces a visual inspection warning flag ("suspicious_lookalike"), NEVER a block.
 */
export function analyzeConfusableLookalike(
  candidateDomain: string,
  targetDomain: string
): ConfusableAnalysisResult {
  const candNorm = candidateDomain.trim().toLowerCase().replace(/\.$/, "");
  const targetNorm = targetDomain.trim().toLowerCase().replace(/\.$/, "");

  if (candNorm === targetNorm) {
    return { isLookalike: false, hasMixedScript: false, verdict: "benign" };
  }

  const candLabels = candNorm.split(".");
  const hasMixed = candLabels.some((lbl) => hasMixedScripts(lbl));

  const candSkeleton = computeDomainSkeleton(candNorm);
  const targetSkeleton = computeDomainSkeleton(targetNorm);

  if (candSkeleton === targetSkeleton && candNorm !== targetNorm) {
    return {
      isLookalike: true,
      hasMixedScript: hasMixed,
      verdict: "suspicious_lookalike",
      reason: hasMixed
        ? `Mixed-script homoglyph detected targeting '${targetNorm}'`
        : `Confusable character substitution skeleton matches '${targetNorm}'`,
    };
  }

  return { isLookalike: false, hasMixedScript: hasMixed, verdict: "benign" };
}

/**
 * Detects if a domain is a confusable lookalike targeting a protected target domain.
 * NOTE: Confusable detection alone NEVER establishes maliciousness.
 */
export function isConfusableLookalike(candidateDomain: string, targetDomain: string): boolean {
  return analyzeConfusableLookalike(candidateDomain, targetDomain).isLookalike;
}

/* ------------------------------------------------------------------ */
/* Concurrency & Fencing Validation Functions                         */
/* ------------------------------------------------------------------ */

/**
 * Validates a worker's lock generation token and lease against current lock record.
 * Fencing generations are the authoritative mathematical guarantee against stale writes.
 */
export function validateFencingGeneration(
  currentLock: FeedLock | null,
  workerGeneration: number,
  nowMs: number = Date.now()
): { valid: true } | { valid: false; reason: string } {
  if (!currentLock) {
    return { valid: false, reason: "Lock document does not exist" };
  }

  // Primary Fencing Invariant: generation must match exactly
  if (currentLock.lock_generation !== workerGeneration) {
    return {
      valid: false,
      reason: `Stale fencing token: worker generation ${workerGeneration} !== current active generation ${currentLock.lock_generation}`,
    };
  }

  // Lease Expiry Check (opportunistic safety abort)
  if (nowMs >= currentLock.expires_at_ms) {
    return {
      valid: false,
      reason: `Worker lease expired at ${currentLock.expires_at_ms} (current time: ${nowMs})`,
    };
  }

  return { valid: true };
}

/**
 * Evaluates whether an obsolete feed snapshot can be safely pruned.
 * Invariant: Active snapshot is NEVER pruned.
 */
export function canPruneSnapshot(
  snapshot: FeedSnapshot,
  activeSnapshotId: string | null,
  gracePeriodMs: number = 24 * 60 * 60 * 1000, // 24 hours default
  nowMs: number = Date.now()
): boolean {
  // 1. NEVER prune the currently active promoted snapshot
  if (snapshot.snapshot_id === activeSnapshotId) {
    return false;
  }

  // 2. Failed or abandoned snapshots older than 1 hour can be pruned immediately
  if (snapshot.status === "failed") {
    const createdMs = new Date(snapshot.created_at).getTime();
    return nowMs - createdMs > 60 * 60 * 1000;
  }

  // 3. Previously promoted snapshots must satisfy the grace period before pruning
  if (snapshot.status === "promoted" && snapshot.promoted_at) {
    const promotedMs = new Date(snapshot.promoted_at).getTime();
    return nowMs - promotedMs > gracePeriodMs;
  }

  return false;
}

/* ------------------------------------------------------------------ */
/* Source Reliability Calculator (N >= 100 Sample Gate)                */
/* ------------------------------------------------------------------ */

export const MIN_RELIABLE_SAMPLE_SIZE = 100;
export const PROBATIONARY_RELIABILITY_BASELINE = 0.5;

export function calculateSourceReliability(
  truePositives: number,
  falsePositives: number
): {
  score: number;
  sampleCount: number;
  isProbationary: boolean;
} {
  const sampleCount = Math.max(0, truePositives + falsePositives);
  if (sampleCount < MIN_RELIABLE_SAMPLE_SIZE) {
    return {
      score: PROBATIONARY_RELIABILITY_BASELINE,
      sampleCount,
      isProbationary: true,
    };
  }

  const precision = sampleCount > 0 ? truePositives / sampleCount : 0;
  return {
    score: Math.min(1.0, Math.max(0.0, Number(precision.toFixed(4)))),
    sampleCount,
    isProbationary: false,
  };
}

/**
 * Evaluates whether a candidate snapshot is the currently active, authoritative snapshot.
 *
 * Invariant: The active snapshot pointer in `feed_registry/{feed_id}.active_snapshot_id`
 * is the single source of truth. Unpromoted, staged, or obsolete snapshots are never authoritative.
 */
export function isSnapshotAuthoritative(
  activeSnapshotId: string | null | undefined,
  candidateSnapshotId: string
): boolean {
  if (!activeSnapshotId || !candidateSnapshotId) {
    return false;
  }
  return activeSnapshotId === candidateSnapshotId;
}

/* ------------------------------------------------------------------ */
/* Hash, Fingerprint, and IP Normalization Helpers                     */
/* ------------------------------------------------------------------ */

/**
 * Normalizes cryptographic file hashes (MD5, SHA1, SHA256).
 * Strips whitespace, lowers case, verifies valid hex length.
 */
export function normalizeHash(hash: string): { hash: string; type: "md5" | "sha1" | "sha256" } | null {
  const clean = hash.trim().toLowerCase().replace(/[^a-f0-9]/g, "");
  if (clean.length === 32) return { hash: clean, type: "md5" };
  if (clean.length === 40) return { hash: clean, type: "sha1" };
  if (clean.length === 64) return { hash: clean, type: "sha256" };
  return null;
}

/**
 * Normalizes an SSL/TLS certificate SHA1 fingerprint.
 * Strips colons, spaces, lowers case, verifies 40-character hex.
 */
export function normalizeCertificateFingerprint(raw: string): string | null {
  const clean = raw.trim().toLowerCase().replace(/[:\s-]/g, "");
  if (/^[a-f0-9]{40}$/.test(clean)) {
    return clean;
  }
  return null;
}

/**
 * Normalizes a JA3 TLS client fingerprint (32-character MD5 hex).
 */
export function normalizeJa3(raw: string): string | null {
  const clean = raw.trim().toLowerCase().replace(/[^a-f0-9]/g, "");
  if (/^[a-f0-9]{32}$/.test(clean)) {
    return clean;
  }
  return null;
}

/**
 * Checks whether an IP address is an RFC 1918 private, loopback, or non-routable address.
 * Threat feeds should not convict private local network addresses.
 */
export function isPrivateIp(ip: string): boolean {
  const trimmed = ip.trim().toLowerCase();
  const clean = trimmed.replace(/^\[|\]$/g, "");

  // IPv6 checks
  if (
    clean === "::1" ||
    clean === "::" ||
    clean.startsWith("fe80:") ||
    clean.startsWith("fc00:") ||
    clean.startsWith("fd")
  ) {
    return true;
  }

  // IPv4 checks (strip port if IPv4)
  const ipv4Candidate = clean.includes(":") && !clean.includes("::") ? clean.split(":")[0] : clean;
  const ipv4Parts = ipv4Candidate.split(".").map((p) => parseInt(p, 10));
  if (ipv4Parts.length === 4 && !ipv4Parts.some(isNaN)) {
    const [a, b] = ipv4Parts;
    if (a === 10) return true; // 10.0.0.0/8
    if (a === 127) return true; // 127.0.0.0/8 loopback
    if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12
    if (a === 192 && b === 168) return true; // 192.168.0.0/16
    if (a === 169 && b === 254) return true; // 169.254.0.0/16 link-local
    if (a === 0 || a >= 224) return true; // 0.0.0.0/8, multicast/reserved
    return false;
  }

  return false;
}

