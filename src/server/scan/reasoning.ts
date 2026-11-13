import { callGateway, parseJsonLoose } from "./ai";
import type {
  CommunityOutput,
  IndicatorOutput,
  LanguageOutput,
  NormalizedInput,
  OcrOutput,
  ReasoningOutput,
  RecommendationOutput,
  EnrichmentOutput,
} from "./types";
import { SEVERITIES, VERDICTS, EVIDENCE_KINDS } from "./types";
import { z } from "zod";

export const OCR_MODEL = "gemini-flash-lite-latest";
export const REASONING_MODEL = "gemini-flash-lite-latest";

/* ------------------------------------------------------------------ OCR -- */

export async function runOcrStage(input: {
  imageDataUrl: string | null;
  inputType: string;
}): Promise<OcrOutput> {
  if (!input.imageDataUrl) {
    return {
      performed: false,
      extractedText: null,
      note: "No image was submitted, so there was nothing to read.",
    };
  }

  const raw = await callGateway({
    model: OCR_MODEL,
    maxTokens: 1200,
    messages: [
      {
        role: "system",
        content:
          "You transcribe text from screenshots exactly as written. Return only the transcription. If the image contains no readable text, return exactly: NO_TEXT_FOUND",
      },
      {
        role: "user",
        content: [
          { type: "text", text: "Transcribe every piece of text in this image." },
          { type: "image_url", image_url: { url: input.imageDataUrl } },
        ],
      },
    ],
  });

  const text = raw.trim();
  if (!text || text === "NO_TEXT_FOUND") {
    return {
      performed: true,
      extractedText: null,
      note: "No readable text was found in the image. The rest of the analysis has less to work with.",
    };
  }
  return {
    performed: true,
    extractedText: text,
    note: `Extracted ${text.length} characters of text from the image.`,
  };
}

/* ------------------------------------------------------------ reasoning -- */

const reasoningSchema = z.object({
  verdict: z.enum(VERDICTS),
  verdictLabel: z.string().min(1).max(60),
  confidence: z.number().min(0).max(100),
  summary: z.string().min(1).max(600),
  evidence: z
    .array(
      z.object({
        quote: z.string().min(1).max(300),
        tactic: z.string().min(1).max(80),
        explanation: z.string().min(1).max(400),
        severity: z.enum(SEVERITIES),
        kind: z.enum(EVIDENCE_KINDS),
      }),
    )
    .max(12),
  reasoning: z
    .array(z.object({ step: z.string().min(1).max(80), detail: z.string().min(1).max(400) }))
    .max(8),
  recommendation: z.array(z.string().min(1).max(240)).max(6),
  limitations: z.array(z.string().min(1).max(240)).max(6),
});

const SYSTEM_PROMPT = `You are ShieldOne's fraud analyst. You explain, you do not merely classify.

Trust Contract — obey it exactly:
- Never pretend certainty. If the evidence is thin, say so and lower the confidence.
- Distinguish three kinds of signal in every "kind" field:
  "confirmed"  — objectively present in the content (an amount, a link, a request for an OTP)
  "suspicious" — a pattern that suggests manipulation but needs context
  "missing"    — information you would need but do not have
- "limitations" must never be empty. State plainly what you could not verify.
- Quotes in "evidence" must be copied verbatim from the submitted content, character for character, so they can be highlighted in the original. Never paraphrase a quote.
- Recommendations are concrete actions a non-technical person can take today.
- Do not invent senders, companies, breach databases, or community reports.

Verdict values: "safe", "suspicious", "fraud", "unknown". Use "unknown" when there is genuinely not enough to judge.
Confidence is your certainty in the verdict, 0-100. Being unsure is a correct answer.

Reply with JSON only, matching this shape:
{"verdict":"","verdictLabel":"","confidence":0,"summary":"","evidence":[{"quote":"","tactic":"","explanation":"","severity":"info|low|medium|high|critical","kind":"confirmed|suspicious|missing"}],"reasoning":[{"step":"","detail":""}],"recommendation":[""],"limitations":[""]}`;

import { compressInputText, truncateForAi } from "../ai";

/**
 * Strips or redacts sensitive Personally Identifiable Information (PII)
 * before any text is transmitted to external AI APIs.
 */
export function sanitizePii(text: string): string {
  if (!text) return text;
  return text
    // Email addresses
    .replace(/[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+/g, "[REDACTED_EMAIL]")
    // Phone numbers (international, US, and 10-digit Indian numbers)
    .replace(/(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}\b/g, "[REDACTED_PHONE]")
    // OTPs, PINs, Verification codes
    .replace(/\b(?:otp|code|pin|password|passcode)(?:\s+(?:is|:|=))?[:\s\-–—]+([0-9]{4,8})\b/gi, (match, code) => {
      return match.replace(code, "[REDACTED_OTP]");
    })
    // Credit card / Bank account digits (12-19 digits)
    .replace(/\b(?:\d[ -]*?){13,19}\b/g, "[REDACTED_ACCOUNT_NUMBER]");
}

export async function runReasoningStage(input: {
  normalized: NormalizedInput;
  ocr: OcrOutput;
  language: LanguageOutput;
  indicators: IndicatorOutput;
  community: CommunityOutput;
  enrichment: EnrichmentOutput;
}): Promise<ReasoningOutput> {
  const content = [
    input.normalized.text,
    input.ocr.extractedText ? `Text read from the image:\n${input.ocr.extractedText}` : "",
  ]
    .filter(Boolean)
    .join("\n\n");

  // Sanitize PII before sending to external model
  const sanitizedContent = sanitizePii(content);
  const optimizedContent = truncateForAi(compressInputText(sanitizedContent));

  const detected =
    input.indicators.indicators.length > 0
      ? input.indicators.indicators
          .map(
            (i) =>
              `- ${i.label} (${i.kind}, ${i.severity}) matched: ${i.matches.join(", ")}`,
          )
          .join("\n")
      : "- none matched";

  const userPrompt = `SUBMITTED CONTENT (${input.normalized.inputType}):
"""
${optimizedContent || "(no text)"}
"""
${input.normalized.url ? `\nLINK UNDER REVIEW: ${input.normalized.url}` : ""}

DETERMINISTIC PRE-CHECKS (facts, not conclusions):
Language: ${input.language.name} (${input.language.script} script)
Pattern pressure score: ${input.indicators.pressure}/100
Matched patterns:
${detected}
Community reports: ${input.community.checked ? `${input.community.matches.length} match(es)` : "not available — treat as missing information"}
External Intelligence (Enrichment): ${input.enrichment.performed ? JSON.stringify(input.enrichment.results) : "not available"}

Analyse this for the person who received it. Explain why, quote the exact words that carry each tactic, and be explicit about what you cannot know.`;

  const maxRetries = 2;
  const models = [REASONING_MODEL, "gemini-1.5-flash"];
  let parsedData: any = null;
  let lastError: any = null;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    const modelToUse = models[Math.min(attempt, models.length - 1)];
    try {
      const raw = await callGateway({
        model: modelToUse,
        json: true,
        maxTokens: 2600,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: userPrompt },
        ],
      });

      const parsed = reasoningSchema.safeParse(parseJsonLoose(raw));
      if (parsed.success) {
        parsedData = parsed.data;
        break; // Success!
      } else {
        lastError = parsed.error;
        console.warn(`Zod validation failed on attempt ${attempt} with model ${modelToUse}:`, parsed.error.message);
      }
    } catch (err) {
      lastError = err;
      console.warn(`Gateway call failed on attempt ${attempt} with model ${modelToUse}:`, err);
    }
  }

  let data;
  let usedFallback = false;
  
  if (!parsedData) {
    console.error("All AI reasoning retries failed. Calculating deterministic fallback from local indicators.");
    const errorMsg = lastError?.message || "AI service unavailable";

    let fallbackVerdict: "safe" | "suspicious" | "fraud" | "unknown" = "suspicious";
    let fallbackLabel = "Suspicious Content (Deterministic)";
    let fallbackConfidence = Math.min(90, Math.max(50, input.indicators.pressure));

    // CRITICAL: Unknown content with 0 indicators must NEVER default to "safe" when AI fails
    if (input.indicators.indicators.length === 0) {
      fallbackVerdict = "unknown";
      fallbackLabel = "Unverified / Insufficient Evidence";
      fallbackConfidence = 35;
    } else if (
      input.indicators.pressure >= 20 ||
      input.indicators.indicators.some((i) => i.severity === "high" || i.severity === "critical")
    ) {
      fallbackVerdict = "fraud";
      fallbackLabel = "High Risk Threat (Deterministic)";
      fallbackConfidence = Math.min(95, 75 + input.indicators.pressure / 4);
    }

    const fallbackEvidence = input.indicators.indicators.map((i) => ({
      quote: i.matches[0] || i.label,
      tactic: i.kind,
      explanation: i.detail,
      severity: i.severity,
      kind: i.kind,
    }));

    if (fallbackEvidence.length === 0) {
      fallbackEvidence.push({
        quote: "No deterministic patterns matched",
        tactic: "insufficient_evidence",
        explanation:
          "No known phishing or fraud indicators were detected in local intelligence, but external AI verification was unavailable. Do not assume this content is safe without independent confirmation.",
        severity: "info" as any,
        kind: "missing" as any,
      });
    }

    data = {
      verdict: fallbackVerdict,
      verdictLabel: fallbackLabel,
      confidence: Math.round(fallbackConfidence),
      summary:
        input.indicators.indicators.length === 0
          ? `This content could not be verified by external AI analysis (${errorMsg}). No known threat signatures matched locally, but insufficient evidence exists to guarantee safety.`
          : `Analyzed deterministically via ShieldOne Local Intelligence DB (${input.indicators.indicators.length} indicator(s) matched). Note: AI reasoning was unavailable (${errorMsg}).`,
      evidence: fallbackEvidence,
      reasoning: [
        {
          step: "Local Rule Engine",
          detail: `Matched ${input.indicators.indicators.length} pattern(s) in local threat database.`,
        },
        {
          step: "Deterministic Scoring",
          detail: `Assigned ${Math.round(fallbackConfidence)}% confidence based on indicator pressure score (${input.indicators.pressure}).`,
        },
        { step: "AI Status", detail: `AI reasoning was bypassed/failed: ${errorMsg}` },
      ],
      recommendation: [
        "Do not click on unverified links or provide credentials.",
        "Verify the sender through an independent official channel.",
        "Never share OTPs, passwords, or personal identity documents.",
      ],
      limitations: [
        "Full generative AI explanation was unavailable; this verdict relies strictly on deterministic rules.",
        "Unknown content without matching threat signatures is never assumed safe.",
      ],
    } as any;
    usedFallback = true;
  } else {
    // Integrity Guard: AI cannot downgrade confirmed high/critical deterministic indicators to "safe"
    const hasConfirmedThreat = input.indicators.indicators.some(
      (i) => i.severity === "critical" || (i.kind === "confirmed" && i.severity === "high")
    );
    if (hasConfirmedThreat && (parsedData.verdict === "safe" || parsedData.confidence < 50)) {
      console.warn("Safety guard: Overriding AI 'safe' verdict due to confirmed deterministic threat indicators.");
      parsedData.verdict = "suspicious";
      parsedData.verdictLabel = "Suspicious Content (Deterministic Threat)";
      parsedData.confidence = Math.max(parsedData.confidence, 75);
      parsedData.limitations = parsedData.limitations || [];
      parsedData.limitations.push("AI classified content as safe, but deterministic threat rules detected confirmed high-risk indicators.");
    }
    data = parsedData;
  }

  const limitations =
    data.limitations.length > 0
      ? data.limitations
      : ["The sender's real identity cannot be confirmed from this content alone."];

  if (!input.community.checked) {
    limitations.push(input.community.coverageNote);
  }

  return {
    ...data,
    limitations,
    model: usedFallback ? "Deterministic Fallback" : REASONING_MODEL,
  };
}

/* ------------------------------------------------------- recommendation -- */

export function runRecommendationStage(input: {
  reasoning: ReasoningOutput;
}): RecommendationOutput {
  const { reasoning } = input;
  const primary =
    reasoning.recommendation[0] ??
    "Verify this through a channel you already trust before acting on it.";
  return {
    primary,
    steps: reasoning.recommendation.slice(1),
    uncertaintyNote:
      reasoning.confidence < 60
        ? "This verdict is not certain. Treat it as a prompt to verify, not as proof."
        : "Even at high confidence, verify anything that involves money or credentials.",
  };
}
