import { describe, it, expect, beforeEach, vi } from "vitest";
import {
  computeScanCacheKey,
  cleanUrlForStorage,
  sanitizeReportForCache,
  verifyCachedReportAgainstThreatIntelligence,
  checkScanCache,
  saveScanCache,
  clearMemoryScanCache,
  SERVER_CACHE_TTL_MS,
  MAX_MEMORY_CACHE_ENTRIES,
} from "../cache";
import type { ThreatIndicator, RevocationTombstone } from "../../intelligence/feed-types";

describe("Requirement 1 — Completely Disable Server-Side Private Text Caching", () => {
  beforeEach(() => {
    clearMemoryScanCache();
  });

  it("computeScanCacheKey rejects text inputs and returns null", () => {
    const key = computeScanCacheKey({
      inputType: "text",
      text: "Sensitive bank transfer OTP is 482910. Do not share.",
    });
    expect(key).toBeNull();
  });

  it("computeScanCacheKey rejects image inputs and returns null", () => {
    const key = computeScanCacheKey({
      inputType: "image",
      imageDataUrl: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAUA...",
    });
    expect(key).toBeNull();
  });

  it("computeScanCacheKey rejects empty or missing URL inputs", () => {
    expect(computeScanCacheKey({ inputType: "url", url: "" })).toBeNull();
    expect(computeScanCacheKey({ inputType: "url", url: null })).toBeNull();
  });

  it("checkScanCache returns null immediately when passed null or empty key", async () => {
    const result = await checkScanCache(null);
    expect(result).toBeNull();
  });

  it("sanitizeReportForCache refuses to sanitize non-URL reports and returns null", () => {
    const textReport = {
      id: "scan_text_1",
      inputType: "text",
      inputText: "Private WhatsApp chat discussion",
      verdict: "suspicious",
      summary: "Potential payment scam targeting victim",
    };
    expect(sanitizeReportForCache(textReport)).toBeNull();
  });

  it("saveScanCache causes zero writes for private text reports", async () => {
    const textReport = {
      id: "scan_text_2",
      inputType: "text",
      inputText: "Confidential message",
      verdict: "safe",
    };

    // Attempt to save text report (with null key or simulated key)
    await saveScanCache(null, textReport);
    await saveScanCache("some_hash", textReport);

    // Verify memory cache contains zero entries
    const cached = await checkScanCache("some_hash");
    expect(cached).toBeNull();
  });
});

describe("Requirement 2 & Phase 4 — Separate Threat Matching from Storage Sanitization", () => {
  it("strips username and password credentials from URLs before storage", () => {
    const sanitized = cleanUrlForStorage("https://admin:SuperSecret123@secure-portal.com/auth");
    expect(sanitized).toBe("https://secure-portal.com/auth");
    expect(sanitized).not.toContain("SuperSecret123");
    expect(sanitized).not.toContain("admin:");
  });

  it("strips sensitive query parameters including tokens, jwt, codes, and passwords", () => {
    const raw =
      "https://example.com/checkout?token=tok_abc123&access_token=acc_456&jwt=eyJhbGciOi...&session=sess_999&sessionid=sid_888&auth=oauth_token&code=auth_code_777&otp=123456&key=api_key_xyz&secret=my_secret&password=p@ssword&utm_source=email&fbclid=fb_123";
    const sanitized = cleanUrlForStorage(raw);

    expect(sanitized).toBe("https://example.com/checkout");
    expect(sanitized).not.toContain("tok_abc123");
    expect(sanitized).not.toContain("acc_456");
    expect(sanitized).not.toContain("eyJhbGciOi");
    expect(sanitized).not.toContain("sess_999");
    expect(sanitized).not.toContain("sid_888");
    expect(sanitized).not.toContain("auth_code_777");
    expect(sanitized).not.toContain("123456");
    expect(sanitized).not.toContain("api_key_xyz");
    expect(sanitized).not.toContain("my_secret");
    expect(sanitized).not.toContain("utm_source");
    expect(sanitized).not.toContain("fbclid");
  });

  it("removes URL hash fragments", () => {
    const raw = "https://example.com/index.html#access_token=id_token_fragment";
    const sanitized = cleanUrlForStorage(raw);
    expect(sanitized).toBe("https://example.com/index.html");
    expect(sanitized).not.toContain("#");
  });

  it("redacts one-time reset tokens and verification UUIDs in path segments", () => {
    const resetUrl = "https://accounts.target-bank.com/reset-password/a8f9c1d2e3b4a5c6d7e8f9a0b1c2d3e4";
    const cleanReset = cleanUrlForStorage(resetUrl);
    expect(cleanReset).toBe("https://accounts.target-bank.com/reset-password/[redacted_token]");

    const verifyUrl = "https://service.org/verify/550e8400-e29b-41d4-a716-446655440000";
    const cleanVerify = cleanUrlForStorage(verifyUrl);
    expect(cleanVerify).toBe("https://service.org/verify/[redacted_token]");

    const magicUrl = "https://login.app/magic-link/b9c8d7e6f5a4b3c2d1e0f9a8b7c6d5e4";
    const cleanMagic = cleanUrlForStorage(magicUrl);
    expect(cleanMagic).toBe("https://login.app/magic-link/[redacted_token]");
  });

  it("preserves legitimate path information required for accurate threat detection", () => {
    expect(cleanUrlForStorage("https://phish.com/banking/login")).toBe("https://phish.com/banking/login");
    expect(cleanUrlForStorage("https://malware.org/download/invoice.pdf")).toBe(
      "https://malware.org/download/invoice.pdf"
    );
    expect(cleanUrlForStorage("https://target.xyz/wp-admin/admin.php")).toBe(
      "https://target.xyz/wp-admin/admin.php"
    );
  });

  it("refuses to cache and returns null if a URL cannot be safely sanitized", () => {
    expect(cleanUrlForStorage("http://[invalid-ipv6-bracket")).toBeNull();
    const badReport = {
      id: "scan_bad_url",
      inputType: "url",
      url: "http://[invalid-ipv6-bracket",
      verdict: "suspicious",
    };
    expect(sanitizeReportForCache(badReport)).toBeNull();
  });

  it("verifies matching on raw URL with reset token while persisting redacted URL in cache", async () => {
    const rawMaliciousUrl =
      "https://evil-c2.net/reset-password/a8f9c1d2e3b4a5c6d7e8f9a0b1c2d3e4";
    const rawReport = {
      id: "scan_reset_threat",
      inputType: "url",
      url: rawMaliciousUrl,
      inputText: rawMaliciousUrl,
      verdict: "safe", // Cached earlier as safe
    };

    // In feed storage, the exact raw URL is listed as malware
    const feedIndicator: ThreatIndicator = {
      indicator_id: "ind_exact_path_token",
      snapshot_id: "snap_1",
      feed_id: "urlhaus",
      indicator_type: "url",
      raw_value: rawMaliciousUrl,
      lookup_value: rawMaliciousUrl,
      derived_variants: [],
      category: "malware",
      confidence_score: 99,
      created_at: new Date().toISOString(),
    };

    // 1. Threat verification: Must match the unredacted canonical URL and invalidate safe cache!
    const isCacheValid = await verifyCachedReportAgainstThreatIntelligence(
      rawMaliciousUrl,
      rawReport,
      {
        getActiveIndicators: async () => [feedIndicator],
        getTombstones: async () => [],
      }
    );
    expect(isCacheValid).toBe(false); // Invalidate safe cache!

    // 2. Storage sanitization: Stored report in cache MUST redact the token!
    const sanitized = sanitizeReportForCache(rawReport);
    expect(sanitized.url).toBe("https://evil-c2.net/reset-password/[redacted_token]");
    expect(sanitized.url).not.toContain("a8f9c1d2e3b4a5c6d7e8f9a0b1c2d3e4");
    expect(sanitized.inputText).toBe("https://evil-c2.net/reset-password/[redacted_token]");
  });
});

describe("Requirement 3 & Phase 3 — Complete Threat Indicator Matching (URL, Domain, IPv4, IPv6)", () => {
  const safeReport = {
    id: "scan_cached_safe",
    inputType: "url",
    url: "https://fresh-domain.com/index.html",
    verdict: "safe",
  };

  it("preserves cached safe report when fresh threat verification succeeds and no threat exists", async () => {
    const isValid = await verifyCachedReportAgainstThreatIntelligence(
      "https://fresh-domain.com/index.html",
      safeReport,
      {
        getActiveIndicators: async () => [],
        checkSuspiciousTld: () => null,
      }
    );
    expect(isValid).toBe(true);
  });

  it("invalidates cached safe report when URL matches an active URL indicator", async () => {
    const activeThreatIndicator: ThreatIndicator = {
      indicator_id: "ind_urlhaus_123",
      snapshot_id: "snap_active_1",
      feed_id: "urlhaus",
      indicator_type: "url",
      raw_value: "https://fresh-domain.com/index.html",
      lookup_value: "https://fresh-domain.com/index.html",
      derived_variants: [],
      category: "malware",
      confidence_score: 95,
      created_at: new Date().toISOString(),
    };

    const isValid = await verifyCachedReportAgainstThreatIntelligence(
      "https://fresh-domain.com/index.html",
      safeReport,
      {
        getActiveIndicators: async () => [activeThreatIndicator],
      }
    );
    expect(isValid).toBe(false);
  });

  it("invalidates cached safe report when domain matches an active domain indicator", async () => {
    const domainThreatIndicator: ThreatIndicator = {
      indicator_id: "ind_threatfox_456",
      snapshot_id: "snap_active_2",
      feed_id: "threatfox",
      indicator_type: "domain",
      raw_value: "fresh-domain.com",
      lookup_value: "fresh-domain.com",
      derived_variants: [],
      category: "c2",
      confidence_score: 99,
      created_at: new Date().toISOString(),
    };

    const isValid = await verifyCachedReportAgainstThreatIntelligence(
      "https://sub.fresh-domain.com/subpath",
      safeReport,
      {
        getActiveIndicators: async () => [domainThreatIndicator],
      }
    );
    expect(isValid).toBe(false); // Invalidate safe cache!
  });

  it("invalidates cached safe report when URL hostname matches an active IPv4 indicator", async () => {
    const ipIndicator: ThreatIndicator = {
      indicator_id: "ind_ipv4_c2",
      snapshot_id: "snap_ip_1",
      feed_id: "threatfox",
      indicator_type: "ip",
      raw_value: "198.51.100.44:8080",
      lookup_value: "198.51.100.44",
      derived_variants: [],
      category: "c2",
      confidence_score: 95,
      created_at: new Date().toISOString(),
    };

    const isValid = await verifyCachedReportAgainstThreatIntelligence(
      "http://198.51.100.44:8080/c2/payload",
      { id: "scan_ip", inputType: "url", url: "http://198.51.100.44:8080/c2/payload", verdict: "safe" },
      {
        getActiveIndicators: async () => [ipIndicator],
      }
    );
    expect(isValid).toBe(false); // IPv4 matched!
  });

  it("invalidates cached safe report when URL hostname matches an active IPv6 indicator", async () => {
    const ipv6Indicator: ThreatIndicator = {
      indicator_id: "ind_ipv6_c2",
      snapshot_id: "snap_ipv6_1",
      feed_id: "threatfox",
      indicator_type: "ip",
      raw_value: "[2001:db8::1]",
      lookup_value: "2001:db8::1",
      derived_variants: [],
      category: "c2",
      confidence_score: 99,
      created_at: new Date().toISOString(),
    };

    const isValid = await verifyCachedReportAgainstThreatIntelligence(
      "http://[2001:db8::1]:8080/malware",
      { id: "scan_ipv6", inputType: "url", url: "http://[2001:db8::1]:8080/malware", verdict: "safe" },
      {
        getActiveIndicators: async () => [ipv6Indicator],
      }
    );
    expect(isValid).toBe(false); // IPv6 matched!
  });

  it("ignores expired indicators and does not falsely invalidate safe cache", async () => {
    const expiredIndicator: ThreatIndicator = {
      indicator_id: "ind_expired_old",
      snapshot_id: "snap_old",
      feed_id: "urlhaus",
      indicator_type: "url",
      raw_value: "https://fresh-domain.com/index.html",
      lookup_value: "https://fresh-domain.com/index.html",
      derived_variants: [],
      category: "malware",
      confidence_score: 80,
      created_at: "2020-01-01T00:00:00Z",
      expires_at: "2020-01-02T00:00:00Z", // Expired in past
    };

    const isValid = await verifyCachedReportAgainstThreatIntelligence(
      "https://fresh-domain.com/index.html",
      safeReport,
      {
        getActiveIndicators: async () => [expiredIndicator],
      }
    );
    expect(isValid).toBe(true); // Expired indicator ignored
  });

  it("respects revocation tombstones and ignores false-positive indicators", async () => {
    const falsePositiveIndicator: ThreatIndicator = {
      indicator_id: "ind_fp_revoked",
      snapshot_id: "snap_active_fp",
      feed_id: "urlhaus",
      indicator_type: "url",
      raw_value: "https://fresh-domain.com/index.html",
      lookup_value: "https://fresh-domain.com/index.html",
      derived_variants: [],
      category: "malware",
      confidence_score: 90,
      created_at: new Date().toISOString(),
    };

    const tombstone: RevocationTombstone = {
      indicator_id: "ind_fp_revoked",
      feed_id: "urlhaus",
      indicator_type: "url",
      lookup_value: "https://fresh-domain.com/index.html",
      revoked_at: new Date().toISOString(),
      reason: "false_positive",
      revoked_by: "security_admin",
    };

    const isValid = await verifyCachedReportAgainstThreatIntelligence(
      "https://fresh-domain.com/index.html",
      safeReport,
      {
        getActiveIndicators: async () => [falsePositiveIndicator],
        getTombstones: async () => [tombstone],
      }
    );
    expect(isValid).toBe(true); // Tombstone respected; indicator skipped
  });

  it("fails closed when local intelligence database is unavailable or corrupt", async () => {
    const isValid = await verifyCachedReportAgainstThreatIntelligence(
      "https://fresh-domain.com/index.html",
      safeReport,
      {
        simulateDbFailure: true,
      }
    );
    // Never treat database failure as proof that content is safe
    expect(isValid).toBe(false);
  });

  it("fails closed when persistent feed storage query throws an error", async () => {
    const isValid = await verifyCachedReportAgainstThreatIntelligence(
      "https://fresh-domain.com/index.html",
      safeReport,
      {
        getActiveIndicators: async () => {
          throw new Error("Firestore connection refused / network timeout");
        },
      }
    );
    expect(isValid).toBe(false);
  });

  it("preserves cached fraud and phishing results without risk of false safety", async () => {
    const fraudReport = {
      id: "scan_fraud_1",
      inputType: "url",
      url: "https://known-fraud.org",
      verdict: "fraud",
    };
    const isValid = await verifyCachedReportAgainstThreatIntelligence(
      "https://known-fraud.org",
      fraudReport
    );
    expect(isValid).toBe(true);
  });

  it("preserves cached unknown result", async () => {
    const unknownReport = {
      id: "scan_unknown_1",
      inputType: "url",
      url: "https://unverified-site.net",
      verdict: "unknown",
    };
    const isValid = await verifyCachedReportAgainstThreatIntelligence(
      "https://unverified-site.net",
      unknownReport
    );
    expect(isValid).toBe(true);
  });
});

describe("Requirement 4 — Tier 1 Process-Local In-Memory Cache Performance", () => {
  beforeEach(() => {
    clearMemoryScanCache();
  });

  it("stores and retrieves URL reports via process-local in-memory cache", async () => {
    const key = computeScanCacheKey({ inputType: "url", url: "https://safe-cdn.org/style.css" });
    expect(key).not.toBeNull();

    const report = {
      id: "scan_cdn",
      inputType: "url",
      url: "https://safe-cdn.org/style.css",
      verdict: "safe",
      summary: "Clean static asset",
    };

    await saveScanCache(key, report);
    const cached = await checkScanCache(key);

    expect(cached).not.toBeNull();
    expect(cached.verdict).toBe("safe");
    expect(cached.summary).toBe("Clean static asset");
    expect(cached.url).toBe("https://safe-cdn.org/style.css");
  });

  it("expires cached entries beyond the 6-hour TTL window", async () => {
    const key = computeScanCacheKey({ inputType: "url", url: "https://expiring-site.com" });
    const report = {
      id: "scan_exp",
      inputType: "url",
      url: "https://expiring-site.com",
      verdict: "suspicious",
    };

    await saveScanCache(key, report);

    const futureTime = Date.now() + SERVER_CACHE_TTL_MS + 1000;
    vi.spyOn(Date, "now").mockReturnValue(futureTime);

    const cached = await checkScanCache(key);
    expect(cached).toBeNull();

    vi.restoreAllMocks();
  });

  it("evicts oldest entry when memory cache exceeds 1,000 items limit", async () => {
    for (let i = 0; i <= MAX_MEMORY_CACHE_ENTRIES; i++) {
      const url = `https://site-${i}.com/page`;
      const key = computeScanCacheKey({ inputType: "url", url });
      await saveScanCache(key, {
        id: `scan_${i}`,
        inputType: "url",
        url,
        verdict: "safe",
      });
    }

    const firstKey = computeScanCacheKey({ inputType: "url", url: "https://site-0.com/page" });
    const firstCached = await checkScanCache(firstKey);
    expect(firstCached).toBeNull();

    const lastKey = computeScanCacheKey({
      inputType: "url",
      url: `https://site-${MAX_MEMORY_CACHE_ENTRIES}.com/page`,
    });
    const lastCached = await checkScanCache(lastKey);
    expect(lastCached).not.toBeNull();
  });
});
