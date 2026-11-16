import type {
  CommunityOutput,
  Indicator,
  IndicatorOutput,
  LanguageOutput,
  NormalizedInput,
  OcrOutput,
  ScanRequest,
  Severity,
} from "./types";
import type { ThreatIndicator } from "../intelligence/feed-types";
import { sanitizeUrlForLookup } from "../../lib/detector";

/**
 * Deterministic pipeline stages.
 *
 * Each stage is a pure function of one typed input to one typed output, so it
 * can be tested alone and new stages (spam, brand verification, WHOIS,
 * VirusTotal, threat intel) can be inserted without editing the others.
 */

/* ---------------------------------------------------------------- input -- */

export function runInputStage(request: ScanRequest): NormalizedInput {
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

const SCRIPT_TESTS: Array<{ script: string; code: string; name: string; re: RegExp }> = [
  { script: "Devanagari", code: "hi", name: "Hindi", re: /[\u0900-\u097F]/ },
  { script: "Arabic", code: "ar", name: "Arabic", re: /[\u0600-\u06FF]/ },
  { script: "Han", code: "zh", name: "Chinese", re: /[\u4E00-\u9FFF]/ },
  { script: "Cyrillic", code: "ru", name: "Russian", re: /[\u0400-\u04FF]/ },
  { script: "Bengali", code: "bn", name: "Bengali", re: /[\u0980-\u09FF]/ },
  { script: "Tamil", code: "ta", name: "Tamil", re: /[\u0B80-\u0BFF]/ },
];

export function runLanguageStage(input: { text: string }): LanguageOutput {
  const text = input.text;
  if (!text) {
    return { code: "und", name: "Undetermined", confidence: 0, script: "Unknown" };
  }
  for (const test of SCRIPT_TESTS) {
    if (test.re.test(text)) {
      return { code: test.code, name: test.name, confidence: 78, script: test.script };
    }
  }
  return { code: "en", name: "English", confidence: 72, script: "Latin" };
}

/* ----------------------------------------------------------- indicators -- */

const SEVERITY_WEIGHT: Record<Severity, number> = {
  info: 0,
  low: 6,
  medium: 14,
  high: 22,
  critical: 30,
};

type Rule = {
  id: string;
  label: string;
  severity: Severity;
  detail: string;
  /** confirmed = objectively present, suspicious = a pattern that needs context. */
  kind: "confirmed" | "suspicious";
  re: RegExp;
};

const RULES: Rule[] = [
  {
    id: "urgency",
    label: "Urgency pressure",
    severity: "medium",
    kind: "suspicious",
    detail: "Language that pushes for an immediate decision, leaving no time to verify.",
    re: /\b(urgent(?:ly)?|immediately|right now|asap|within \d+ (?:minutes|hours)|last warning|final notice|expires? (?:today|soon))\b/gi,
  },
  {
    id: "money",
    label: "Money request",
    severity: "high",
    kind: "confirmed",
    detail: "An explicit amount of money is being requested or promised.",
    re: /(?:₹|rs\.?\s?|inr\s?|\$|usd\s?|€|£)\s?\d[\d,]*(?:\.\d+)?(?:\s?(?:k|lakh|lakhs|crore|million))?/gi,
  },
  {
    id: "payment-rails",
    label: "Untraceable payment channel",
    severity: "high",
    kind: "confirmed",
    detail: "Payment methods that cannot be reversed once sent.",
    re: /\b(upi|gift card|google play card|itunes|bitcoin|btc|usdt|crypto|western union|wire transfer|paytm|phonepe|gpay)\b/gi,
  },
  {
    id: "credentials",
    label: "Credential harvesting",
    severity: "critical",
    kind: "confirmed",
    detail: "Requests for secrets no legitimate organisation ever asks for.",
    re: /\b(otp|one[- ]time password|cvv|pin\b|password|net ?banking|aadhaar|social security|ssn|seed phrase)\b/gi,
  },
  {
    id: "impersonation",
    label: "Relationship or authority impersonation",
    severity: "high",
    kind: "suspicious",
    detail: "Claims to be someone you trust, often with a reason you cannot verify them.",
    re: /\b(this is (?:your|my)? ?(?:dad|mum|mom|son|daughter|boss|manager)|new number|lost my phone|changed my number|from the bank|customs|police|income tax|courier)\b/gi,
  },
  {
    id: "secrecy",
    label: "Secrecy request",
    severity: "medium",
    kind: "suspicious",
    detail: "Asking you not to involve anyone else isolates you from a sanity check.",
    re: /\b(don'?t tell|keep this (?:between us|confidential|secret)|do not inform|without telling)\b/gi,
  },
  {
    id: "reward",
    label: "Unsolicited reward",
    severity: "medium",
    kind: "suspicious",
    detail: "Winnings, refunds, or offers you never applied for.",
    re: /\b(you (?:have )?won|congratulations|lucky winner|cash ?back|refund approved|claim your|free gift)\b/gi,
  },
  {
    id: "threat",
    label: "Threat or consequence",
    severity: "high",
    kind: "suspicious",
    detail: "Warnings of arrest, blocking, or loss designed to trigger panic.",
    re: /\b(account (?:will be )?(?:blocked|suspended|frozen)|legal action|arrest|fine of|blacklist|kyc (?:pending|expired))\b/gi,
  },
  {
    id: "shortlink",
    label: "Shortened or masked link",
    severity: "medium",
    kind: "confirmed",
    detail: "Short links hide where you actually land.",
    re: /\b(?:bit\.ly|tinyurl\.com|t\.co|goo\.gl|rb\.gy|cutt\.ly|is\.gd|shorturl\.at)\/\S+/gi,
  },
  {
    id: "raw-ip",
    label: "Raw IP address link",
    severity: "medium",
    kind: "confirmed",
    detail: "Legitimate web services use domain names, not bare IP addresses.",
    re: /https?:\/\/\d{1,3}(?:\.\d{1,3}){3}\S*/gi,
  },
];

const SUSPICIOUS_TLDS =
  /\.(?:zip|mov|top|xyz|click|country|gq|cf|tk|ml|rest|quest|cam|lol)(?:[/:?#]|$)/i;

import { findKeywordsInText, checkSuspiciousTld } from "../intelligence/db";

export function runIndicatorStage(
  input: { text: string; url: string | null },
  activeThreatIndicator?: ThreatIndicator | null
): IndicatorOutput {
  const haystack = [input.text, input.url ?? ""].filter(Boolean).join("\n");
  const indicators: Indicator[] = [];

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

  // --- Active Persistent Feed Intelligence (URLhaus / ThreatFox) ---
  if (input.url && activeThreatIndicator) {
    indicators.push({
      id: `threat-feed-${activeThreatIndicator.category}`,
      label: `Threat Intelligence: ${activeThreatIndicator.category.toUpperCase()}`,
      kind: "confirmed",
      severity: (activeThreatIndicator.severity as Severity) || "critical",
      detail: `This address is a verified ${activeThreatIndicator.category} indicator in the ShieldOne threat intelligence database (Confidence: ${activeThreatIndicator.confidence_score}%).`,
      matches: [input.url],
    });
  }

  // --- Local Intelligence DB: Keywords ---
  try {
    const dbKeywords = findKeywordsInText(haystack);
    // Group matches by category
    const grouped = dbKeywords.reduce((acc, kw) => {
      if (!acc[kw.category]) acc[kw.category] = { severity: kw.severity, matches: [] };
      acc[kw.category].matches.push(kw.keyword);
      // Elevate severity if a higher severity keyword in this category is found
      if (SEVERITY_WEIGHT[kw.severity as Severity] > SEVERITY_WEIGHT[acc[kw.category].severity as Severity]) {
        acc[kw.category].severity = kw.severity;
      }
      return acc;
    }, {} as Record<string, { severity: string; matches: string[] }>);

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
  } catch (err) {
    console.error("Local Intelligence DB Keyword check failed:", err);
  }

  if (input.url) {
    // --- Local Intelligence DB: TLDs ---
    try {
      const urlObj = new URL(input.url.startsWith("http") ? input.url : `https://${input.url}`);
      const parts = urlObj.hostname.split(".");
      if (parts.length >= 2) {
        const tld = "." + parts[parts.length - 1];
        const dbTld = checkSuspiciousTld(tld);
        if (dbTld) {
          indicators.push({
            id: "db-tld",
            label: "High-risk domain extension",
            kind: "confirmed",
            severity: dbTld.severity as Severity,
            detail: dbTld.notes || "This domain ending is frequently used for malicious sites.",
            matches: [input.url],
          });
        }
      }
    } catch (err) {
      // URL parsing might fail
    }

    if (SUSPICIOUS_TLDS.test(input.url)) {
      // Avoid duplicate if DB caught it, but left in as fallback
      if (!indicators.some(i => i.id === "db-tld")) {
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
    // Imported from Guardian AI (url.py L36-39)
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
    // Imported from Guardian AI (url.py L41-45)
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
    indicators.reduce((total, item) => total + SEVERITY_WEIGHT[item.severity], 0),
  );

  return { indicators, pressure };
}

import { extractEntities } from "../intelligence/search";
import { registry } from "../providers/registry/ProviderRegistry";
import type { ThreatResult } from "../providers/base/ThreatProvider";
import { db } from "../../lib/firebase/server-client";

import { collection, query, where, limit, getDocs } from "firebase/firestore/lite";

export async function runCommunityStage(input: { text: string; url: string | null }): Promise<CommunityOutput> {
  const haystack = [input.text, input.url ?? ""].filter(Boolean).join("\n");
  const entities = extractEntities(haystack);
  
  // Privacy safeguard: only check technical threat indicators (url, domain, ip), NEVER private phones or emails
  const safeSearchEntities = entities.filter(e => e.type === "url" || e.type === "domain" || e.type === "ip");

  if (safeSearchEntities.length === 0) {
    return {
      checked: true,
      matches: [],
      coverageNote: "No public threat entities found to check against the community database.",
    };
  }
  
  const searchValues = safeSearchEntities.map(e => e.value.toLowerCase());
  const actualReports: any[] = [];
  
  try {
    const reportsRef = collection(db, "reports");
    const q = query(reportsRef, where("status", "==", "verified"), limit(50));
    const snapshot = await getDocs(q);
    
    snapshot.forEach(doc => {
      const data = doc.data();
      // Simulate searching through the report for these entities
      const text = ((data.title || "") + " " + (data.description || "")).toLowerCase();
      const hasMatch = searchValues.some(val => text.includes(val));
      if (hasMatch && actualReports.length < 5) {
        actualReports.push({ id: doc.id, ...data });
      }
    });
  } catch (err) {
    console.error("Failed to query community reports:", err);
    return {
      checked: false,
      matches: [],
      coverageNote: "Could not access community reports database at this time.",
    };
  }

  return {
    checked: true,
    matches: actualReports.map(r => ({
      source: "ShieldOne Community",
      reference: `Report ${r.id} (${r.scamType || "unknown"})`,
      note: r.title || "No summary provided",
    })),
    coverageNote: actualReports.length > 0 
      ? `Found ${actualReports.length} related community report(s).`
      : "Checked community database, no known reports match this message's entities.",
  };
}

/* ----------------------------------------------------------- enrichment -- */

export type EnrichmentOutput = {
  performed: boolean;
  results: Record<string, Record<string, ThreatResult>>; // { "google.com": { "virustotal": {...} } }
  summaryNote: string;
};

export async function runEnrichmentStage(input: { text: string; url: string | null }): Promise<EnrichmentOutput> {
  const haystack = [input.text, input.url ?? ""].filter(Boolean).join("\n");
  const entities = extractEntities(haystack);
  
  if (entities.length === 0) {
    return {
      performed: false,
      results: {},
      summaryNote: "No URLs, IPs, or domains found to enrich.",
    };
  }

  const results: Record<string, Record<string, ThreatResult>> = {};
  let totalProviders = 0;

  const enrichmentPromises = entities
    .filter(e => e.type === "url" || e.type === "domain" || e.type === "ip")
    .map(async (entity) => {
      try {
        const targetValue = entity.type === "url" ? sanitizeUrlForLookup(entity.value) : entity.value;
        const enrichmentData = await registry.enrichEntity(entity.type, targetValue);
        return { entity: targetValue, data: enrichmentData };
      } catch (err) {
        console.error(`Enrichment failed for indicator type ${entity.type}:`, err);
        return { entity: entity.value, data: {} };
      }
    });

  const settled = await Promise.allSettled(enrichmentPromises);
  
  for (const outcome of settled) {
    if (outcome.status === "fulfilled" && Object.keys(outcome.value.data).length > 0) {
      results[outcome.value.entity] = outcome.value.data;
      totalProviders += Object.keys(outcome.value.data).length;
    }
  }

  return {
    performed: true,
    results,
    summaryNote: `Enriched ${Object.keys(results).length} entities across ${totalProviders} intelligence sources.`,
  };
}


/* ------------------------------------------------------------------ ocr -- */

export function skippedOcr(reason: string): OcrOutput {
  return { performed: false, extractedText: null, note: reason };
}
