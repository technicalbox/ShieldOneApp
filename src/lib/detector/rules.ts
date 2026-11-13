import type { DeterministicRule, Severity } from "./types";

export const SEVERITY_WEIGHT: Record<Severity, number> = {
  info: 0,
  low: 6,
  medium: 14,
  high: 22,
  critical: 30,
};

export const SCRIPT_TESTS: Array<{ script: string; code: string; name: string; re: RegExp }> = [
  { script: "Devanagari", code: "hi", name: "Hindi", re: /[\u0900-\u097F]/ },
  { script: "Arabic", code: "ar", name: "Arabic", re: /[\u0600-\u06FF]/ },
  { script: "Han", code: "zh", name: "Chinese", re: /[\u4E00-\u9FFF]/ },
  { script: "Cyrillic", code: "ru", name: "Russian", re: /[\u0400-\u04FF]/ },
  { script: "Bengali", code: "bn", name: "Bengali", re: /[\u0980-\u09FF]/ },
  { script: "Tamil", code: "ta", name: "Tamil", re: /[\u0B80-\u0BFF]/ },
];

export const SUSPICIOUS_TLDS =
  /\.(?:zip|mov|top|xyz|click|country|gq|cf|tk|ml|rest|quest|cam|lol)(?:[/:?#]|$)/i;

export const RULES: DeterministicRule[] = [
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
    re: /\b(gift card|amazon pay voucher|google play card|steam card|crypto|bitcoin|usdt|eth|wire transfer|western union|moneygram)\b/gi,
  },
  {
    id: "secrecy",
    label: "Secrecy request",
    severity: "medium",
    kind: "suspicious",
    detail: "Instructions to conceal the interaction from family, staff, or advisors.",
    re: /\b(don't tell|do not (?:tell|discuss|mention)|keep this (?:between us|quiet|secret)|strictly confidential|before you talk to anyone)\b/gi,
  },
  {
    id: "credential-harvesting",
    label: "Credential harvesting attempt",
    severity: "critical",
    kind: "confirmed",
    detail: "Requests for passwords, OTPs, PINs, or recovery phrases that legitimate services never ask for.",
    re: /\b(share (?:your )?(?:otp|one[- ]time password|pin|password|seed phrase|secret recovery phrase|cvv)|enter (?:your )?(?:otp|pin|password))\b/gi,
  },
  {
    id: "impersonation",
    label: "Relationship or authority impersonation",
    severity: "high",
    kind: "suspicious",
    detail: "Claims to be someone you trust, often with a reason you cannot verify them.",
    re: /\b(this is (?:your|my)? ?(?:dad|mum|mom|son|daughter|boss|manager)|new number|lost my phone|changed my number|from the bank|from the police|calling from customs|calling from income tax)\b/gi,
  },
  {
    id: "threat",
    label: "Threat or consequence",
    severity: "high",
    kind: "suspicious",
    detail: "Warnings of arrest, blocking, or loss designed to trigger panic.",
    re: /\b(warrant|arrest|legal action|court summons|service (?:will be )?suspended|account (?:will be )?(?:blocked|frozen|terminated)|sim (?:will be )?deactivated)\b/gi,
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
