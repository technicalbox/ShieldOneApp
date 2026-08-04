"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.severityTone = exports.verdictTone = exports.STAGE_ORDER = exports.scanRequestSchema = exports.EVIDENCE_KINDS = exports.SEVERITIES = exports.VERDICTS = exports.SCAN_INPUT_TYPES = void 0;
exports.confidenceBand = confidenceBand;
const zod_1 = require("zod");
/**
 * ShieldOne scan contract.
 *
 * Trust Contract — the scanner never pretends certainty. Every report separates
 * confirmed indicators from suspicious patterns and from information we simply
 * do not have, and states its limitations as clearly as it states risk.
 */
exports.SCAN_INPUT_TYPES = ["text", "url", "image", "qr"];
exports.VERDICTS = ["safe", "suspicious", "fraud", "unknown"];
exports.SEVERITIES = ["info", "low", "medium", "high", "critical"];
/** How sure we are that a signal is real — never collapsed into the score alone. */
exports.EVIDENCE_KINDS = ["confirmed", "suspicious", "missing"];
/* ------------------------------------------------------------------ */
/* Request                                                             */
/* ------------------------------------------------------------------ */
exports.scanRequestSchema = zod_1.z.object({
    inputType: zod_1.z.enum(exports.SCAN_INPUT_TYPES),
    /** Message text, or the text decoded from a QR code. */
    text: zod_1.z.string().max(20_000).optional(),
    /** A URL to inspect, or the URL a QR code encodes. */
    url: zod_1.z.string().max(2_048).optional(),
    /** data:image/...;base64,... — used for image OCR only. */
    imageDataUrl: zod_1.z.string().max(9_000_000).optional(),
    imageName: zod_1.z.string().max(200).optional(),
});
/** Ordered, declarative stage registry. Insert new stages here — nothing else changes. */
exports.STAGE_ORDER = [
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
exports.verdictTone = {
    safe: "safe",
    suspicious: "caution",
    fraud: "danger",
    unknown: "unknown",
};
exports.severityTone = {
    info: "unknown",
    low: "unknown",
    medium: "caution",
    high: "danger",
    critical: "danger",
};
/** Honest wording for a confidence number — used everywhere confidence is shown. */
function confidenceBand(confidence) {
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
//# sourceMappingURL=types.js.map