import crypto from "crypto";
import { sanitizePii } from "../../lib/detector";
import { logScanDiagnostic } from "./observability";
import { checkSuspiciousTld } from "../intelligence/db";
import { evaluateUrlSecurity } from "./decision";
import { sharedFeedStorage } from "../intelligence/feed-service";
import type { ThreatIndicator, RevocationTombstone } from "../intelligence/feed-types";
import { computeLookupValue, canonicalizeDomain } from "../intelligence/feed-schema";

export function generateHash(input: string): string {
  return crypto.createHash("sha256").update(input).digest("hex");
}

/**
 * Cache TTL: 6 hours.
 *
 * ARCHITECTURAL SPECIFICATION:
 * Process-local in-memory LRU cache serves as a transient performance optimization.
 * The source of truth for threat intelligence is the persistent Firestore-backed feed storage.
 * Cached safe verdicts are strictly verified against the currently promoted active threat snapshot
 * before being returned to clients.
 */
export const SERVER_CACHE_TTL_MS = 6 * 60 * 60 * 1000;
export const MAX_MEMORY_CACHE_ENTRIES = 1000;

export interface CacheKeyParams {
  inputType: string;
  url?: string | null;
  text?: string | null;
  imageDataUrl?: string | null;
}

const SENSITIVE_QUERY_PATTERNS = [
  "token",
  "access_token",
  "refresh_token",
  "session",
  "sessionid",
  "session_id",
  "jwt",
  "auth",
  "code",
  "otp",
  "pin",
  "key",
  "secret",
  "password",
  "pwd",
  "pass",
  "sig",
  "signature",
  "user",
  "username",
  "email",
  "phone",
];

const TRACKING_PARAMS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "fbclid",
  "gclid",
  "msclkid",
  "dclid",
  "ref",
  "source",
  "trk",
];

const SENSITIVE_PATH_KEYWORDS = [
  "reset",
  "reset-password",
  "password-reset",
  "verify",
  "verification",
  "confirm",
  "confirmation",
  "activate",
  "activation",
  "token",
  "auth",
  "magic-link",
  "session",
];

const TOKEN_SEGMENT_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$|^[0-9a-zA-Z_-]{20,}$|^[0-9a-fA-F]{16,}$/;

/**
 * Sanitizes URLs before cache storage.
 *
 * Guarantees:
 * 1. Username/password credentials are stripped.
 * 2. Sensitive query parameters (tokens, auth, sessions, keys, passwords) are stripped.
 * 3. Marketing/tracking parameters (utm_*, fbclid, gclid) are stripped.
 * 4. URL fragments are removed.
 * 5. Path segments containing one-time reset tokens, confirmation UUIDs, or embedded credentials
 *    are redacted without destroying legitimate threat paths (/login, /banking, /download/payload.exe).
 * 6. Returns null if a URL is malformed or cannot be safely sanitized.
 */
export function cleanUrlForStorage(rawUrl: string): string | null {
  if (!rawUrl || typeof rawUrl !== "string") return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  let parsed: URL;
  try {
    parsed = new URL(trimmed.startsWith("http://") || trimmed.startsWith("https://") ? trimmed : `https://${trimmed}`);
  } catch {
    return null;
  }

  // 1. Strip embedded userinfo credentials
  parsed.username = "";
  parsed.password = "";

  // 2. Strip fragment
  parsed.hash = "";

  // 3. Strip sensitive & tracking query parameters
  for (const key of Array.from(parsed.searchParams.keys())) {
    const lower = key.toLowerCase();
    if (
      TRACKING_PARAMS.includes(lower) ||
      lower.startsWith("utm_") ||
      SENSITIVE_QUERY_PATTERNS.some((p) => lower.includes(p))
    ) {
      parsed.searchParams.delete(key);
    }
  }

  // 4. Inspect path segments for reset/auth tokens and embedded credentials
  const segments = parsed.pathname.split("/").filter(Boolean);
  const cleanSegments: string[] = [];

  for (let i = 0; i < segments.length; i++) {
    const segment = segments[i];
    const prevSegment = i > 0 ? segments[i - 1].toLowerCase() : "";

    // Embedded email in path
    if (/@|%40/i.test(segment)) {
      cleanSegments.push("[redacted_email]");
      continue;
    }

    // Embedded credentials in path (user:pass)
    if (/:/.test(segment) && segment.length > 5) {
      cleanSegments.push("[redacted_cred]");
      continue;
    }

    // Token following sensitive keyword (e.g. /reset-password/<token>)
    if (SENSITIVE_PATH_KEYWORDS.includes(prevSegment) && TOKEN_SEGMENT_REGEX.test(segment)) {
      cleanSegments.push("[redacted_token]");
      continue;
    }

    // Standalone UUID or long high-entropy token in path
    if (TOKEN_SEGMENT_REGEX.test(segment) && segment.length >= 24) {
      cleanSegments.push("[redacted_token]");
      continue;
    }

    cleanSegments.push(segment);
  }

  parsed.pathname = "/" + cleanSegments.join("/");
  parsed.pathname = parsed.pathname.replace(/\/+$/, "") || "/";

  return parsed.toString();
}

/**
 * Backward compatibility alias for cleanUrlForStorage.
 */
export function cleanUrlForCacheKey(rawUrl: string): string {
  return cleanUrlForStorage(rawUrl) || rawUrl.split("?")[0].split("#")[0];
}

/**
 * Computes a collision-resistant, privacy-safe cache key.
 *
 * STRICT REQUIREMENT: URL SCANS ONLY.
 * Any non-URL input (text, SMS, email, WhatsApp, image) is REJECTED (returns null).
 * Private messages are never hashed or identified for remote caching.
 */
export function computeScanCacheKey(params: CacheKeyParams): string | null {
  if (!params || params.inputType !== "url" || !params.url) {
    return null; // Explicitly reject text and non-URL scans
  }

  const sanitizedUrl = cleanUrlForStorage(params.url);
  if (!sanitizedUrl) return null;

  return generateHash(`type=url&url=${sanitizedUrl.toLowerCase()}`);
}

/**
 * Sanitizes a scan report before saving to in-memory cache.
 *
 * STRICT GUARANTEES:
 * 1. Supports URLs ONLY. Text reports return null and are never cached.
 * 2. Never caches an unverified temporary error or timeout as "safe".
 * 3. Sanitizes report.url AND report.inputText so sensitive query/path tokens
 *    never exist in cached payloads.
 * 4. Returns null if URL cannot be safely sanitized.
 */
export function sanitizeReportForCache(report: any): any | null {
  if (!report || report.inputType !== "url" || !report.url || !report.verdict) {
    return null; // Reject non-URL or invalid reports
  }

  // RULE: Never cache an unverified temporary error or timeout as "safe"
  if (report.verdict === "safe") {
    const limitations = Array.isArray(report.limitations) ? report.limitations : [];
    const hasFailure = limitations.some((l: string) => {
      const lower = l.toLowerCase();
      return (
        lower.includes("timeout") ||
        lower.includes("unavailable") ||
        lower.includes("failed") ||
        lower.includes("could not load")
      );
    });
    if (hasFailure) {
      return null; // Do not cache false safety
    }
  }

  const cleanUrl = cleanUrlForStorage(report.url);
  if (!cleanUrl) {
    return null; // URL cannot be safely sanitized; refuse to persist
  }

  const sanitized = { ...report };
  sanitized.url = cleanUrl;
  sanitized.inputText = cleanUrl;

  if (Array.isArray(sanitized.evidence)) {
    sanitized.evidence = sanitized.evidence.map((ev: any) => ({
      ...ev,
      quote: ev.quote ? sanitizePii(ev.quote).slice(0, 80) : "",
    }));
  }

  return sanitized;
}

/**
 * Generates bounded candidate lookup keys for exact and hierarchical indicator matching.
 * Covers canonical URLs, query-stripped URLs, storage URLs, hostnames, subdomains,
 * punycode/unicode variations, IPv4/IPv6, and directory path prefixes.
 */
export function getCandidateLookupValues(rawInput: string): string[] {
  if (!rawInput || typeof rawInput !== "string") return [];
  const trimmed = rawInput.trim();
  if (!trimmed) return [];

  const candidates = new Set<string>();

  // 1. Canonical lookup value and raw variations
  const canonRawUrl = computeLookupValue(trimmed).toLowerCase();
  candidates.add(canonRawUrl);
  candidates.add(trimmed.toLowerCase());

  const rawNoFrag = trimmed.split("#")[0].toLowerCase();
  candidates.add(rawNoFrag);
  const rawNoQuery = rawNoFrag.split("?")[0];
  candidates.add(rawNoQuery);

  const cleanStorageUrl = cleanUrlForStorage(trimmed)?.toLowerCase();
  if (cleanStorageUrl) {
    candidates.add(cleanStorageUrl);
  }

  // 2. Parse URL / Hostname
  let parsed: URL | null = null;
  try {
    parsed = new URL(trimmed.includes("://") ? trimmed : `https://${trimmed}`);
  } catch {
    parsed = null;
  }

  if (parsed) {
    const rawHostname = parsed.hostname.toLowerCase();
    const cleanHostname = rawHostname.replace(/^\[|\]$/g, ""); // Strip IPv6 brackets
    candidates.add(cleanHostname);

    // Subdomains: apex and all parent domain levels
    const hostParts = cleanHostname.split(".");
    if (hostParts.length > 2 && !cleanHostname.includes(":")) {
      for (let i = 1; i < hostParts.length - 1; i++) {
        const parentDomain = hostParts.slice(i).join(".");
        candidates.add(parentDomain);
      }
    }

    // Punycode & Unicode
    const canonDomain = canonicalizeDomain(cleanHostname);
    if (canonDomain.isValid) {
      if (canonDomain.punycode) candidates.add(canonDomain.punycode.toLowerCase());
      if (canonDomain.unicode) candidates.add(canonDomain.unicode.toLowerCase());
    }

    // IP without zone index
    if (cleanHostname.includes("%")) {
      candidates.add(cleanHostname.replace(/%[0-9a-zA-Z]+$/, ""));
    }

    // Path prefix candidates (e.g. https://evil.com/malware/)
    if (parsed.pathname && parsed.pathname !== "/") {
      const segments = parsed.pathname.split("/").filter(Boolean);
      let cumulativePath = "";
      for (const seg of segments) {
        cumulativePath += "/" + seg;
        candidates.add(`${parsed.origin}${cumulativePath}/`.toLowerCase());
        candidates.add(`${parsed.origin}${cumulativePath}`.toLowerCase());
      }
    }
  }

  return Array.from(candidates).filter(Boolean);
}

/**
 * Checks an input URL against authoritative active threat intelligence indicators.
 * Used directly by the scan pipeline to convict known threats deterministically.
 */
export async function checkActiveThreatIndicator(
  rawInput: string,
  storageOverride?: any
): Promise<ThreatIndicator | null> {
  if (!rawInput || typeof rawInput !== "string") return null;
  const trimmed = rawInput.trim();
  if (!trimmed) return null;

  try {
    const storage = storageOverride || sharedFeedStorage;
    const candidates = getCandidateLookupValues(trimmed);
    const matches = await storage.findMatchingActiveIndicators(candidates);
    if (!matches || matches.length === 0) return null;

    const tombstones = await storage.getTombstones().catch(() => [] as RevocationTombstone[]);
    const tombstoneSet = new Set(tombstones.map((t: RevocationTombstone) => t.indicator_id));
    const nowMs = Date.now();

    for (const ind of matches) {
      if (ind.expires_at) {
        const expMs = new Date(ind.expires_at).getTime();
        if (!isNaN(expMs) && expMs < nowMs) continue;
      }
      if (tombstoneSet.has(ind.indicator_id)) continue;
      return ind;
    }
    return null;
  } catch (err) {
    console.warn("[ThreatIntel] Failed active threat indicator lookup:", err);
    return null;
  }
}

/**
 * Verifies whether a cached safe report remains valid given the current
 * persistent threat intelligence snapshot.
 *
 * SEPARATION OF CONCERNS (Phase 4):
 * The raw unredacted URL is used transiently in memory for exact threat matching.
 * Cache persistence uses the sanitized URL only.
 *
 * PROTOCOLS SUPPORTED (Phase 3 & Production Bounded Lookup):
 * - URL indicators (canonical lookup match, raw match, prefix match)
 * - Domain and Subdomain indicators (apex & subdomain match)
 * - IPv4 and IPv6 indicators (clean IP match, bracket-stripped)
 * - IDN and Punycode confusable validation
 * - Tombstone and expiration filtering (expired/revoked indicators skipped)
 * - Fail-closed error handling (never assumes safety when storage is unavailable)
 * - Bounded targeted lookups: does not scan 50,000+ indicators into memory.
 */
export async function verifyCachedReportAgainstThreatIntelligence(
  rawInputUrl: string,
  cachedReport: any,
  lookupOverride?: {
    checkSuspiciousTld?: (tld: string) => any;
    checkTrustedDomain?: (host: string) => any;
    getActiveIndicators?: () => Promise<ThreatIndicator[]>;
    findMatchingActiveIndicators?: (candidates: string[]) => Promise<ThreatIndicator[]>;
    getTombstones?: () => Promise<RevocationTombstone[]>;
    simulateDbFailure?: boolean;
  }
): Promise<boolean> {
  if (!cachedReport) return false;

  // Cached threat / suspicious / unknown verdicts already flag caution; legitimate hits
  if (cachedReport.verdict !== "safe") {
    return true;
  }

  // If cached verdict is "safe", verify strictly against current threat intelligence
  try {
    if (lookupOverride?.simulateDbFailure) {
      throw new Error("Threat intelligence database is corrupt or unavailable.");
    }

    if (!rawInputUrl || typeof rawInputUrl !== "string") {
      return false;
    }

    const trimmedInput = rawInputUrl.trim();
    if (!trimmedInput) return false;

    // Canonical raw URL representations for exact threat matching
    const canonRawUrl = computeLookupValue(trimmedInput).toLowerCase();
    const rawNoFrag = trimmedInput.split("#")[0].toLowerCase();
    const rawNoQuery = rawNoFrag.split("?")[0];

    let parsed: URL;
    try {
      parsed = new URL(trimmedInput.includes("://") ? trimmedInput : `https://${trimmedInput}`);
    } catch {
      return false; // Malformed URL
    }

    const rawHostname = parsed.hostname.toLowerCase();
    const cleanHostname = rawHostname.replace(/^\[|\]$/g, ""); // Strip IPv6 brackets
    const canonDomain = canonicalizeDomain(cleanHostname);

    // 1. Check Suspicious TLD
    const parts = cleanHostname.split(".");
    if (parts.length >= 2 && !cleanHostname.includes(":")) {
      const tld = "." + parts[parts.length - 1];
      const checkTldFn = lookupOverride?.checkSuspiciousTld || checkSuspiciousTld;
      const tldMatch = checkTldFn(tld);
      if (tldMatch && (tldMatch.severity === "high" || tldMatch.severity === "critical")) {
        return false; // Contradictory high-risk TLD detected
      }
    }

    // 2. Check evaluateUrlSecurity (IDN, open redirects, executable downloads, credential paths)
    const secCheck = evaluateUrlSecurity(trimmedInput);
    if (!secCheck.isSafeTrusted && secCheck.riskReason) {
      return false; // Security check failed
    }

    // 3. Check active threat indicators from authoritative feed storage using targeted candidate lookups
    const candidates = getCandidateLookupValues(trimmedInput);
    let activeIndicators: ThreatIndicator[];

    if (lookupOverride?.findMatchingActiveIndicators) {
      activeIndicators = await lookupOverride.findMatchingActiveIndicators(candidates);
    } else if (lookupOverride?.getActiveIndicators) {
      // Backward-compatible for unit tests providing mock indicator lists
      const allMock = await lookupOverride.getActiveIndicators();
      const candSet = new Set(candidates.map((c) => c.toLowerCase()));
      activeIndicators = allMock.filter((ind) => {
        const val = (ind.lookup_value || "").toLowerCase().trim();
        return (
          candSet.has(val) ||
          (ind.indicator_type === "domain" && cleanHostname.endsWith("." + val)) ||
          (ind.indicator_type === "url" && (canonRawUrl.startsWith(val) || val.startsWith(canonRawUrl)))
        );
      });
    } else {
      activeIndicators = await sharedFeedStorage.findMatchingActiveIndicators(candidates);
    }

    // 4. Query revocation tombstones (skip false positives)
    const getTombstonesFn =
      lookupOverride?.getTombstones || (() => sharedFeedStorage.getTombstones());
    const tombstones = await getTombstonesFn().catch(() => [] as RevocationTombstone[]);
    const tombstoneSet = new Set(tombstones.map((t) => t.indicator_id));

    const nowMs = Date.now();
    const cleanStorageUrl = cleanUrlForStorage(trimmedInput)?.toLowerCase() || "";

    for (const ind of activeIndicators) {
      // Respect Expiry: Skip expired indicators
      if (ind.expires_at) {
        const expMs = new Date(ind.expires_at).getTime();
        if (!isNaN(expMs) && expMs < nowMs) {
          continue; // Expired indicator
        }
      }

      // Respect Revocation Tombstones: Skip revoked false positives
      if (tombstoneSet.has(ind.indicator_id)) {
        continue; // Tombstoned indicator
      }

      const indVal = (ind.lookup_value || "").toLowerCase().trim();
      if (!indVal) continue;

      // Match URL indicators
      if (ind.indicator_type === "url") {
        if (
          indVal === canonRawUrl ||
          indVal === rawNoFrag ||
          indVal === rawNoQuery ||
          (cleanStorageUrl && indVal === cleanStorageUrl) ||
          canonRawUrl.startsWith(indVal) ||
          indVal.startsWith(canonRawUrl)
        ) {
          return false; // Active malicious URL indicator matched
        }
      }
      // Match Domain indicators
      else if (ind.indicator_type === "domain") {
        if (
          indVal === cleanHostname ||
          cleanHostname.endsWith("." + indVal) ||
          (canonDomain.isValid && (canonDomain.punycode === indVal || canonDomain.unicode === indVal))
        ) {
          return false; // Active malicious domain indicator matched
        }
      }
      // Match IP indicators (IPv4 and IPv6)
      else if (ind.indicator_type === "ip") {
        const cleanIndIp = indVal.replace(/^\[|\]$/g, "");
        if (
          cleanHostname === cleanIndIp ||
          cleanHostname.replace(/%[0-9a-zA-Z]+$/, "") === cleanIndIp
        ) {
          return false; // Active malicious IP indicator matched
        }
      }

      // Match Derived Variants
      if (
        ind.derived_variants &&
        ind.derived_variants.some((v) => {
          const vl = v.toLowerCase().trim();
          return (
            vl === canonRawUrl ||
            vl === rawNoFrag ||
            vl === rawNoQuery ||
            vl === cleanHostname ||
            (cleanStorageUrl && vl === cleanStorageUrl)
          );
        })
      ) {
        return false; // Variant matched
      }
    }

    return true; // Verified clean against authoritative threat intelligence
  } catch (error) {
    // FAIL CLOSED: Database or network failure must NEVER be interpreted as safety!
    console.warn("[Cache] Threat intelligence verification failed or storage unavailable; invalidating cached safe verdict:", error);
    return false;
  }
}

/**
 * Backward compatibility alias for isCacheValidForContext.
 */
export function isCacheValidForContext(cachedReport: any, activeThreatHit: boolean = false): boolean {
  if (!cachedReport) return false;
  if (activeThreatHit && cachedReport.verdict !== "fraud") {
    return false;
  }
  return true;
}

// ---------------- In-Memory Tier 1 Server Cache ----------------
interface MemoryCacheEntry {
  report: any;
  createdAt: number;
}

const memoryServerCache = new Map<string, MemoryCacheEntry>();

function pruneMemoryCacheIfNeeded() {
  if (memoryServerCache.size > MAX_MEMORY_CACHE_ENTRIES) {
    const oldestKey = memoryServerCache.keys().next().value;
    if (oldestKey) memoryServerCache.delete(oldestKey);
  }
}

/**
 * Reads scan cache with Tier 1 in-memory resilience.
 * Rejects non-URL hashes.
 */
export async function checkScanCache(hash: string | null, scanId?: string): Promise<any | null> {
  if (!hash) return null;

  const now = Date.now();
  const mem = memoryServerCache.get(hash);

  if (mem) {
    if (now - mem.createdAt < SERVER_CACHE_TTL_MS) {
      logScanDiagnostic({
        scanId,
        inputType: "url",
        stage: "cache_lookup",
        status: "hit",
        cached: true,
        verdict: mem.report.verdict,
        details: { tier: "memory" },
      });
      return mem.report;
    } else {
      memoryServerCache.delete(hash); // Expired
    }
  }

  logScanDiagnostic({
    scanId,
    inputType: "url",
    stage: "cache_lookup",
    status: "miss",
    cached: false,
    details: { tier: "memory" },
  });

  return null;
}

/**
 * Saves a sanitized URL scan report to in-memory cache.
 * Rejects non-URL inputs.
 */
export async function saveScanCache(hash: string | null, report: any): Promise<void> {
  if (!hash || !report || report.inputType !== "url" || !report.url) {
    return; // Strictly reject non-URL input
  }

  const sanitized = sanitizeReportForCache(report);
  if (!sanitized) return; // Disallowed or unsanitizable report

  const now = Date.now();
  memoryServerCache.set(hash, { report: sanitized, createdAt: now });
  pruneMemoryCacheIfNeeded();
}

/**
 * Clears the in-memory cache (for testing and resets).
 */
export function clearMemoryScanCache(): void {
  memoryServerCache.clear();
}
