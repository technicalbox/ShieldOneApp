"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.runInputStage = runInputStage;
exports.runLanguageStage = runLanguageStage;
exports.runIndicatorStage = runIndicatorStage;
exports.runCommunityStage = runCommunityStage;
exports.runEnrichmentStage = runEnrichmentStage;
exports.skippedOcr = skippedOcr;
/**
 * Deterministic pipeline stages.
 *
 * Each stage is a pure function of one typed input to one typed output, so it
 * can be tested alone and new stages (spam, brand verification, WHOIS,
 * VirusTotal, threat intel) can be inserted without editing the others.
 */
/* ---------------------------------------------------------------- input -- */
function runInputStage(request) {
    var _a, _b;
    const text = ((_a = request.text) !== null && _a !== void 0 ? _a : "").trim();
    const url = ((_b = request.url) !== null && _b !== void 0 ? _b : "").trim() || null;
    return {
        inputType: request.inputType,
        text,
        url,
        hasImage: Boolean(request.imageDataUrl),
        characters: text.length,
    };
}
/* ------------------------------------------------------------- language -- */
const SCRIPT_TESTS = [
    { script: "Devanagari", code: "hi", name: "Hindi", re: /[\u0900-\u097F]/ },
    { script: "Arabic", code: "ar", name: "Arabic", re: /[\u0600-\u06FF]/ },
    { script: "Han", code: "zh", name: "Chinese", re: /[\u4E00-\u9FFF]/ },
    { script: "Cyrillic", code: "ru", name: "Russian", re: /[\u0400-\u04FF]/ },
    { script: "Bengali", code: "bn", name: "Bengali", re: /[\u0980-\u09FF]/ },
    { script: "Tamil", code: "ta", name: "Tamil", re: /[\u0B80-\u0BFF]/ },
];
function runLanguageStage(input) {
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
const SEVERITY_WEIGHT = {
    info: 0,
    low: 6,
    medium: 14,
    high: 22,
    critical: 30,
};
const RULES = [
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
        severity: "high",
        kind: "confirmed",
        detail: "Legitimate services use domain names, not bare IP addresses.",
        re: /https?:\/\/\d{1,3}(?:\.\d{1,3}){3}\S*/gi,
    },
];
const SUSPICIOUS_TLDS = /\.(?:zip|mov|top|xyz|click|country|gq|cf|tk|ml|rest|quest|cam|lol)(?:[/:?#]|$)/i;
function runIndicatorStage(input) {
    var _a;
    const haystack = [input.text, (_a = input.url) !== null && _a !== void 0 ? _a : ""].filter(Boolean).join("\n");
    const indicators = [];
    for (const rule of RULES) {
        const matches = Array.from(haystack.matchAll(rule.re)).map((m) => m[0]);
        if (matches.length === 0)
            continue;
        indicators.push({
            id: rule.id,
            label: rule.label,
            kind: rule.kind,
            severity: rule.severity,
            detail: rule.detail,
            matches: Array.from(new Set(matches)).slice(0, 6),
        });
    }
    if (input.url) {
        if (SUSPICIOUS_TLDS.test(input.url)) {
            indicators.push({
                id: "tld",
                label: "High-abuse domain ending",
                kind: "confirmed",
                severity: "medium",
                detail: "This domain ending is heavily used for throwaway phishing sites.",
                matches: [input.url],
            });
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
    }
    const pressure = Math.min(100, indicators.reduce((total, item) => total + SEVERITY_WEIGHT[item.severity], 0));
    return { indicators, pressure };
}
/* ------------------------------------------------------------ community -- */
const search_1 = require("../intelligence/search");
const registry_1 = require("../intelligence/enrichment/registry");
const admin_1 = require("../admin");
async function runCommunityStage(input) {
    var _a;
    const haystack = [input.text, (_a = input.url) !== null && _a !== void 0 ? _a : ""].filter(Boolean).join("\n");
    const entities = (0, search_1.extractEntities)(haystack);
    if (entities.length === 0) {
        return {
            checked: true,
            matches: [],
            coverageNote: "No identifiable entities found to check against the community database.",
        };
    }
    // This is a naive way, but works for the MVP. In a real app we'd construct a complex OR query
    // or use a dedicated search service.
    const reportsRef = admin_1.db.collection("reports");
    const snapshot = await reportsRef.where("status", "==", "verified").limit(50).get();
    const searchValues = entities.map(e => e.value.toLowerCase());
    const actualReports = [];
    snapshot.forEach(doc => {
        const data = doc.data();
        // Simulate searching through the report for these entities
        const text = ((data.title || "") + " " + (data.description || "")).toLowerCase();
        const hasMatch = searchValues.some(val => text.includes(val));
        if (hasMatch && actualReports.length < 5) {
            actualReports.push(Object.assign({ id: doc.id }, data));
        }
    });
    return {
        checked: true,
        matches: actualReports.map(r => ({ reportId: r.id, scamType: r.scam_type || "unknown", summary: r.title })),
        coverageNote: actualReports.length > 0
            ? `Found ${actualReports.length} related community report(s).`
            : "Checked community database, no known reports match this message's entities.",
    };
}
async function runEnrichmentStage(input) {
    var _a;
    const haystack = [input.text, (_a = input.url) !== null && _a !== void 0 ? _a : ""].filter(Boolean).join("\n");
    const entities = (0, search_1.extractEntities)(haystack);
    if (entities.length === 0) {
        return {
            performed: false,
            results: {},
            summaryNote: "No URLs, IPs, or domains found to enrich.",
        };
    }
    const results = {};
    let totalProviders = 0;
    for (const entity of entities) {
        if (entity.type === "url" || entity.type === "domain" || entity.type === "ip") {
            const enrichmentData = await registry_1.registry.enrichEntity(entity.type, entity.value);
            if (Object.keys(enrichmentData).length > 0) {
                results[entity.value] = enrichmentData;
                totalProviders += Object.keys(enrichmentData).length;
            }
        }
    }
    return {
        performed: true,
        results,
        summaryNote: `Enriched ${Object.keys(results).length} entities across ${totalProviders} intelligence sources.`,
    };
}
/* ------------------------------------------------------------------ ocr -- */
function skippedOcr(reason) {
    return { performed: false, extractedText: null, note: reason };
}
//# sourceMappingURL=stages.js.map