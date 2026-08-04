"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.REASONING_MODEL = exports.OCR_MODEL = void 0;
exports.runOcrStage = runOcrStage;
exports.runReasoningStage = runReasoningStage;
exports.runRecommendationStage = runRecommendationStage;
const ai_1 = require("./ai");
const types_1 = require("./types");
const zod_1 = require("zod");
exports.OCR_MODEL = "google/gemini-2.5-flash";
exports.REASONING_MODEL = "google/gemini-2.5-pro";
/* ------------------------------------------------------------------ OCR -- */
async function runOcrStage(input) {
    if (!input.imageDataUrl) {
        return {
            performed: false,
            extractedText: null,
            note: "No image was submitted, so there was nothing to read.",
        };
    }
    const raw = await (0, ai_1.callGateway)({
        model: exports.OCR_MODEL,
        maxTokens: 1200,
        messages: [
            {
                role: "system",
                content: "You transcribe text from screenshots exactly as written. Return only the transcription. If the image contains no readable text, return exactly: NO_TEXT_FOUND",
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
const reasoningSchema = zod_1.z.object({
    verdict: zod_1.z.enum(types_1.VERDICTS),
    verdictLabel: zod_1.z.string().min(1).max(60),
    confidence: zod_1.z.number().min(0).max(100),
    summary: zod_1.z.string().min(1).max(600),
    evidence: zod_1.z
        .array(zod_1.z.object({
        quote: zod_1.z.string().min(1).max(300),
        tactic: zod_1.z.string().min(1).max(80),
        explanation: zod_1.z.string().min(1).max(400),
        severity: zod_1.z.enum(types_1.SEVERITIES),
        kind: zod_1.z.enum(types_1.EVIDENCE_KINDS),
    }))
        .max(12),
    reasoning: zod_1.z
        .array(zod_1.z.object({ step: zod_1.z.string().min(1).max(80), detail: zod_1.z.string().min(1).max(400) }))
        .max(8),
    recommendation: zod_1.z.array(zod_1.z.string().min(1).max(240)).max(6),
    limitations: zod_1.z.array(zod_1.z.string().min(1).max(240)).max(6),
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
async function runReasoningStage(input) {
    const content = [
        input.normalized.text,
        input.ocr.extractedText ? `Text read from the image:\n${input.ocr.extractedText}` : "",
    ]
        .filter(Boolean)
        .join("\n\n");
    const detected = input.indicators.indicators.length > 0
        ? input.indicators.indicators
            .map((i) => `- ${i.label} (${i.kind}, ${i.severity}) matched: ${i.matches.join(", ")}`)
            .join("\n")
        : "- none matched";
    const userPrompt = `SUBMITTED CONTENT (${input.normalized.inputType}):
"""
${content || "(no text)"}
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
    const raw = await (0, ai_1.callGateway)({
        model: exports.REASONING_MODEL,
        json: true,
        maxTokens: 2600,
        messages: [
            { role: "system", content: SYSTEM_PROMPT },
            { role: "user", content: userPrompt },
        ],
    });
    const parsed = reasoningSchema.safeParse((0, ai_1.parseJsonLoose)(raw));
    if (!parsed.success) {
        throw new Error("The analysis came back in an unexpected shape. Please try again.");
    }
    const data = parsed.data;
    const limitations = data.limitations.length > 0
        ? data.limitations
        : ["The sender's real identity cannot be confirmed from this content alone."];
    if (!input.community.checked) {
        limitations.push(input.community.coverageNote);
    }
    return {
        verdict: data.verdict,
        verdictLabel: data.verdictLabel,
        confidence: Math.round(data.confidence),
        summary: data.summary,
        evidence: data.evidence,
        reasoning: data.reasoning,
        recommendation: data.recommendation,
        limitations: limitations.slice(0, 8),
        model: exports.REASONING_MODEL,
    };
}
/* ------------------------------------------------------- recommendation -- */
function runRecommendationStage(input) {
    var _a;
    const { reasoning } = input;
    const primary = (_a = reasoning.recommendation[0]) !== null && _a !== void 0 ? _a : "Verify this through a channel you already trust before acting on it.";
    return {
        primary,
        steps: reasoning.recommendation.slice(1),
        uncertaintyNote: reasoning.confidence < 60
            ? "This verdict is not certain. Treat it as a prompt to verify, not as proof."
            : "Even at high confidence, verify anything that involves money or credentials.",
    };
}
//# sourceMappingURL=reasoning.js.map