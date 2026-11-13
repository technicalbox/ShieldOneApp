import { z } from "zod";

/**
 * ShieldOne scan contract.
 *
 * Trust Contract — the scanner never pretends certainty. Every report separates
 * confirmed indicators from suspicious patterns and from information we simply
 * do not have, and states its limitations as clearly as it states risk.
 */

export const SCAN_INPUT_TYPES = ["text", "url", "image", "qr"] as const;
export type ScanInputType = (typeof SCAN_INPUT_TYPES)[number];

export const VERDICTS = ["safe", "suspicious", "fraud", "unknown"] as const;
export type Verdict = (typeof VERDICTS)[number];

export const SEVERITIES = ["info", "low", "medium", "high", "critical"] as const;
export type Severity = (typeof SEVERITIES)[number];

/** How sure we are that a signal is real — never collapsed into the score alone. */
export const EVIDENCE_KINDS = ["confirmed", "suspicious", "missing"] as const;
export type EvidenceKind = (typeof EVIDENCE_KINDS)[number];

/* ------------------------------------------------------------------ */
/* Request                                                             */
/* ------------------------------------------------------------------ */

export const scanRequestSchema = z.object({
  inputType: z.enum(SCAN_INPUT_TYPES),
  /** Message text, or the text decoded from a QR code. */
  text: z.string().max(20_000).optional(),
  /** A URL to inspect, or the URL a QR code encodes. */
  url: z.string().max(2_048).optional(),
  /** data:image/...;base64,... — used for image OCR only. */
  imageDataUrl: z.string().max(9_000_000).optional(),
  imageName: z.string().max(200).optional(),
  forceFresh: z.boolean().optional(),
  allowCloudAiAnalysis: z.boolean().optional(),
});
export type ScanRequest = z.infer<typeof scanRequestSchema>;

/* ------------------------------------------------------------------ */
/* Typed stage payloads                                                */
/*                                                                     */
/* Every stage accepts one typed input and returns one typed output.   */
/* Stages never exchange untyped JSON blobs, so each one is unit       */
/* testable on its own and new stages can be inserted between existing */
/* ones without touching them.                                         */
/* ------------------------------------------------------------------ */

export type StageId =
  | "input"
  | "ocr"
  | "language"
  | "indicators"
  | "community"
  | "enrichment"
  | "reasoning"
  | "recommendation";

export type StageStatus = "pending" | "running" | "done" | "skipped" | "failed";

export type NormalizedInput = {
  inputType: ScanInputType;
  text: string;
  url: string | null;
  hasImage: boolean;
  characters: number;
};

export type OcrOutput = {
  performed: boolean;
  extractedText: string | null;
  note: string;
};

export type LanguageOutput = {
  code: string;
  name: string;
  confidence: number;
  script: string;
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
  /** Deterministic score contribution, 0–100. Context for the model, not a verdict. */
  pressure: number;
};

export type CommunityMatch = {
  source: string;
  reference: string;
  note: string;
};

export type CommunityOutput = {
  /** False means "we could not check", which is reported, never hidden. */
  checked: boolean;
  matches: CommunityMatch[];
  coverageNote: string;
};

export type EnrichmentOutput = {
  performed: boolean;
  results: Record<string, Record<string, any>>;
  summaryNote: string;
};

export type EvidenceItem = {
  quote: string;
  tactic: string;
  explanation: string;
  severity: Severity;
  kind: EvidenceKind;
};

export type ReasoningStep = {
  step: string;
  detail: string;
};

export type ReasoningOutput = {
  verdict: Verdict;
  verdictLabel: string;
  confidence: number;
  summary: string;
  evidence: EvidenceItem[];
  reasoning: ReasoningStep[];
  recommendation: string[];
  limitations: string[];
  model: string;
};

export type RecommendationOutput = {
  primary: string;
  steps: string[];
  uncertaintyNote: string;
};

/** The union of everything a stage can emit, tagged by stage id. */
export type StagePayload =
  | { id: "input"; data: NormalizedInput }
  | { id: "ocr"; data: OcrOutput }
  | { id: "language"; data: LanguageOutput }
  | { id: "indicators"; data: IndicatorOutput }
  | { id: "community"; data: CommunityOutput }
  | { id: "enrichment"; data: EnrichmentOutput }
  | { id: "reasoning"; data: ReasoningOutput }
  | { id: "recommendation"; data: RecommendationOutput };

export type StageTrace = {
  id: StageId;
  label: string;
  status: StageStatus;
  headline: string;
  durationMs: number;
  facts: string[];
};

/** Ordered, declarative stage registry. Insert new stages here — nothing else changes. */
export const STAGE_ORDER: ReadonlyArray<{
  id: StageId;
  label: string;
  description: string;
}> = [
  { id: "input", label: "Input", description: "Normalizing what you submitted" },
  { id: "ocr", label: "OCR", description: "Reading text out of the image" },
  { id: "language", label: "Language", description: "Detecting language and script" },
  {
    id: "indicators",
    label: "Threat indicators",
    description: "Matching known fraud patterns",
  },
  {
    id: "community",
    label: "Community match",
    description: "Checking reports from other people",
  },
  {
    id: "enrichment",
    label: "External intelligence",
    description: "Querying threat intel sources",
  },
  { id: "reasoning", label: "AI reasoning", description: "Explaining what this means" },
  {
    id: "recommendation",
    label: "Recommendation",
    description: "What you should do next",
  },
];

/* ------------------------------------------------------------------ */
/* Explainability schema — the shape every scan must return            */
/* ------------------------------------------------------------------ */

export type ScanReport = {
  id: string | null;
  inputType: ScanInputType;
  inputText: string;
  url: string | null;
  verdict: Verdict;
  verdictLabel: string;
  confidence: number;
  summary: string;
  evidence: EvidenceItem[];
  reasoning: ReasoningStep[];
  recommendation: string[];
  limitations: string[];
  stages: StageTrace[];
  model: string;
  createdAt: string;
  entities?: { type: string; value: string }[];
};

/** Server → client stream frames. */
export type ScanStreamEvent =
  | { type: "stage"; stage: StageTrace }
  | { type: "report"; report: ScanReport }
  | { type: "error"; message: string };

export const verdictTone: Record<Verdict, "safe" | "caution" | "danger" | "unknown"> = {
  safe: "safe",
  suspicious: "caution",
  fraud: "danger",
  unknown: "unknown",
};

export const severityTone: Record<Severity, "safe" | "caution" | "danger" | "unknown"> = {
  info: "unknown",
  low: "unknown",
  medium: "caution",
  high: "danger",
  critical: "danger",
};

/** Honest wording for a confidence number — used everywhere confidence is shown. */
export function confidenceBand(confidence: number): {
  label: string;
  note: string;
} {
  if (confidence >= 85)
    return {
      label: "High confidence",
      note: "The signals here are strong and consistent.",
    };
  if (confidence >= 60)
    return {
      label: "Moderate confidence",
      note: "The pattern is familiar, but this is a judgement, not proof.",
    };
  if (confidence >= 35)
    return {
      label: "Low confidence",
      note: "There is not enough evidence to be sure. Treat this as a hint only.",
    };
  return {
    label: "Very low confidence",
    note: "We could not establish enough to judge this. Verify it yourself.",
  };
}
