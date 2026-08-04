import { i as stringType, n as enumType, r as objectType } from "../_libs/zod.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/types-DY3RdHPq.js
objectType({
	inputType: enumType([
		"text",
		"url",
		"image",
		"qr"
	]),
	/** Message text, or the text decoded from a QR code. */
	text: stringType().max(2e4).optional(),
	/** A URL to inspect, or the URL a QR code encodes. */
	url: stringType().max(2048).optional(),
	/** data:image/...;base64,... — used for image OCR only. */
	imageDataUrl: stringType().max(9e6).optional(),
	imageName: stringType().max(200).optional()
});
/** Ordered, declarative stage registry. Insert new stages here — nothing else changes. */
var STAGE_ORDER = [
	{
		id: "input",
		label: "Input",
		description: "Normalizing what you submitted"
	},
	{
		id: "ocr",
		label: "OCR",
		description: "Reading text out of the image"
	},
	{
		id: "language",
		label: "Language",
		description: "Detecting language and script"
	},
	{
		id: "indicators",
		label: "Threat indicators",
		description: "Matching known fraud patterns"
	},
	{
		id: "community",
		label: "Community match",
		description: "Checking reports from other people"
	},
	{
		id: "enrichment",
		label: "External intelligence",
		description: "Querying threat intel sources"
	},
	{
		id: "reasoning",
		label: "AI reasoning",
		description: "Explaining what this means"
	},
	{
		id: "recommendation",
		label: "Recommendation",
		description: "What you should do next"
	}
];
var verdictTone = {
	safe: "safe",
	suspicious: "caution",
	fraud: "danger",
	unknown: "unknown"
};
var severityTone = {
	info: "unknown",
	low: "unknown",
	medium: "caution",
	high: "danger",
	critical: "danger"
};
/** Honest wording for a confidence number — used everywhere confidence is shown. */
function confidenceBand(confidence) {
	if (confidence >= 85) return {
		label: "High confidence",
		note: "The signals here are strong and consistent."
	};
	if (confidence >= 60) return {
		label: "Moderate confidence",
		note: "The pattern is familiar, but this is a judgement, not proof."
	};
	if (confidence >= 35) return {
		label: "Low confidence",
		note: "There is not enough evidence to be sure. Treat this as a hint only."
	};
	return {
		label: "Very low confidence",
		note: "We could not establish enough to judge this. Verify it yourself."
	};
}
//#endregion
export { verdictTone as i, confidenceBand as n, severityTone as r, STAGE_ORDER as t };
