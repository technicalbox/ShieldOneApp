import { describe, it, expect } from "vitest";
import {
  sanitizePii,
  evaluateUrlSecurity,
  runDeterministicIndicators,
  runDeterministicDecision,
  validateManifestMetadata,
  createCanonicalManifestString,
  type IntelligenceLookup,
  type AuthenticatedIntelligenceManifest,
} from "../index";

// Mock intelligence lookup for pure unit testing without SQLite
const mockLookup: IntelligenceLookup = {
  findKeywords: (text: string) => {
    const results = [];
    if (/sbi|bank/i.test(text)) {
      results.push({
        keyword: "sbi",
        weight: 18,
        category: "bank_impersonation",
        severity: "critical" as const,
        language: "en",
        source: "test",
      });
    }
    if (/otp/i.test(text)) {
      results.push({
        keyword: "otp",
        weight: 18,
        category: "credential_harvesting",
        severity: "critical" as const,
        language: "en",
        source: "test",
      });
    }
    return results;
  },
  checkTld: (tld: string) => {
    if (tld === ".xyz" || tld === ".zip") {
      return { tld, severity: "medium" as const, source: "test" };
    }
    return null;
  },
  checkTrustedDomain: (hostname: string) => {
    if (hostname === "google.com" || hostname.endsWith(".google.com")) {
      return { domain: "google.com", category: "search_engine", confidence: 99 };
    }
    if (hostname === "wikipedia.org" || hostname.endsWith(".wikipedia.org")) {
      return { domain: "wikipedia.org", category: "reference", confidence: 98 };
    }
    if (hostname === "github.com") {
      return { domain: "github.com", category: "developer_platform", confidence: 99 };
    }
    return null;
  },
};

describe("Portable Detector — PII Sanitizer", () => {
  it("redacts sensitive emails, phones, OTPs, and financial accounts", () => {
    const raw = "Contact me at alice.smith@example.org or +91 9876543210. Your OTP is 582910 for card 4111 2222 3333 4444";
    const sanitized = sanitizePii(raw);

    expect(sanitized).not.toContain("alice.smith@example.org");
    expect(sanitized).not.toContain("9876543210");
    expect(sanitized).not.toContain("582910");
    expect(sanitized).not.toContain("4111 2222 3333 4444");

    expect(sanitized).toContain("[REDACTED_EMAIL]");
    expect(sanitized).toContain("[REDACTED_PHONE]");
    expect(sanitized).toContain("[REDACTED_OTP]");
    expect(sanitized).toContain("[REDACTED_ACCOUNT_NUMBER]");
  });
});

describe("Portable Detector — URL Security Evaluation", () => {
  it("approves clean navigation on verified trusted domains", () => {
    const check = evaluateUrlSecurity("https://en.wikipedia.org/wiki/Computer_security", mockLookup);
    expect(check.isSafeTrusted).toBe(true);
    expect(check.trustedDomain).toBe("wikipedia.org");
  });

  it("blocks open redirect attempts on trusted domains", () => {
    const check = evaluateUrlSecurity("https://google.com/url?q=https://phishing-site.evil.com", mockLookup);
    expect(check.isSafeTrusted).toBe(false);
    expect(check.riskReason).toContain("Potential open redirect");
  });

  it("blocks dangerous executable download links on trusted domains", () => {
    const check = evaluateUrlSecurity("https://github.com/project/repo/archive/malware.exe", mockLookup);
    expect(check.isSafeTrusted).toBe(false);
    expect(check.riskReason).toContain("dangerous executable");
  });

  it("blocks credential paths on user-hosted platforms", () => {
    const check = evaluateUrlSecurity("https://github.com/fake-brand/login", mockLookup);
    expect(check.isSafeTrusted).toBe(false);
    expect(check.riskReason).toContain("Credential-harvesting path on user-hosted platform");
  });

  it("strictly rejects punycode and IDN lookalikes from matching trusted brands", () => {
    const check = evaluateUrlSecurity("https://xn--pple-43d.com", mockLookup);
    expect(check.isSafeTrusted).toBe(false);
    expect(check.riskReason).toContain("lookalike domain");
  });
});

describe("Portable Detector — Combined Threat Evidence & Verdicts", () => {
  const emptyComm = { checked: false, matches: [] };
  const emptyEnrich = { performed: false, results: {} };

  it("bypasses AI as safe for verified clean trusted domains", () => {
    const url = "https://en.wikipedia.org/wiki/Computer_security";
    const ind = runDeterministicIndicators({ text: "", url }, mockLookup);
    const dec = runDeterministicDecision(ind, emptyComm, emptyEnrich, { url, text: "" }, mockLookup);

    expect(dec.shouldContinue).toBe(false);
    expect(dec.verdict).toBe("safe");
    expect(dec.confidence).toBe(98);
  });

  it("does not convict isolated keywords without a Call-To-Action (CTA)", () => {
    const text = "The police made an arrest today in the city robbery.";
    const ind = runDeterministicIndicators({ text, url: null }, mockLookup);
    const dec = runDeterministicDecision(ind, emptyComm, emptyEnrich, { url: null, text }, mockLookup);

    // No CTA, no money/credential demand, no link -> must escalate to AI, NOT convict
    expect(dec.shouldContinue).toBe(true);
    expect(dec.verdict).toBeUndefined();
  });

  it("does not convict a raw IP address alone without CTA", () => {
    const url = "http://192.168.1.1";
    const ind = runDeterministicIndicators({ text: "", url }, mockLookup);
    const dec = runDeterministicDecision(ind, emptyComm, emptyEnrich, { url, text: "" }, mockLookup);

    // Raw IP alone is an indicator, not automatic proof of fraud -> escalate to AI
    expect(dec.shouldContinue).toBe(true);
  });

  it("convicts a combined correlated threat deterministically with zero AI calls", () => {
    const text = "URGENT: Your SBI bank account is blocked. Enter OTP immediately: http://192.168.1.1/login";
    const ind = runDeterministicIndicators({ text, url: null }, mockLookup);
    const dec = runDeterministicDecision(ind, emptyComm, emptyEnrich, { url: null, text }, mockLookup);

    expect(dec.shouldContinue).toBe(false);
    expect(dec.verdict).toBe("phishing");
    expect(dec.confidence).toBeGreaterThanOrEqual(95);
  });

  it("ensures trusted domains NEVER override contradictory threat evidence", () => {
    // URL claims to be google.com, but text has urgency and credential harvesting
    const text = "URGENT: Verify your bank OTP immediately";
    const url = "https://google.com/search";
    const ind = runDeterministicIndicators({ text, url }, mockLookup);
    const dec = runDeterministicDecision(ind, emptyComm, emptyEnrich, { url, text }, mockLookup);

    // Contradictory threat evidence present -> MUST NOT return safe!
    expect(dec.verdict).not.toBe("safe");
  });
});

describe("Portable Detector — Authenticated Intelligence Updates", () => {
  const validManifest: AuthenticatedIntelligenceManifest = {
    manifest_version: 1,
    bundle_version: "2026.11.14.01",
    sequence: 105,
    compiled_at: "2026-11-14T00:00:00Z",
    expires_at: "2026-11-28T00:00:00Z",
    payload: {
      sha256: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
      size_bytes: 46080,
      signature: "MOCK_SIG_ED25519_VALID_BASE64URL_SAMPLE",
      algorithm: "Ed25519",
    },
    public_key_id: "shieldone-root-2026",
    counts: {
      keywords: 99,
      tlds: 16,
      trusted_domains: 14,
      threat_indicators: 0,
    },
  };

  it("validates compliant manifest metadata", () => {
    const res = validateManifestMetadata(validManifest, 100, new Date("2026-11-15T00:00:00Z").getTime());
    expect(res.valid).toBe(true);
  });

  it("rejects anti-rollback sequence violations", () => {
    // Current sequence is 105; incoming is 105 (stale) or 104 (downgrade)
    const res = validateManifestMetadata(validManifest, 105);
    expect(res.valid).toBe(false);
    if (!res.valid) {
      expect(res.reason).toContain("Anti-rollback violation");
    }
  });

  it("rejects expired intelligence manifests", () => {
    // Now is past expires_at (2026-11-28)
    const futureTime = new Date("2026-12-01T00:00:00Z").getTime();
    const res = validateManifestMetadata(validManifest, 100, futureTime);
    expect(res.valid).toBe(false);
    if (!res.valid) {
      expect(res.reason).toContain("Bundle is expired");
    }
  });

  it("generates deterministic canonical string for signature verification", () => {
    const canonical = createCanonicalManifestString(validManifest);
    expect(canonical).toBe(
      "v:1|b:2026.11.14.01|seq:105|compiled:2026-11-14T00:00:00Z|expires:2026-11-28T00:00:00Z|sha256:e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855|size:46080|key:shieldone-root-2026"
    );
  });
});
