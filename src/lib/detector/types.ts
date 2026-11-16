/**
 * Portable detection types shared across client, web worker, and server runtimes.
 * Zero Node.js-only dependencies.
 */

export const SEVERITIES = ["info", "low", "medium", "high", "critical"] as const;
export type Severity = (typeof SEVERITIES)[number];

export const EVIDENCE_KINDS = ["confirmed", "suspicious", "missing"] as const;
export type EvidenceKind = (typeof EVIDENCE_KINDS)[number];

export const VERDICTS = ["safe", "caution", "suspicious", "spam", "fraud", "phishing", "malware", "unknown"] as const;
export type Verdict = (typeof VERDICTS)[number];

export type DeterministicRule = {
  id: string;
  label: string;
  severity: Severity;
  detail: string;
  kind: "confirmed" | "suspicious";
  re: RegExp;
};

export type Indicator = {
  id: string;
  label: string;
  kind: EvidenceKind;
  severity: Severity;
  detail: string;
  matches: string[];
};

export type IndicatorOutput = {
  indicators: Indicator[];
  pressure: number;
};

export type NormalizedInput = {
  inputType: string;
  text: string;
  url: string | null;
  hasImage: boolean;
  characters: number;
};

export type LanguageOutput = {
  code: string;
  name: string;
  confidence: number;
  script: string;
  /** Backwards compatibility alias for code */
  primary?: string;
};

export type UrlSecurityCheck = {
  isSafeTrusted: boolean;
  trustedDomain?: string;
  category?: string;
  riskReason?: string;
};

export type TrustedDomainRecord = {
  domain: string;
  category: string;
  confidence: number;
};

export type KeywordRecord = {
  keyword: string;
  weight: number;
  category: string;
  severity: Severity;
  language: string;
  source: string;
};

export type TldRecord = {
  tld: string;
  severity: Severity;
  source: string;
  notes?: string;
};

export type ClientThreatIndicator = {
  indicator_id: string;
  indicator_type: "url" | "domain" | "ip" | "keyword";
  lookup_value: string;
  raw_value?: string;
  category: "malware" | "c2" | "phishing" | "scam" | "vulnerability";
  severity: Severity;
  confidence_score: number;
  primary_family?: string;
  expires_at: string;
};

/**
 * Interface allowing the portable detector to query intelligence sources
 * (in-memory maps, SQLite WASM, or server SQLite) without coupling to the storage engine.
 */
export interface IntelligenceLookup {
  findKeywords(text: string): KeywordRecord[];
  checkTld(tld: string): TldRecord | null;
  checkTrustedDomain(hostname: string): TrustedDomainRecord | null;
  checkThreatIndicator?(indicator: string): ClientThreatIndicator | null;
}

export type DecisionResult = {
  shouldContinue: boolean; // true = escalate to AI / external providers
  verdict?: Verdict;
  verdictLabel?: string;
  confidence?: number;
  reasoning?: Array<{ step: string; detail: string }>;
  evidence?: Array<{ quote: string; tactic: string; explanation: string; severity: Severity; kind: EvidenceKind }>;
  summary?: string;
};

export type ScanContext = {
  url?: string | null;
  text?: string | null;
};
