import { t as GoogleGenAI } from "../_libs/@google/genai.mjs";
import { a as stringType, i as objectType, n as enumType, r as numberType, t as arrayType } from "../_libs/zod.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/reasoning-CVj5RPP4.js
var GatewayError = class extends Error {
	status;
	constructor(status, message) {
		super(message);
		this.status = status;
		this.name = "GatewayError";
	}
};
async function callGateway(options) {
	const key = process.env.GEMINI_API_KEY;
	if (!key) throw new GatewayError(500, "GEMINI_API_KEY is missing.");
	const ai = new GoogleGenAI({ apiKey: key });
	const contents = options.messages.map((msg) => {
		let parts = [];
		if (typeof msg.content === "string") parts = [{ text: msg.content }];
		else parts = msg.content.map((part) => {
			if (part.type === "text") return { text: part.text };
			if (part.type === "image_url") {
				const match = part.image_url.url.match(/^data:(image\/\w+);base64,(.*)$/);
				if (match) return { inlineData: {
					mimeType: match[1],
					data: match[2]
				} };
				throw new Error("Unsupported image format");
			}
			return { text: "" };
		});
		return {
			role: msg.role === "system" ? "model" : "user",
			parts
		};
	});
	const response = await ai.models.generateContent({
		model: options.model,
		contents,
		config: {
			maxOutputTokens: options.maxTokens ?? 2400,
			responseMimeType: options.json ? "application/json" : "text/plain"
		}
	});
	if (!response.text) throw new GatewayError(500, "The analysis service returned an empty response.");
	return response.text;
}
/** Models tolerate fenced JSON; strip it before parsing. */
function parseJsonLoose(raw) {
	const candidate = raw.trim().replace(/^```(?:json)?/i, "").replace(/```$/, "").trim();
	try {
		return JSON.parse(candidate);
	} catch {
		const start = candidate.indexOf("{");
		const end = candidate.lastIndexOf("}");
		if (start >= 0 && end > start) return JSON.parse(candidate.slice(start, end + 1));
		throw new Error("The analysis service returned an unreadable response.");
	}
}
/**
* ShieldOne scan contract.
*
* Trust Contract — the scanner never pretends certainty. Every report separates
* confirmed indicators from suspicious patterns and from information we simply
* do not have, and states its limitations as clearly as it states risk.
*/
var SCAN_INPUT_TYPES = [
	"text",
	"url",
	"image",
	"qr"
];
var VERDICTS = [
	"safe",
	"suspicious",
	"fraud",
	"unknown"
];
var SEVERITIES = [
	"info",
	"low",
	"medium",
	"high",
	"critical"
];
/** How sure we are that a signal is real — never collapsed into the score alone. */
var EVIDENCE_KINDS = [
	"confirmed",
	"suspicious",
	"missing"
];
objectType({
	inputType: enumType(SCAN_INPUT_TYPES),
	/** Message text, or the text decoded from a QR code. */
	text: stringType().max(2e4).optional(),
	/** A URL to inspect, or the URL a QR code encodes. */
	url: stringType().max(2048).optional(),
	/** data:image/...;base64,... — used for image OCR only. */
	imageDataUrl: stringType().max(9e6).optional(),
	imageName: stringType().max(200).optional()
});
var OCR_MODEL = "google/gemini-2.5-flash";
var REASONING_MODEL = "google/gemini-2.5-pro";
async function runOcrStage(input) {
	if (!input.imageDataUrl) return {
		performed: false,
		extractedText: null,
		note: "No image was submitted, so there was nothing to read."
	};
	const text = (await callGateway({
		model: OCR_MODEL,
		maxTokens: 1200,
		messages: [{
			role: "system",
			content: "You transcribe text from screenshots exactly as written. Return only the transcription. If the image contains no readable text, return exactly: NO_TEXT_FOUND"
		}, {
			role: "user",
			content: [{
				type: "text",
				text: "Transcribe every piece of text in this image."
			}, {
				type: "image_url",
				image_url: { url: input.imageDataUrl }
			}]
		}]
	})).trim();
	if (!text || text === "NO_TEXT_FOUND") return {
		performed: true,
		extractedText: null,
		note: "No readable text was found in the image. The rest of the analysis has less to work with."
	};
	return {
		performed: true,
		extractedText: text,
		note: `Extracted ${text.length} characters of text from the image.`
	};
}
var reasoningSchema = objectType({
	verdict: enumType(VERDICTS),
	verdictLabel: stringType().min(1).max(60),
	confidence: numberType().min(0).max(100),
	summary: stringType().min(1).max(600),
	evidence: arrayType(objectType({
		quote: stringType().min(1).max(300),
		tactic: stringType().min(1).max(80),
		explanation: stringType().min(1).max(400),
		severity: enumType(SEVERITIES),
		kind: enumType(EVIDENCE_KINDS)
	})).max(12),
	reasoning: arrayType(objectType({
		step: stringType().min(1).max(80),
		detail: stringType().min(1).max(400)
	})).max(8),
	recommendation: arrayType(stringType().min(1).max(240)).max(6),
	limitations: arrayType(stringType().min(1).max(240)).max(6)
});
var SYSTEM_PROMPT = `You are ShieldOne's fraud analyst. You explain, you do not merely classify.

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
	const content = [input.normalized.text, input.ocr.extractedText ? `Text read from the image:\n${input.ocr.extractedText}` : ""].filter(Boolean).join("\n\n");
	const detected = input.indicators.indicators.length > 0 ? input.indicators.indicators.map((i) => `- ${i.label} (${i.kind}, ${i.severity}) matched: ${i.matches.join(", ")}`).join("\n") : "- none matched";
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
	const raw = await callGateway({
		model: REASONING_MODEL,
		json: true,
		maxTokens: 2600,
		messages: [{
			role: "system",
			content: SYSTEM_PROMPT
		}, {
			role: "user",
			content: userPrompt
		}]
	});
	const parsed = reasoningSchema.safeParse(parseJsonLoose(raw));
	if (!parsed.success) throw new Error("The analysis came back in an unexpected shape. Please try again.");
	const data = parsed.data;
	const limitations = data.limitations.length > 0 ? data.limitations : ["The sender's real identity cannot be confirmed from this content alone."];
	if (!input.community.checked) limitations.push(input.community.coverageNote);
	return {
		verdict: data.verdict,
		verdictLabel: data.verdictLabel,
		confidence: Math.round(data.confidence),
		summary: data.summary,
		evidence: data.evidence,
		reasoning: data.reasoning,
		recommendation: data.recommendation,
		limitations: limitations.slice(0, 8),
		model: REASONING_MODEL
	};
}
function runRecommendationStage(input) {
	const { reasoning } = input;
	return {
		primary: reasoning.recommendation[0] ?? "Verify this through a channel you already trust before acting on it.",
		steps: reasoning.recommendation.slice(1),
		uncertaintyNote: reasoning.confidence < 60 ? "This verdict is not certain. Treat it as a prompt to verify, not as proof." : "Even at high confidence, verify anything that involves money or credentials."
	};
}
//#endregion
export { runOcrStage, runReasoningStage, runRecommendationStage };
