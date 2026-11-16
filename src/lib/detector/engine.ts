import type {
  DecisionResult,
  Indicator,
  IndicatorOutput,
  IntelligenceLookup,
  LanguageOutput,
  NormalizedInput,
  ScanContext,
  Severity,
} from "./types";
import { RULES, SCRIPT_TESTS, SEVERITY_WEIGHT, SUSPICIOUS_TLDS } from "./rules";
import { evaluateUrlSecurity } from "./url-security";
import { normalizeObfuscatedText } from "./sanitizer";

/* ---------------------------------------------------------------- input -- */

export function runInputStage(request: {
  inputType: string;
  text?: string;
  url?: string;
  imageDataUrl?: string;
}): NormalizedInput {
  const text = (request.text ?? "").trim();
  const url = (request.url ?? "").trim() || null;
  return {
    inputType: request.inputType,
    text,
    url,
    hasImage: Boolean(request.imageDataUrl),
    characters: text.length,
  };
}

/* ------------------------------------------------------------- language -- */

export function runLanguageStage(input: { text: string }): LanguageOutput {
  const text = input.text;
  if (!text) {
    return { code: "und", primary: "und", name: "Undetermined", confidence: 0, script: "Unknown" };
  }
  for (const test of SCRIPT_TESTS) {
    if (test.re.test(text)) {
      return { code: test.code, primary: test.code, name: test.name, confidence: 78, script: test.script };
    }
  }
  return { code: "en", primary: "en", name: "English", confidence: 72, script: "Latin" };
}

/* ----------------------------------------------------------- indicators -- */

export function runDeterministicIndicators(
  input: { text: string; url: string | null },
  lookup?: IntelligenceLookup
): IndicatorOutput {
  const rawHaystack = [input.text, input.url ?? ""].filter(Boolean).join("\n");
  const normalizedHaystack = normalizeObfuscatedText(rawHaystack);
  const haystack = `${rawHaystack}\n${normalizedHaystack}`;
  const indicators: Indicator[] = [];

  // 1. Regex Rules
  for (const rule of RULES) {
    const matches = Array.from(haystack.matchAll(rule.re)).map((m) => m[0]);
    if (matches.length === 0) continue;
    indicators.push({
      id: rule.id,
      label: rule.label,
      kind: rule.kind,
      severity: rule.severity,
      detail: rule.detail,
      matches: Array.from(new Set(matches)).slice(0, 6),
    });
  }

  // 2. Intelligence Lookup: Keywords
  if (lookup) {
    try {
      const dbKeywords = lookup.findKeywords(haystack);
      const grouped = dbKeywords.reduce(
        (acc, kw) => {
          if (!acc[kw.category]) acc[kw.category] = { severity: kw.severity, matches: [] };
          acc[kw.category].matches.push(kw.keyword);
          if (SEVERITY_WEIGHT[kw.severity] > SEVERITY_WEIGHT[acc[kw.category].severity as Severity]) {
            acc[kw.category].severity = kw.severity;
          }
          return acc;
        },
        {} as Record<string, { severity: string; matches: string[] }>
      );

      for (const [category, data] of Object.entries(grouped)) {
        indicators.push({
          id: `db-kw-${category}`,
          label: `Threat Intelligence: ${category.replace("_", " ")}`,
          kind: "suspicious",
          severity: data.severity as Severity,
          detail: `The text contains language matching known ${category} patterns in the ShieldOne threat intelligence database.`,
          matches: data.matches.slice(0, 6),
        });
      }
    } catch {
      // Lookup error fail open
    }
  }

  // 3. URL-specific indicators
  if (input.url) {
    if (lookup) {
      try {
        const urlObj = new URL(input.url.startsWith("http") ? input.url : `https://${input.url}`);
        const parts = urlObj.hostname.split(".");
        if (parts.length >= 2) {
          const tld = "." + parts[parts.length - 1];
          const dbTld = lookup.checkTld(tld);
          if (dbTld) {
            indicators.push({
              id: "db-tld",
              label: "High-risk domain extension",
              kind: "confirmed",
              severity: dbTld.severity,
              detail: dbTld.notes || "This domain ending is frequently used for malicious sites.",
              matches: [input.url],
            });
          }
        }
      } catch {}

      if (typeof lookup.checkThreatIndicator === "function") {
        try {
          const threat = lookup.checkThreatIndicator(input.url);
          if (threat) {
            indicators.push({
              id: `threat-feed-${threat.category}`,
              label: `Threat Intelligence: ${threat.category.toUpperCase()}`,
              kind: "confirmed",
              severity: threat.severity,
              detail: `This address is a verified ${threat.category} indicator in the ShieldOne offline threat intelligence database (Confidence: ${threat.confidence_score}%).`,
              matches: [input.url],
            });
          }
        } catch {}
      }
    }

    if (SUSPICIOUS_TLDS.test(input.url)) {
      if (!indicators.some((i) => i.id === "db-tld")) {
        indicators.push({
          id: "tld",
          label: "High-abuse domain ending",
          kind: "confirmed",
          severity: "medium",
          detail: "This domain ending is heavily used for throwaway phishing sites.",
          matches: [input.url],
        });
      }
    }

    if (/[а-яА-Я]|xn--/.test(input.url)) {
      indicators.push({
        id: "homoglyph",
        label: "Look-alike domain characters",
        kind: "confirmed",
        severity: "high",
        detail: "The address uses characters that imitate a familiar brand name.",
        matches: [input.url],
      });
    }

    if (input.url.length > 100) {
      indicators.push({
        id: "long-url",
        label: "Excessively long URL",
        kind: "suspicious",
        severity: "low",
        detail: "URLs over 100 characters are often used to hide the true destination in phishing attacks.",
        matches: [input.url.substring(0, 60) + "…"],
      });
    }

    try {
      const domainPart = input.url.replace(/^https?:\/\//, "").split("/")[0];
      if (domainPart.split(".").length > 4) {
        indicators.push({
          id: "excessive-subdomains",
          label: "Excessive subdomains",
          kind: "suspicious",
          severity: "medium",
          detail: "Multiple subdomains (e.g. login.paypal.com.secure-update.net) are a common phishing tactic.",
          matches: [domainPart],
        });
      }
    } catch {}
  }

  const pressure = Math.min(
    100,
    indicators.reduce((total, item) => total + SEVERITY_WEIGHT[item.severity], 0)
  );

  return { indicators, pressure };
}

/* ------------------------------------------------------------- decision -- */

export function runDeterministicDecision(
  indicators: IndicatorOutput,
  community: { checked?: boolean; matches?: any[]; coverageNote?: string },
  enrichment: { performed?: boolean; results?: Record<string, Record<string, { malicious: boolean }>>; summaryNote?: string },
  context?: ScanContext,
  lookup?: IntelligenceLookup
): DecisionResult {
  const evidence: any[] = [];
  const reasoning: any[] = [];

  const urlsToCheck: string[] = [];
  if (context?.url) urlsToCheck.push(context.url);
  if (context?.text) {
    const urlMatches = context.text.match(/https?:\/\/[^\s/$.?#].[^\s]*/gi);
    if (urlMatches) {
      for (const m of urlMatches) urlsToCheck.push(m);
    }
  }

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
  // STRICT RULE: Trusted domains NEVER override contradictory threat evidence!
  // If pressure > 0 or ANY indicator was matched, trusted domain bypass is denied!
  if (urlsToCheck.length > 0 && indicators.pressure === 0 && indicators.indicators.length === 0) {
    let allUrlsCleanTrusted = true;
    let matchedTrusted: { trustedDomain?: string; category?: string } | null = null;

    for (const rawUrl of urlsToCheck) {
      const secCheck = evaluateUrlSecurity(rawUrl, lookup);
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

  // Specialized High-Precision Indian Cyber Fraud Rules
  const upiPinFraudInd = indicators.indicators.find((i) => i.id === "upi-pin-fraud");
  if (upiPinFraudInd) {
    reasoning.push({
      step: "Deterministic Rule Engine (UPI Fraud Protection)",
      detail: "UPI PIN entry requested to receive funds. A UPI PIN is technically and strictly used only to authorize debits.",
    });
    return {
      shouldContinue: false,
      verdict: "fraud",
      verdictLabel: "Critical Threat: UPI PIN Receive Trap",
      confidence: 98,
      reasoning,
      evidence,
      summary: "Critical Risk: Demands your UPI PIN to receive money. UPI PIN is only ever entered to SEND money. Sharing your PIN allows the scammer to drain your account.",
    };
  }

  const credHarvestInd = indicators.indicators.find((i) => i.id === "credential-harvesting");
  if (credHarvestInd && (hasCredentialDemand || /otp|pin|cvv|password/i.test(context?.text || ""))) {
    reasoning.push({
      step: "Deterministic Rule Engine (Credential Defense)",
      detail: "Direct request or pressure to share OTP, PIN, password, or CVV.",
    });
    return {
      shouldContinue: false,
      verdict: "phishing",
      verdictLabel: "Critical Threat: OTP / Credential Harvesting",
      confidence: 98,
      reasoning,
      evidence,
      summary: "Critical Risk: Asks you to share your OTP, PIN, or password. Genuine banks and organizations will NEVER request your OTP or security credentials.",
    };
  }

  const kycInd = indicators.indicators.find((i) => i.id === "kyc-threat");
  if (kycInd && (hasUrgency || hasCoercionOrFear || hasSuspiciousLinkOrTld || urlsToCheck.length > 0 || /blocked|immediately|today/i.test(context?.text || ""))) {
    reasoning.push({
      step: "Deterministic Rule Engine (Banking Protection)",
      detail: "Impersonates bank KYC verification combined with imminent account block or service suspension threat.",
    });
    return {
      shouldContinue: false,
      verdict: "phishing",
      verdictLabel: "High Risk: Fake KYC & Account Block Extortion",
      confidence: 95,
      reasoning,
      evidence,
      summary: "High Risk: Threatens that your bank account will be blocked unless you complete immediate KYC or update details. Banks do not issue instant account block threats via SMS.",
    };
  }

  const utilityInd = indicators.indicators.find((i) => i.id === "utility-threat");
  if (utilityInd) {
    reasoning.push({
      step: "Deterministic Rule Engine (Utility Scam Defense)",
      detail: "Electricity disconnection threat detected pressuring victim to call unverified number or click link.",
    });
    return {
      shouldContinue: false,
      verdict: "fraud",
      verdictLabel: "High Risk: Electricity Disconnection Scam",
      confidence: 95,
      reasoning,
      evidence,
      summary: "High Risk: Threatens imminent power or utility cutoff due to unpaid bill. Discoms never send sudden cutoff notices with personal phone numbers to call.",
    };
  }

  const parcelInd = indicators.indicators.find((i) => i.id === "parcel-delivery");
  if (parcelInd && (hasPaymentDemand || hasSuspiciousLinkOrTld || urlsToCheck.length > 0 || /pay|reschedule|fee/i.test(context?.text || ""))) {
    reasoning.push({
      step: "Deterministic Rule Engine (Delivery Fraud)",
      detail: "Parcel on hold notification demanding payment or address update.",
    });
    return {
      shouldContinue: false,
      verdict: "phishing",
      verdictLabel: "High Risk: Postal / Parcel Delivery Scam",
      confidence: 92,
      reasoning,
      evidence,
      summary: "High Risk: Claims a parcel or package is on hold and requests a fee or address verification link to reschedule.",
    };
  }

  const lotteryInd = indicators.indicators.find((i) => i.id === "lottery-prize");
  if (lotteryInd && (hasPaymentDemand || /fee|processing|pay/i.test(context?.text || ""))) {
    reasoning.push({
      step: "Deterministic Rule Engine (Advance Fee Fraud)",
      detail: "Lottery or prize win combined with advance fee or processing fee demand.",
    });
    return {
      shouldContinue: false,
      verdict: "fraud",
      verdictLabel: "High Risk: Lottery / Advance Fee Fraud",
      confidence: 95,
      reasoning,
      evidence,
      summary: "High Risk: Claims you won a lottery or reward, but demands an upfront processing fee or tax payment to release it.",
    };
  }

  const jobInd = indicators.indicators.find((i) => i.id === "job-task-scam");
  if (jobInd) {
    reasoning.push({
      step: "Deterministic Rule Engine (Task Investment Fraud)",
      detail: "Unsolicited part-time job or high daily earning offer for simple online tasks.",
    });
    return {
      shouldContinue: false,
      verdict: "fraud",
      verdictLabel: "High Risk: Part-Time Job / Task Scam",
      confidence: 92,
      reasoning,
      evidence,
      summary: "High Risk: Offers guaranteed daily income for part-time online tasks or Telegram review schemes. Typically leads to prepaid task fraud.",
    };
  }

  const digitalArrestInd = indicators.indicators.find((i) => i.id === "digital-arrest-authority");
  if (digitalArrestInd) {
    reasoning.push({
      step: "Deterministic Rule Engine (Digital Arrest Extortion)",
      detail: "Police, customs, or court authority impersonation with arrest or legal threat.",
    });
    return {
      shouldContinue: false,
      verdict: "fraud",
      verdictLabel: "Critical: Digital Arrest / Extortion Threat",
      confidence: 98,
      reasoning,
      evidence,
      summary: "Critical Risk: False claim of digital arrest, customs parcel seizure, or illegal activity. Law enforcement agencies never arrest or conduct court proceedings over phone/video calls.",
    };
  }

  const creditInd = indicators.indicators.find((i) => i.id === "fake-credit-alert");
  if (creditInd) {
    if (hasSuspiciousLinkOrTld || urlsToCheck.length > 0 || hasCredentialDemand || /click|claim|claim your/i.test(context?.text || "")) {
      reasoning.push({
        step: "Deterministic Rule Engine (Fake Credit Phishing Lure)",
        detail: "Deposit / credit alert combined with external link or claim call-to-action.",
      });
      return {
        shouldContinue: false,
        verdict: "phishing",
        verdictLabel: "High Risk: Fake Credit Phishing Lure",
        confidence: 96,
        reasoning,
        evidence,
        summary: "High Risk: Claims funds were credited to your account and pushes you to an external link to claim or access them. Genuine banks never require you to click a link to receive a deposit.",
      };
    }

    if (!hasCredentialDemand && !hasCoercionOrFear) {
      reasoning.push({
        step: "Contextual Financial Notification Analysis",
        detail: "Incoming bank deposit / credit alert detected without verified bank sender metadata.",
      });
      return {
        shouldContinue: false,
        verdict: "suspicious",
        verdictLabel: "Bank Credit Alert — Unverified Sender",
        confidence: 75,
        reasoning,
        evidence,
        summary: "This message indicates an incoming bank deposit or credit. Without official bank SMS headers or independent confirmation, ShieldOne cannot confirm that funds have actually settled. Fraudsters frequently send fake credit alerts to trick victims into believing money was sent.",
      };
    }
  }

  // Genuine bank transaction notification (debit alert with no red flags)
  const rawTextLower = (context?.text || "").toLowerCase();
  const isStandardDebitAlert =
    (rawTextLower.includes("debited by") || rawTextLower.includes("debited with") || rawTextLower.includes("a/c debited") || rawTextLower.includes("withdrawn")) &&
    !hasCredentialDemand &&
    !hasCoercionOrFear &&
    !hasSuspiciousLinkOrTld &&
    !hasUrgency &&
    indicators.indicators.length <= 1;

  if (isStandardDebitAlert) {
    reasoning.push({
      step: "Contextual Financial Notification Analysis",
      detail: "Legitimate bank debit transaction notification pattern with standard reference and no scam indicators.",
    });
    return {
      shouldContinue: false,
      verdict: "safe",
      verdictLabel: "Standard Bank Transaction Alert",
      confidence: 85,
      reasoning,
      evidence,
      summary: "This matches the structure of a standard bank debit notification. No suspicious links, credential requests, or urgent manipulation tactics were detected.",
    };
  }

  // An attack MUST have a call-to-action (credential demand, payment demand, or link/redirection).
  // Informational or news statements (e.g. "The police made an arrest") have no CTA and are not convicted deterministically.
  const hasCallToAction = hasCredentialDemand || hasPaymentDemand || hasSuspiciousLinkOrTld || urlsToCheck.length > 0;

  const isCombinedThreat =
    hasHomoglyph ||
    (hasCallToAction &&
      ((hasCredentialDemand && (hasUrgency || hasSuspiciousLinkOrTld || hasCoercionOrFear)) ||
        (hasCoercionOrFear && (hasPaymentDemand || hasCredentialDemand)) ||
        (hasPaymentDemand && (hasUrgency || hasSuspiciousLinkOrTld) && indicators.pressure >= 35) ||
        (indicators.pressure >= 60 && indicators.indicators.length >= 3)));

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

  // --- LAYER 3.5: Offline Threat Feed Intelligence (URLhaus / ThreatFox IOC Match) ---
  const feedThreatInd = indicators.indicators.find((ind) => ind.id.startsWith("threat-feed-"));
  if (feedThreatInd) {
    const isCritical = feedThreatInd.severity === "critical" || feedThreatInd.severity === "high";
    const category = feedThreatInd.id.replace("threat-feed-", "");
    const verdict = category === "c2" || category === "malware" ? "malware" : "phishing";

    reasoning.push({
      step: "Offline Threat Intelligence DB",
      detail: `Matched confirmed threat indicator in offline database: ${feedThreatInd.detail}`,
    });

    return {
      shouldContinue: false,
      verdict,
      verdictLabel: `Offline Threat Intelligence (${category.toUpperCase()})`,
      confidence: isCritical ? 95 : 85,
      reasoning,
      evidence,
      summary: feedThreatInd.detail,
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
  return { shouldContinue: true };
}
