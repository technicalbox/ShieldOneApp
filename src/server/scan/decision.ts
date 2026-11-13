import type { IndicatorOutput, CommunityOutput } from "./types";
import type { EnrichmentOutput } from "./stages";
import { checkTrustedDomain } from "../intelligence/db";

export type DecisionResult = {
  shouldContinue: boolean; // if true, escalate to Gemini AI
  verdict?: "safe" | "spam" | "fraud" | "phishing" | "malware" | "unknown";
  verdictLabel?: string;
  confidence?: number;
  reasoning?: any[];
  evidence?: any[];
  summary?: string;
};

export type ScanContext = {
  url?: string | null;
  text?: string | null;
};

export type UrlSecurityCheck = {
  isSafeTrusted: boolean;
  trustedDomain?: string;
  category?: string;
  riskReason?: string;
};

/**
 * Validates whether a URL safely belongs to a trusted domain.
 * Ensures open redirects, dangerous file paths, and credential-harvesting paths
 * on user-hosted platforms do not automatically pass as safe.
 */
export function evaluateUrlSecurity(rawUrl: string): UrlSecurityCheck {
  try {
    const parsed = new URL(rawUrl.startsWith("http") ? rawUrl : `https://${rawUrl}`);
    const hostname = parsed.hostname.toLowerCase();

    // 1. Lookalike / Internationalized Domain Name (IDN) check
    if (/[^\x00-\x7F]/.test(hostname) || hostname.startsWith("xn--") || hostname.includes(".xn--")) {
      return { isSafeTrusted: false, riskReason: "Internationalized/punycode lookalike domain" };
    }

    // 2. Check if hostname matches trusted database
    const trusted = checkTrustedDomain(hostname);
    if (!trusted) {
      return { isSafeTrusted: false };
    }

    // 3. Open Redirect parameter check
    const REDIRECT_PARAMS = [
      "url",
      "redirect",
      "redirect_url",
      "redirect_to",
      "dest",
      "destination",
      "target",
      "next",
      "link",
      "q",
      "r",
      "continue",
      "return_to",
      "out",
    ];
    for (const [key, val] of parsed.searchParams.entries()) {
      if (REDIRECT_PARAMS.includes(key.toLowerCase())) {
        if (/^https?:\/\//i.test(val) || val.startsWith("//")) {
          return {
            isSafeTrusted: false,
            trustedDomain: trusted.domain,
            riskReason: `Potential open redirect via parameter '${key}' pointing to external URL`,
          };
        }
      }
    }

    // 4. Suspicious executable / dangerous file download extension
    const DANGEROUS_EXTENSIONS = /\.(exe|scr|bat|cmd|ps1|vbs|msi|apk|dmg|iso|zip|rar)$/i;
    if (DANGEROUS_EXTENSIONS.test(parsed.pathname)) {
      return {
        isSafeTrusted: false,
        trustedDomain: trusted.domain,
        riskReason: `Direct download link to potentially dangerous executable/archive (${parsed.pathname})`,
      };
    }

    // 5. Credential-harvesting paths on user-content / hosted platforms
    const USER_HOSTED_DOMAINS = ["github.com", "cloudflare.com", "firebaseapp.com", "web.app", "pages.dev"];
    const isUserHosted = USER_HOSTED_DOMAINS.some((d) => hostname === d || hostname.endsWith("." + d));
    if (isUserHosted && /\/(login|signin|verify|auth|wallet|update|password)/i.test(parsed.pathname)) {
      return {
        isSafeTrusted: false,
        trustedDomain: trusted.domain,
        riskReason: `Credential-harvesting path on user-hosted platform (${parsed.pathname})`,
      };
    }

    return {
      isSafeTrusted: true,
      trustedDomain: trusted.domain,
      category: trusted.category,
    };
  } catch {
    return { isSafeTrusted: false, riskReason: "Invalid URL syntax" };
  }
}

export function runDecisionEngineStage(
  indicators: IndicatorOutput,
  community: CommunityOutput,
  enrichment: EnrichmentOutput,
  context?: ScanContext
): DecisionResult {
  const evidence: any[] = [];
  const reasoning: any[] = [];

  // --- Extract and audit URLs from context and indicators ---
  const urlsToCheck: string[] = [];
  if (context?.url) urlsToCheck.push(context.url);
  if (context?.text) {
    const urlMatches = context.text.match(/https?:\/\/[^\s/$.?#].[^\s]*/gi);
    if (urlMatches) {
      for (const m of urlMatches) urlsToCheck.push(m);
    }
  }

  // Record indicators into evidence
  for (const ind of indicators.indicators) {
    evidence.push({
      quote: ind.matches[0] || ind.label,
      tactic: ind.kind,
      explanation: ind.detail,
      severity: ind.severity,
      kind: ind.kind,
    });
  }

  // --- LAYER 2: Local Intelligence DB - Trusted Domains (Deterministic Safe) ---
  // Trusted domains do NOT automatically make every path or redirect safe!
  // Only clean URLs on verified domains with zero threat pressure bypass AI
  if (urlsToCheck.length > 0 && indicators.pressure === 0 && indicators.indicators.length === 0) {
    let allUrlsCleanTrusted = true;
    let matchedTrusted: UrlSecurityCheck | null = null;

    for (const rawUrl of urlsToCheck) {
      const secCheck = evaluateUrlSecurity(rawUrl);
      if (!secCheck.isSafeTrusted) {
        allUrlsCleanTrusted = false;
        break;
      }
      matchedTrusted = secCheck;
    }

    if (allUrlsCleanTrusted && matchedTrusted?.trustedDomain) {
      reasoning.push({
        step: "Local Threat Intelligence DB",
        detail: `Verified legitimate domain '${matchedTrusted.trustedDomain}' matched in local intelligence database (${matchedTrusted.category}). Path and parameters verified safe.`,
      });
      evidence.push({
        quote: matchedTrusted.trustedDomain,
        tactic: "trusted_domain",
        explanation: `Authentic ${matchedTrusted.category} domain verified against local intelligence database. Zero threat indicators or redirect anomalies detected.`,
        severity: "info",
        kind: "confirmed",
      });

      return {
        shouldContinue: false,
        verdict: "safe",
        verdictLabel: "Verified Legitimate Domain",
        confidence: 98,
        reasoning,
        evidence,
        summary: `This is a verified legitimate domain (${matchedTrusted.trustedDomain}) catalogued in ShieldOne's local threat intelligence database.`,
      };
    }
  }

  // --- LAYER 3: Deterministic Rule Engine (Combined Evidence Correlation) ---
  // A lone keyword or raw IP address must NEVER unilaterally convict content as fraud.
  // We classify indicators into distinct threat dimensions:
  let hasCredentialDemand = false;
  let hasUrgency = false;
  let hasPaymentDemand = false;
  let hasCoercionOrFear = false;
  let hasSuspiciousLinkOrTld = false;
  let hasHomoglyph = false;

  for (const ind of indicators.indicators) {
    if (
      ind.id.includes("otp") ||
      ind.id.includes("credential") ||
      /otp|cvv|pin|password|seed phrase|net banking/i.test(ind.label)
    ) {
      hasCredentialDemand = true;
    }
    if (ind.id === "urgency" || /urgency/i.test(ind.label)) {
      hasUrgency = true;
    }
    if (ind.id === "money" || ind.id === "payment-rails" || /money|payment|crypto/i.test(ind.label)) {
      hasPaymentDemand = true;
    }
    if (
      ind.id.includes("fear") ||
      ind.id.includes("authority") ||
      /arrest|warrant|police|legal|blocked|suspended/i.test(ind.label)
    ) {
      hasCoercionOrFear = true;
    }
    if (
      ind.id === "raw-ip" ||
      ind.id === "db-tld" ||
      ind.id === "tld" ||
      ind.id === "long-url" ||
      ind.id === "excessive-subdomains"
    ) {
      hasSuspiciousLinkOrTld = true;
    }
    if (ind.id === "homoglyph") {
      hasHomoglyph = true;
    }
  }

  // Combined Evidence Rules:
  // An attack MUST have a call-to-action (credential demand, payment demand, or link/redirection).
  // Informational or news text (e.g. "The police made an arrest") has no CTA and must not be convicted deterministically.
  const hasCallToAction = hasCredentialDemand || hasPaymentDemand || hasSuspiciousLinkOrTld || urlsToCheck.length > 0;

  const isCombinedThreat =
    hasHomoglyph ||
    (hasCallToAction && (
      (hasCredentialDemand && (hasUrgency || hasSuspiciousLinkOrTld || hasCoercionOrFear)) ||
      (hasCoercionOrFear && (hasPaymentDemand || hasCredentialDemand)) ||
      (hasPaymentDemand && (hasUrgency || hasSuspiciousLinkOrTld) && indicators.pressure >= 35) ||
      (indicators.pressure >= 60 && indicators.indicators.length >= 3)
    ));

  if (isCombinedThreat) {
    reasoning.push({
      step: "Deterministic Rule Engine",
      detail: `Combined evidence detected correlated threat pattern across multiple threat vectors (pressure: ${indicators.pressure}/100, indicators: ${indicators.indicators.length}).`,
    });
    return {
      shouldContinue: false,
      verdict: "phishing",
      verdictLabel: "High Risk Threat Pattern",
      confidence: Math.min(98, 85 + indicators.pressure / 5),
      reasoning,
      evidence,
      summary:
        "This content exhibits correlated high-risk indicator patterns commonly used in phishing, credential harvesting, or fraud attacks.",
    };
  }

  // --- LAYER 4: ShieldOne Community Threat Intelligence ---
  if (community.matches && community.matches.length > 0) {
    reasoning.push({
      step: "Community Threat Memory",
      detail: `Found ${community.matches.length} verified threat report(s) in ShieldOne community intelligence database.`,
    });
    evidence.push({
      quote: "Community DB",
      tactic: "confirmed",
      explanation: "This entity is a known threat corroborated by community reporting.",
      severity: "critical",
      kind: "confirmed",
    });

    return {
      shouldContinue: false,
      verdict: "fraud",
      verdictLabel: "Known Community Threat",
      confidence: 99,
      reasoning,
      evidence,
      summary:
        "This matches a verified threat record in ShieldOne community threat memory. Do not interact.",
    };
  }

  // --- LAYER 5: External Threat Providers (VirusTotal, etc.) ---
  if (enrichment.performed && enrichment.results) {
    let providerMalicious = false;

    for (const [entity, data] of Object.entries(enrichment.results)) {
      for (const [providerName, result] of Object.entries(data)) {
        if (result.malicious) {
          providerMalicious = true;
          evidence.push({
            quote: entity,
            tactic: providerName,
            explanation: `Flagged as malicious by ${providerName}`,
            severity: "critical",
            kind: "confirmed",
          });
        }
      }
    }

    if (providerMalicious) {
      reasoning.push({
        step: "External Reputation Provider",
        detail: "External threat intelligence provider confirmed malicious activity.",
      });
      return {
        shouldContinue: false,
        verdict: "malware",
        verdictLabel: "Confirmed Malicious",
        confidence: 99,
        reasoning,
        evidence,
        summary:
          "This content contains links or entities confirmed as malicious by external security intelligence providers.",
      };
    }
  }

  // --- LAYER 6: Fallback to Gemini AI for Ambiguous / Unresolved Threats ---
  // Content has ambiguous patterns or is an unverified unseen entity that cannot be resolved deterministically.
  return { shouldContinue: true };
}
