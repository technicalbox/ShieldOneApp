globalThis.__nitro_main__ = import.meta.url;
import { a as toEventHandler, i as defineLazyEventHandler, n as HTTPError, o as toRequest, r as defineEventHandler, t as H3Core } from "./_libs/h3+rou3+srvx.mjs";
import { r as NodeResponse } from "./_libs/h3-v2+rou3+srvx.mjs";
import { t as GoogleGenAI } from "./_libs/@google/genai.mjs";
import { a as getApps, i as cert, n as getAuth, o as initializeApp, r as getFirestore, t as getStorage } from "./_libs/firebase-admin+[...].mjs";
import { a as stringType, i as objectType, n as enumType, r as numberType, t as arrayType } from "./_libs/zod.mjs";
//#region #nitro-vite-setup
function lazyService(loader) {
	let promise, mod;
	return { fetch(req) {
		if (mod) return mod.fetch(req);
		if (!promise) promise = loader().then((_mod) => mod = _mod.default || _mod);
		return promise.then((mod) => mod.fetch(req));
	} };
}
var services = { ["ssr"]: lazyService(() => import("./_ssr/ssr.mjs")) };
globalThis.__nitro_vite_envs__ = services;
//#endregion
//#region node_modules/nitro/dist/runtime/internal/route-rules.mjs
var headers = ((m) => function headersRouteRule(event) {
	for (const [key, value] of Object.entries(m.options || {})) event.res.headers.set(key, value);
});
//#endregion
//#region src/server/admin.ts
if (!getApps().length) try {
	if (process.env.FIREBASE_SERVICE_ACCOUNT_KEY) {
		const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY);
		initializeApp({ credential: cert(serviceAccount) });
	} else initializeApp();
} catch (e) {
	console.warn("Failed to initialize Firebase Admin with service account, falling back to default.", e);
	initializeApp();
}
var db = getFirestore();
var auth = getAuth();
getStorage();
//#endregion
//#region src/server/providers/virustotal/VirusTotalProvider.ts
var VirusTotalProvider = {
	id: "virustotal",
	name: "VirusTotal",
	supports: (type) => [
		"url",
		"domain",
		"ip"
	].includes(type),
	enrich: async (type, value) => {
		const apiKey = process.env.VIRUSTOTAL_API_KEY;
		if (!apiKey) {
			console.warn("[VirusTotal] Missing API key, skipping enrichment.");
			return null;
		}
		try {
			let endpoint = "";
			if (type === "url") endpoint = `https://www.virustotal.com/api/v3/urls/${Buffer.from(value).toString("base64").replace(/=/g, "")}`;
			else if (type === "domain") endpoint = `https://www.virustotal.com/api/v3/domains/${value}`;
			else if (type === "ip") endpoint = `https://www.virustotal.com/api/v3/ip_addresses/${value}`;
			if (!endpoint) return null;
			const response = await fetch(endpoint, {
				method: "GET",
				headers: {
					"x-apikey": apiKey,
					"Accept": "application/json"
				}
			});
			if (!response.ok) {
				if (response.status === 404) return null;
				throw new Error(`VirusTotal API error: ${response.statusText}`);
			}
			const { data } = await response.json();
			const stats = data?.attributes?.last_analysis_stats || {};
			const maliciousCount = (stats.malicious || 0) + (stats.suspicious || 0);
			const totalCount = (stats.harmless || 0) + (stats.undetected || 0) + maliciousCount;
			const malicious = maliciousCount > 0;
			const score = totalCount > 0 ? Math.round(maliciousCount / totalCount * 100) : 0;
			const tags = [];
			if (malicious) tags.push("malicious_detected");
			if (data?.attributes?.categories) {
				const cats = Object.values(data.attributes.categories);
				tags.push(...Array.from(new Set(cats)).slice(0, 3));
			}
			return {
				provider: "VirusTotal",
				malicious,
				score,
				tags,
				raw_data: { stats }
			};
		} catch (error) {
			console.error("[VirusTotal] Error enriching:", error);
			return null;
		}
	}
};
//#endregion
//#region src/server/providers/abuseipdb/AbuseIPDBProvider.ts
var AbuseIPDBProvider = {
	id: "abuseipdb",
	name: "AbuseIPDB",
	supports: (type) => type === "ip",
	enrich: async (type, value) => {
		const apiKey = process.env.ABUSEIPDB_API_KEY;
		if (!apiKey) {
			console.warn("[AbuseIPDB] Missing API key, skipping enrichment.");
			return null;
		}
		try {
			const response = await fetch(`https://api.abuseipdb.com/api/v2/check?ipAddress=${value}&maxAgeInDays=90`, {
				method: "GET",
				headers: {
					"Key": apiKey,
					"Accept": "application/json"
				}
			});
			if (!response.ok) throw new Error(`AbuseIPDB API error: ${response.statusText}`);
			const { data } = await response.json();
			const score = data.abuseConfidenceScore || 0;
			const malicious = score >= 50;
			const tags = [];
			if (data.usageType) tags.push(data.usageType);
			if (data.isp) tags.push(data.isp);
			return {
				provider: "AbuseIPDB",
				malicious,
				score,
				tags,
				raw_data: {
					totalReports: data.totalReports,
					countryCode: data.countryCode,
					domain: data.domain
				}
			};
		} catch (error) {
			console.error("[AbuseIPDB] Error enriching:", error);
			return null;
		}
	}
};
//#endregion
//#region src/server/providers/google/SafeBrowsingProvider.ts
var SafeBrowsingProvider = {
	id: "safebrowsing",
	name: "Google Safe Browsing",
	supports: (type) => type === "url",
	enrich: async (type, value) => {
		const apiKey = process.env.SAFEBROWSING_API_KEY;
		if (!apiKey) {
			console.warn("[SafeBrowsing] Missing API key, skipping enrichment.");
			return null;
		}
		try {
			const response = await fetch(`https://safebrowsing.googleapis.com/v4/threatMatches:find?key=${apiKey}`, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					client: {
						clientId: "shieldone-scanner",
						clientVersion: "1.0.0"
					},
					threatInfo: {
						threatTypes: [
							"MALWARE",
							"SOCIAL_ENGINEERING",
							"UNWANTED_SOFTWARE",
							"POTENTIALLY_HARMFUL_APPLICATION"
						],
						platformTypes: ["ANY_PLATFORM"],
						threatEntryTypes: ["URL"],
						threatEntries: [{ url: value }]
					}
				})
			});
			if (!response.ok) throw new Error(`SafeBrowsing API error: ${response.statusText}`);
			const data = await response.json();
			const isMalicious = data.matches && data.matches.length > 0;
			const tags = [];
			if (isMalicious) data.matches.forEach((match) => {
				if (!tags.includes(match.threatType)) tags.push(match.threatType.toLowerCase().replace(/_/g, " "));
			});
			return {
				provider: "Google Safe Browsing",
				malicious: isMalicious,
				score: isMalicious ? 100 : 0,
				tags,
				raw_data: { matches: data.matches || [] }
			};
		} catch (error) {
			console.error("[SafeBrowsing] Error enriching:", error);
			return null;
		}
	}
};
//#endregion
//#region src/server/providers/whois/WhoisProvider.ts
var WhoisProvider = {
	id: "whois_apininjas",
	name: "WHOIS (API Ninjas)",
	supports: (type) => type === "domain",
	enrich: async (type, value) => {
		const apiKey = process.env.API_NINJAS_KEY;
		if (!apiKey) {
			console.warn("[WHOIS] Missing API key, skipping enrichment.");
			return null;
		}
		try {
			const response = await fetch(`https://api.api-ninjas.com/v1/whois?domain=${value}`, {
				method: "GET",
				headers: { "X-Api-Key": apiKey }
			});
			if (!response.ok) throw new Error(`WHOIS API error: ${response.statusText}`);
			const data = await response.json();
			let score = 0;
			let malicious = false;
			const tags = [];
			if (data.creation_date) {
				const creationDate = /* @__PURE__ */ new Date(data.creation_date * 1e3);
				const ageInDays = (Date.now() - creationDate.getTime()) / 864e5;
				if (ageInDays < 30) {
					score = 80;
					malicious = true;
					tags.push("newly_registered");
				} else if (ageInDays < 90) {
					score = 40;
					tags.push("recently_registered");
				}
			}
			if (data.registrar && (data.registrar.toLowerCase().includes("namecheap") || data.registrar.toLowerCase().includes("godaddy"))) tags.push("retail_registrar");
			return {
				provider: "WHOIS",
				malicious,
				score,
				tags,
				raw_data: {
					registrar: data.registrar,
					creation_date: data.creation_date,
					expiration_date: data.expiration_date,
					emails: data.emails
				}
			};
		} catch (error) {
			console.error("[WHOIS] Error enriching:", error);
			return null;
		}
	}
};
//#endregion
//#region src/server/providers/registry/ProviderRegistry.ts
var ProviderRegistry = class {
	providers = [];
	constructor() {
		this.register(VirusTotalProvider);
		this.register(AbuseIPDBProvider);
		this.register(SafeBrowsingProvider);
		this.register(WhoisProvider);
	}
	register(provider) {
		this.providers.push(provider);
	}
	getProvidersFor(type) {
		return this.providers.filter((p) => p.supports(type));
	}
	async enrichEntity(type, value) {
		const applicableProviders = this.getProvidersFor(type);
		if (applicableProviders.length === 0) return {};
		const results = {};
		const promises = applicableProviders.map(async (provider) => {
			try {
				const cacheRef = db.collection("enrichment_cache").doc(`${provider.id}_${value}`);
				const cachedDoc = await cacheRef.get();
				if (cachedDoc.exists) {
					const cached = cachedDoc.data();
					if ((Date.now() - new Date(cached?.created_at).getTime()) / 36e5 < 24) {
						results[provider.id] = cached?.result;
						return;
					}
				}
				const timeoutPromise = new Promise((_, reject) => setTimeout(() => reject(/* @__PURE__ */ new Error("Provider timeout")), 5e3));
				const result = await Promise.race([provider.enrich(type, value), timeoutPromise]);
				if (result) {
					results[provider.id] = result;
					await cacheRef.set({
						provider_id: provider.id,
						entity_value: value,
						result,
						created_at: (/* @__PURE__ */ new Date()).toISOString()
					});
				}
			} catch (error) {
				console.error(`Provider ${provider.id} failed to enrich ${value}:`, error);
			}
		});
		await Promise.allSettled(promises);
		return results;
	}
};
var registry = new ProviderRegistry();
//#endregion
//#region api/health.ts
async function GET(request) {
	const status = {
		status: "ok",
		version: "1.0.0",
		timestamp: (/* @__PURE__ */ new Date()).toISOString(),
		services: {
			api: "up",
			firestore: "unknown",
			providers: "unknown",
			gemini: "unknown"
		}
	};
	try {
		await db.collection("health_check").limit(1).get();
		status.services.firestore = "up";
	} catch (e) {
		status.services.firestore = "down";
		status.status = "degraded";
	}
	try {
		const providerCount = registry.getProvidersFor("domain").length + registry.getProvidersFor("ip").length;
		status.services.providers = providerCount > 0 ? "up" : "down";
	} catch (e) {
		status.services.providers = "error";
	}
	if (process.env["GEMINI_API_KEY"]) status.services.gemini = "configured";
	else {
		status.services.gemini = "missing_key";
		status.status = "degraded";
	}
	const statusCode = status.status === "ok" ? 200 : 503;
	return new Response(JSON.stringify(status), {
		status: statusCode,
		headers: { "Content-Type": "application/json" }
	});
}
//#endregion
//#region server/api/health.ts
var health_default = defineEventHandler(async (event) => {
	return await GET(toRequest(event));
});
//#endregion
//#region src/server/intelligence/search.ts
/**
* Extracts entities from raw text.
*/
function extractEntities(text) {
	const entities = [];
	const phones = text.match(/(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/g);
	if (phones) phones.forEach((p) => entities.push({
		type: "phone",
		value: p
	}));
	const urls = text.match(/https?:\/\/(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_\+.~#?&//=]*)/g);
	if (urls) urls.forEach((u) => entities.push({
		type: "url",
		value: u
	}));
	const emails = text.match(/([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9._-]+)/gi);
	if (emails) emails.forEach((e) => entities.push({
		type: "email",
		value: e
	}));
	const upis = text.match(/[a-zA-Z0-9_.-]+@[a-zA-Z]{3,}/g);
	if (upis) upis.forEach((u) => {
		if (!emails?.includes(u)) entities.push({
			type: "upi",
			value: u
		});
	});
	return entities;
}
//#endregion
//#region src/server/scan/stages.ts
/**
* Deterministic pipeline stages.
*
* Each stage is a pure function of one typed input to one typed output, so it
* can be tested alone and new stages (spam, brand verification, WHOIS,
* VirusTotal, threat intel) can be inserted without editing the others.
*/
function runInputStage(request) {
	const text = (request.text ?? "").trim();
	const url = (request.url ?? "").trim() || null;
	return {
		inputType: request.inputType,
		text,
		url,
		hasImage: Boolean(request.imageDataUrl),
		characters: text.length
	};
}
var SCRIPT_TESTS = [
	{
		script: "Devanagari",
		code: "hi",
		name: "Hindi",
		re: /[\u0900-\u097F]/
	},
	{
		script: "Arabic",
		code: "ar",
		name: "Arabic",
		re: /[\u0600-\u06FF]/
	},
	{
		script: "Han",
		code: "zh",
		name: "Chinese",
		re: /[\u4E00-\u9FFF]/
	},
	{
		script: "Cyrillic",
		code: "ru",
		name: "Russian",
		re: /[\u0400-\u04FF]/
	},
	{
		script: "Bengali",
		code: "bn",
		name: "Bengali",
		re: /[\u0980-\u09FF]/
	},
	{
		script: "Tamil",
		code: "ta",
		name: "Tamil",
		re: /[\u0B80-\u0BFF]/
	}
];
function runLanguageStage(input) {
	const text = input.text;
	if (!text) return {
		code: "und",
		name: "Undetermined",
		confidence: 0,
		script: "Unknown"
	};
	for (const test of SCRIPT_TESTS) if (test.re.test(text)) return {
		code: test.code,
		name: test.name,
		confidence: 78,
		script: test.script
	};
	return {
		code: "en",
		name: "English",
		confidence: 72,
		script: "Latin"
	};
}
var SEVERITY_WEIGHT = {
	info: 0,
	low: 6,
	medium: 14,
	high: 22,
	critical: 30
};
var RULES = [
	{
		id: "urgency",
		label: "Urgency pressure",
		severity: "medium",
		kind: "suspicious",
		detail: "Language that pushes for an immediate decision, leaving no time to verify.",
		re: /\b(urgent(?:ly)?|immediately|right now|asap|within \d+ (?:minutes|hours)|last warning|final notice|expires? (?:today|soon))\b/gi
	},
	{
		id: "money",
		label: "Money request",
		severity: "high",
		kind: "confirmed",
		detail: "An explicit amount of money is being requested or promised.",
		re: /(?:₹|rs\.?\s?|inr\s?|\$|usd\s?|€|£)\s?\d[\d,]*(?:\.\d+)?(?:\s?(?:k|lakh|lakhs|crore|million))?/gi
	},
	{
		id: "payment-rails",
		label: "Untraceable payment channel",
		severity: "high",
		kind: "confirmed",
		detail: "Payment methods that cannot be reversed once sent.",
		re: /\b(upi|gift card|google play card|itunes|bitcoin|btc|usdt|crypto|western union|wire transfer|paytm|phonepe|gpay)\b/gi
	},
	{
		id: "credentials",
		label: "Credential harvesting",
		severity: "critical",
		kind: "confirmed",
		detail: "Requests for secrets no legitimate organisation ever asks for.",
		re: /\b(otp|one[- ]time password|cvv|pin\b|password|net ?banking|aadhaar|social security|ssn|seed phrase)\b/gi
	},
	{
		id: "impersonation",
		label: "Relationship or authority impersonation",
		severity: "high",
		kind: "suspicious",
		detail: "Claims to be someone you trust, often with a reason you cannot verify them.",
		re: /\b(this is (?:your|my)? ?(?:dad|mum|mom|son|daughter|boss|manager)|new number|lost my phone|changed my number|from the bank|customs|police|income tax|courier)\b/gi
	},
	{
		id: "secrecy",
		label: "Secrecy request",
		severity: "medium",
		kind: "suspicious",
		detail: "Asking you not to involve anyone else isolates you from a sanity check.",
		re: /\b(don'?t tell|keep this (?:between us|confidential|secret)|do not inform|without telling)\b/gi
	},
	{
		id: "reward",
		label: "Unsolicited reward",
		severity: "medium",
		kind: "suspicious",
		detail: "Winnings, refunds, or offers you never applied for.",
		re: /\b(you (?:have )?won|congratulations|lucky winner|cash ?back|refund approved|claim your|free gift)\b/gi
	},
	{
		id: "threat",
		label: "Threat or consequence",
		severity: "high",
		kind: "suspicious",
		detail: "Warnings of arrest, blocking, or loss designed to trigger panic.",
		re: /\b(account (?:will be )?(?:blocked|suspended|frozen)|legal action|arrest|fine of|blacklist|kyc (?:pending|expired))\b/gi
	},
	{
		id: "shortlink",
		label: "Shortened or masked link",
		severity: "medium",
		kind: "confirmed",
		detail: "Short links hide where you actually land.",
		re: /\b(?:bit\.ly|tinyurl\.com|t\.co|goo\.gl|rb\.gy|cutt\.ly|is\.gd|shorturl\.at)\/\S+/gi
	},
	{
		id: "raw-ip",
		label: "Raw IP address link",
		severity: "high",
		kind: "confirmed",
		detail: "Legitimate services use domain names, not bare IP addresses.",
		re: /https?:\/\/\d{1,3}(?:\.\d{1,3}){3}\S*/gi
	}
];
var SUSPICIOUS_TLDS = /\.(?:zip|mov|top|xyz|click|country|gq|cf|tk|ml|rest|quest|cam|lol)(?:[/:?#]|$)/i;
function runIndicatorStage(input) {
	const haystack = [input.text, input.url ?? ""].filter(Boolean).join("\n");
	const indicators = [];
	for (const rule of RULES) {
		const matches = Array.from(haystack.matchAll(rule.re)).map((m) => m[0]);
		if (matches.length === 0) continue;
		indicators.push({
			id: rule.id,
			label: rule.label,
			kind: rule.kind,
			severity: rule.severity,
			detail: rule.detail,
			matches: Array.from(new Set(matches)).slice(0, 6)
		});
	}
	if (input.url) {
		if (SUSPICIOUS_TLDS.test(input.url)) indicators.push({
			id: "tld",
			label: "High-abuse domain ending",
			kind: "confirmed",
			severity: "medium",
			detail: "This domain ending is heavily used for throwaway phishing sites.",
			matches: [input.url]
		});
		if (/[а-яА-Я]|xn--/.test(input.url)) indicators.push({
			id: "homoglyph",
			label: "Look-alike domain characters",
			kind: "confirmed",
			severity: "high",
			detail: "The address uses characters that imitate a familiar brand name.",
			matches: [input.url]
		});
	}
	return {
		indicators,
		pressure: Math.min(100, indicators.reduce((total, item) => total + SEVERITY_WEIGHT[item.severity], 0))
	};
}
async function runCommunityStage(input) {
	const entities = extractEntities([input.text, input.url ?? ""].filter(Boolean).join("\n"));
	if (entities.length === 0) return {
		checked: true,
		matches: [],
		coverageNote: "No identifiable entities found to check against the community database."
	};
	const snapshot = await db.collection("reports").where("status", "==", "verified").limit(50).get();
	const searchValues = entities.map((e) => e.value.toLowerCase());
	const actualReports = [];
	snapshot.forEach((doc) => {
		const data = doc.data();
		const text = ((data.title || "") + " " + (data.description || "")).toLowerCase();
		if (searchValues.some((val) => text.includes(val)) && actualReports.length < 5) actualReports.push({
			id: doc.id,
			...data
		});
	});
	return {
		checked: true,
		matches: actualReports.map((r) => ({
			source: "ShieldOne Community",
			reference: `Report ${r.id} (${r.scamType || "unknown"})`,
			note: r.title || "No summary provided"
		})),
		coverageNote: actualReports.length > 0 ? `Found ${actualReports.length} related community report(s).` : "Checked community database, no known reports match this message's entities."
	};
}
async function runEnrichmentStage(input) {
	const entities = extractEntities([input.text, input.url ?? ""].filter(Boolean).join("\n"));
	if (entities.length === 0) return {
		performed: false,
		results: {},
		summaryNote: "No URLs, IPs, or domains found to enrich."
	};
	const results = {};
	let totalProviders = 0;
	for (const entity of entities) if (entity.type === "url" || entity.type === "domain" || entity.type === "ip") {
		const enrichmentData = await registry.enrichEntity(entity.type, entity.value);
		if (Object.keys(enrichmentData).length > 0) {
			results[entity.value] = enrichmentData;
			totalProviders += Object.keys(enrichmentData).length;
		}
	}
	return {
		performed: true,
		results,
		summaryNote: `Enriched ${Object.keys(results).length} entities across ${totalProviders} intelligence sources.`
	};
}
//#endregion
//#region src/server/scan/ai.ts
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
//#endregion
//#region src/server/scan/types.ts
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
//#endregion
//#region src/server/scan/reasoning.ts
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
//#region api/scan/stream.ts
function normalizeEntity(type, value) {
	if (type === "url" || type === "domain") return value.toLowerCase().replace(/^https?:\/\//, "").replace(/\/$/, "");
	return value.toLowerCase();
}
async function POST(request) {
	const authHeader = request.headers.get("Authorization");
	if (!authHeader?.startsWith("Bearer ")) return new Response("Unauthorized", { status: 401 });
	const idToken = authHeader.split("Bearer ")[1];
	if (!idToken) return new Response("Unauthorized", { status: 401 });
	let decodedToken;
	try {
		decodedToken = await auth.verifyIdToken(idToken);
	} catch (e) {
		console.error("Auth verification failed", e);
		return new Response("Unauthorized", { status: 401 });
	}
	const encoder = new TextEncoder();
	const stream = new ReadableStream({ async start(controller) {
		const send = (event) => {
			controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`));
		};
		try {
			const body = await request.json();
			const requestPayload = {
				inputType: body.inputType || "text",
				text: body.text,
				url: body.url,
				imageDataUrl: body.imageDataUrl
			};
			const traces = [];
			const runStage = async (id, label, action, payloadMapper) => {
				const trace = {
					id,
					label,
					status: "running",
					headline: `Running ${label}...`,
					durationMs: 0,
					facts: []
				};
				send({
					type: "stage",
					stage: trace
				});
				const start = Date.now();
				const result = await action();
				const ms = Date.now() - start;
				trace.status = "done";
				trace.durationMs = ms;
				trace.headline = payloadMapper(result);
				traces.push(trace);
				send({
					type: "stage",
					stage: trace
				});
				return result;
			};
			const normalized = await runStage("input", "Input", () => Promise.resolve(runInputStage(requestPayload)), () => "Input normalized");
			const ocr = await runStage("ocr", "OCR", () => runOcrStage({
				imageDataUrl: requestPayload.imageDataUrl || null,
				inputType: normalized.inputType
			}), (res) => res.performed ? "OCR performed" : "No OCR needed");
			const combinedText = [
				normalized.text,
				ocr.extractedText,
				normalized.url
			].filter(Boolean).join("\n\n");
			const [lang, indicators, community, enrichment] = await Promise.all([
				runStage("language", "Language", () => Promise.resolve(runLanguageStage({ text: combinedText })), (res) => `Detected ${res.name}`),
				runStage("indicators", "Threat indicators", () => Promise.resolve(runIndicatorStage({
					text: combinedText,
					url: normalized.url
				})), (res) => `Found ${res.indicators.length} indicators`),
				runStage("community", "Community match", () => runCommunityStage({
					text: combinedText,
					url: normalized.url
				}), (res) => res.coverageNote),
				runStage("enrichment", "External intelligence", () => runEnrichmentStage({
					text: combinedText,
					url: normalized.url
				}), (res) => res.summaryNote)
			]);
			const reasoning = await runStage("reasoning", "AI reasoning", () => runReasoningStage({
				normalized,
				ocr,
				language: lang,
				indicators,
				community,
				enrichment
			}), () => "Reasoning complete");
			reasoning.recommendation = (await runStage("recommendation", "Recommendation", () => Promise.resolve(runRecommendationStage({ reasoning })), () => "Recommendations generated")).steps;
			const scanRef = db.collection("users").doc(decodedToken.uid).collection("scans").doc();
			const entities = extractEntities(combinedText);
			await db.runTransaction(async (transaction) => {
				const entityDocs = [];
				for (const entity of entities) {
					const normalizedVal = normalizeEntity(entity.type, entity.value);
					const entityRef = db.collection("threat_entities").doc(normalizedVal);
					const existingDoc = await transaction.get(entityRef);
					entityDocs.push({
						entity,
						normalizedVal,
						entityRef,
						existingDoc
					});
				}
				const scanData = {
					user_id: decodedToken.uid,
					input_type: normalized.inputType,
					verdict: reasoning.verdict,
					confidence: reasoning.confidence,
					input_preview: combinedText.slice(0, 4e3),
					summary: reasoning.summary,
					recommendation: reasoning.recommendation,
					limitations: reasoning.limitations,
					reasoning: reasoning.reasoning,
					stages: traces,
					model: reasoning.model,
					created_at: (/* @__PURE__ */ new Date()).toISOString()
				};
				transaction.set(scanRef, scanData);
				const findings = reasoning.evidence.map((item) => {
					const start = combinedText.toLowerCase().indexOf(item.quote.toLowerCase());
					return {
						scan_id: scanRef.id,
						finding_type: item.kind,
						label: item.tactic,
						severity: item.severity,
						evidence_span: item.quote,
						explanation: item.explanation,
						span_start: start >= 0 ? start : null,
						span_end: start >= 0 ? start + item.quote.length : null
					};
				});
				for (const finding of findings) {
					const findingRef = scanRef.collection("findings").doc();
					transaction.set(findingRef, finding);
				}
				if (entities.length > 0) {
					const riskIncrement = reasoning.verdict === "fraud" ? 20 : reasoning.verdict === "suspicious" ? 5 : 0;
					for (const { entity, normalizedVal, entityRef, existingDoc } of entityDocs) if (existingDoc.exists) {
						const existing = existingDoc.data();
						transaction.update(entityRef, {
							scan_count: (existing["scan_count"] || 0) + 1,
							risk_score: Math.min(100, (existing["risk_score"] || 0) + riskIncrement),
							last_seen: (/* @__PURE__ */ new Date()).toISOString()
						});
					} else transaction.set(entityRef, {
						entity_type: entity.type,
						entity_value: entity.value,
						normalized_value: normalizedVal,
						risk_score: riskIncrement,
						scan_count: 1,
						first_seen: (/* @__PURE__ */ new Date()).toISOString(),
						last_seen: (/* @__PURE__ */ new Date()).toISOString()
					});
				}
			});
			send({
				type: "report",
				report: {
					id: scanRef.id,
					inputType: normalized.inputType,
					inputText: combinedText,
					url: normalized.url,
					verdict: reasoning.verdict,
					verdictLabel: reasoning.verdictLabel,
					confidence: reasoning.confidence,
					summary: reasoning.summary,
					evidence: reasoning.evidence,
					reasoning: reasoning.reasoning,
					recommendation: reasoning.recommendation,
					limitations: reasoning.limitations,
					stages: traces,
					model: reasoning.model,
					createdAt: (/* @__PURE__ */ new Date()).toISOString()
				}
			});
		} catch (error) {
			console.error("Scan pipeline error:", error);
			send({
				type: "error",
				message: error?.message || "The scan could not be completed."
			});
		} finally {
			controller.close();
		}
	} });
	return new Response(stream, { headers: {
		"Content-Type": "text/event-stream; charset=utf-8",
		"Cache-Control": "no-cache, no-transform",
		"Connection": "keep-alive"
	} });
}
//#endregion
//#region server/api/scan/stream.ts
var stream_default = defineEventHandler(async (event) => {
	return await POST(toRequest(event));
});
//#endregion
//#region #nitro/virtual/routing
var findRouteRules = /* @__PURE__ */ (() => {
	const $0 = [{
		name: "headers",
		route: "/assets/**",
		handler: headers,
		options: { "cache-control": "public, max-age=31536000, immutable" }
	}];
	return (m, p) => {
		let r = [];
		if (p.charCodeAt(p.length - 1) === 47) p = p.slice(0, -1) || "/";
		let s = p.split("/");
		if (s.length > 1) {
			if (s[1] === "assets") r.unshift({
				data: $0,
				params: { "_": s.slice(2).join("/") }
			});
		}
		return r;
	};
})();
var _lazy_fNlotr = defineLazyEventHandler(() => import("./_chunks/ssr-renderer.mjs"));
var findRoute = /* @__PURE__ */ (() => {
	const $0 = {
		route: "/api/health",
		handler: toEventHandler(health_default)
	}, $1 = {
		route: "/api/scan/stream",
		handler: toEventHandler(stream_default)
	}, $2 = {
		route: "/**",
		handler: _lazy_fNlotr
	};
	return (m, p) => {
		if (p.charCodeAt(p.length - 1) === 47) p = p.slice(0, -1) || "/";
		if (p === "/api/health") return { data: $0 };
		else if (p === "/api/scan/stream") return { data: $1 };
		let s = p.split("/");
		s.length;
		return {
			data: $2,
			params: { "_": s.slice(1).join("/") }
		};
	};
})();
[].filter(Boolean);
//#endregion
//#region node_modules/nitro/dist/runtime/internal/error/prod.mjs
var errorHandler = (error, event) => {
	const res = defaultHandler(error, event);
	return new NodeResponse(typeof res.body === "string" ? res.body : JSON.stringify(res.body, null, 2), res);
};
function defaultHandler(error, event) {
	const unhandled = error.unhandled ?? !HTTPError.isError(error);
	const { status = 500, statusText = "" } = unhandled ? {} : error;
	if (status === 404) {
		const url = event.url || new URL(event.req.url);
		const baseURL = "/";
		if (/^\/[^/]/.test(baseURL) && !url.pathname.startsWith(baseURL)) return {
			status: 302,
			headers: new Headers({ location: `${baseURL}${url.pathname.slice(1)}${url.search}` })
		};
	}
	const headers = new Headers(unhandled ? {} : error.headers);
	headers.set("content-type", "application/json; charset=utf-8");
	return {
		status,
		statusText,
		headers,
		body: {
			error: true,
			...unhandled ? {
				status,
				unhandled: true
			} : typeof error.toJSON === "function" ? error.toJSON() : {
				status,
				statusText,
				message: error.message
			}
		}
	};
}
//#endregion
//#region #nitro/virtual/error-handler
var errorHandlers = [errorHandler];
async function error_handler_default(error, event) {
	for (const handler of errorHandlers) try {
		const response = await handler(error, event, { defaultHandler });
		if (response) return response;
	} catch (error) {
		console.error(error);
	}
}
//#endregion
//#region #nitro/virtual/app
function createNitroApp() {
	const captureError = (error, errorCtx) => {
		if (errorCtx?.event) {
			const errors = errorCtx.event.req.context?.nitro?.errors;
			if (errors) errors.push({
				error,
				context: errorCtx
			});
		}
	};
	const h3App = createH3App({ onError(error, event) {
		return error_handler_default(error, event);
	} });
	let appHandler = (req) => {
		req.context ||= {};
		req.context.nitro = req.context.nitro || { errors: [] };
		return h3App.fetch(req);
	};
	return {
		fetch: appHandler,
		h3: h3App,
		hooks: void 0,
		captureError
	};
}
function createH3App(config) {
	const h3App = new H3Core(config);
	h3App["~findRoute"] = (event) => findRoute(event.req.method, event.url.pathname);
	h3App["~getMiddleware"] = (event, route) => {
		const pathname = event.url.pathname;
		const method = event.req.method;
		const middleware = [];
		const routeRules = getRouteRules(method, pathname);
		event.context.routeRules = routeRules?.routeRules;
		if (routeRules?.routeRuleMiddleware.length) middleware.push(...routeRules.routeRuleMiddleware);
		if (route?.data?.middleware?.length) middleware.push(...route.data.middleware);
		return middleware;
	};
	return h3App;
}
//#endregion
//#region node_modules/nitro/dist/runtime/internal/app.mjs
var APP_ID = "default";
function useNitroApp() {
	let instance = useNitroApp._instance;
	if (instance) return instance;
	instance = useNitroApp._instance = createNitroApp();
	globalThis.__nitro__ = globalThis.__nitro__ || {};
	globalThis.__nitro__[APP_ID] = instance;
	return instance;
}
function getRouteRules(method, pathname) {
	const m = findRouteRules(method, pathname);
	if (!m?.length) return { routeRuleMiddleware: [] };
	const routeRules = {};
	for (const layer of m) for (const rule of layer.data) {
		const currentRule = routeRules[rule.name];
		if (currentRule) {
			if (rule.options === false) {
				delete routeRules[rule.name];
				continue;
			}
			if (typeof currentRule.options === "object" && typeof rule.options === "object") currentRule.options = {
				...currentRule.options,
				...rule.options
			};
			else currentRule.options = rule.options;
			currentRule.route = rule.route;
			currentRule.params = {
				...currentRule.params,
				...layer.params
			};
		} else if (rule.options !== false) routeRules[rule.name] = {
			...rule,
			params: layer.params
		};
	}
	const middleware = [];
	const orderedRules = Object.values(routeRules).sort((a, b) => (a.handler?.order || 0) - (b.handler?.order || 0));
	for (const rule of orderedRules) {
		if (rule.options === false || !rule.handler) continue;
		middleware.push(rule.handler(rule));
	}
	return {
		routeRules,
		routeRuleMiddleware: middleware
	};
}
//#endregion
//#region node_modules/nitro/dist/presets/vercel/runtime/isr.mjs
var ISR_URL_PARAM = "__isr_route";
function isrRouteRewrite(reqUrl, xNowRouteMatches) {
	if (xNowRouteMatches) {
		const isrURL = new URLSearchParams(xNowRouteMatches).get(ISR_URL_PARAM);
		if (isrURL) return [decodeURIComponent(isrURL), ""];
	} else {
		const queryIndex = reqUrl.indexOf("?");
		if (queryIndex !== -1) {
			const params = new URLSearchParams(reqUrl.slice(queryIndex + 1));
			const isrURL = params.get(ISR_URL_PARAM);
			if (isrURL) {
				params.delete(ISR_URL_PARAM);
				return [decodeURIComponent(isrURL), params.toString()];
			}
		}
	}
}
//#endregion
//#region node_modules/nitro/dist/presets/vercel/runtime/vercel.web.mjs
var nitroApp = useNitroApp();
var vercel_web_default = { fetch(req, context) {
	const isrURL = isrRouteRewrite(req.url, req.headers.get("x-now-route-matches"));
	if (isrURL) {
		const { routeRules } = getRouteRules("", isrURL[0]);
		if (routeRules?.isr) req = new Request(new URL(isrURL[0] + (isrURL[1] ? `?${isrURL[1]}` : ""), req.url).href, req);
	}
	req.runtime ??= { name: "vercel" };
	req.runtime.vercel = { context };
	let ip;
	Object.defineProperty(req, "ip", { get() {
		const h = req.headers.get("x-forwarded-for");
		return ip ??= h?.split(",").shift()?.trim();
	} });
	req.waitUntil = context?.waitUntil;
	return nitroApp.fetch(req);
} };
//#endregion
export { vercel_web_default as default };
