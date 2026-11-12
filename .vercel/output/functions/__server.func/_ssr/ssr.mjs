import { r as __exportAll } from "../_runtime.mjs";
import { o as getApps, s as initializeApp } from "../_libs/@firebase/app+[...].mjs";
import "../_libs/firebase.mjs";
import { a as getDocs, c as query, i as getDoc, l as setDoc, n as collection, o as getFirestore, r as doc, s as limit, t as addDoc, u as where } from "../_libs/@firebase/firestore+[...].mjs";
import { a as stringType, i as objectType, n as enumType, r as numberType, t as arrayType } from "../_libs/zod.mjs";
import { t as GoogleGenAI } from "../_libs/@google/genai.mjs";
import { createHash } from "crypto";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import Database from "better-sqlite3";
//#region node_modules/.nitro/vite/services/ssr/index.js
var ssr_exports = /* @__PURE__ */ __exportAll({
	default: () => server_default,
	t: () => renderErrorPage
});
var lastCapturedError;
var TTL_MS = 5e3;
function record(error) {
	lastCapturedError = {
		error,
		at: Date.now()
	};
}
var CAUSE_DEPTH_LIMIT = 5;
var DESCRIPTION_LENGTH_LIMIT = 8e3;
function describeError(error) {
	const parts = [];
	let current = error;
	for (let depth = 0; depth < CAUSE_DEPTH_LIMIT && current != null; depth++) {
		if (!(current instanceof Error)) {
			parts.push(typeof current === "string" ? current : safeStringify(current));
			break;
		}
		const label = depth === 0 ? "" : "caused by: ";
		const status = describeStatus(current);
		parts.push(`${label}${current.stack ?? `${current.name}: ${current.message}`}${status}`);
		current = current.cause;
	}
	return parts.join("\n").slice(0, DESCRIPTION_LENGTH_LIMIT);
}
function describeStatus(error) {
	const { status, statusCode } = error;
	const value = status ?? statusCode;
	return typeof value === "number" ? ` (status ${value})` : "";
}
function safeStringify(value) {
	try {
		return JSON.stringify(value) ?? String(value);
	} catch {
		return String(value);
	}
}
function isErrorLike(value) {
	return value instanceof Error;
}
var originalConsoleError = console.error.bind(console);
console.error = (...args) => {
	originalConsoleError(...args.map((arg) => {
		if (!isErrorLike(arg)) return arg;
		record(arg);
		return describeError(arg);
	}));
};
if (typeof globalThis.addEventListener === "function") {
	globalThis.addEventListener("error", (event) => record(event.error ?? event));
	globalThis.addEventListener("unhandledrejection", (event) => record(event.reason));
}
function consumeLastCapturedError() {
	if (!lastCapturedError) return void 0;
	if (Date.now() - lastCapturedError.at > TTL_MS) {
		lastCapturedError = void 0;
		return;
	}
	const { error } = lastCapturedError;
	lastCapturedError = void 0;
	return error;
}
function renderErrorPage() {
	return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>This page didn't load</title>
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <style>
      body { font: 15px/1.5 system-ui, -apple-system, sans-serif; background: #fafafa; color: #111; display: grid; place-items: center; min-height: 100vh; margin: 0; padding: 1.5rem; }
      .card { max-width: 28rem; width: 100%; text-align: center; padding: 2rem; }
      h1 { font-size: 1.25rem; margin: 0 0 0.5rem; }
      p { color: #4b5563; margin: 0 0 1.5rem; }
      .actions { display: flex; gap: 0.5rem; justify-content: center; flex-wrap: wrap; }
      a, button { padding: 0.5rem 1rem; border-radius: 0.375rem; font: inherit; cursor: pointer; text-decoration: none; border: 1px solid transparent; }
      .primary { background: #111; color: #fff; }
      .secondary { background: #fff; color: #111; border-color: #d1d5db; }
    </style>
  </head>
  <body>
    <div class="card">
      <h1>This page didn't load</h1>
      <p>Something went wrong on our end. You can try refreshing or head back home.</p>
      <div class="actions">
        <button class="primary" onclick="location.reload()">Try again</button>
        <a class="secondary" href="/">Go home</a>
      </div>
    </div>
  </body>
</html>`;
}
/**
* Server-side Firebase client.
*
* Uses firebase/firestore/lite — lighter weight, no browser deps.
* Does NOT import firebase/auth or any browser-only APIs.
*
* Uses import.meta.env.VITE_* which Vite inlines at build time,
* so values are available in both dev and Vercel production.
*/
var app = getApps().length === 0 ? initializeApp({
	apiKey: void 0,
	authDomain: void 0,
	projectId: void 0,
	storageBucket: void 0,
	messagingSenderId: void 0,
	appId: void 0
}) : getApps()[0];
var db$1 = getFirestore(app);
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
				const cacheRef = doc(collection(db$1, "enrichment_cache"), `${provider.id}_${value}`);
				const cachedDoc = await getDoc(cacheRef);
				if (cachedDoc.exists()) {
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
					await setDoc(cacheRef, {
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
		collection(db$1, "health_check");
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
function logAiMetric(metric) {
	const output = {
		timestamp: (/* @__PURE__ */ new Date()).toISOString(),
		event: "ai_request_completed",
		...metric
	};
	if (metric.result === "Failure") console.error(JSON.stringify(output));
	else console.log(JSON.stringify(output));
}
function maskKey(key) {
	if (!key || key.length < 8) return "***";
	return `...${key.slice(-4)}`;
}
var KeyPool = class KeyPool {
	pool = [];
	constructor(keys) {
		const uniqueKeys = Array.from(new Set(keys.filter((k) => k.trim().length > 0)));
		this.pool = uniqueKeys.map((key) => ({
			key,
			status: "healthy",
			activeRequests: 0,
			fails: 0,
			consecutiveFails: 0,
			lastSuccessAt: null,
			lastFailedAt: null,
			cooldownUntil: null,
			totalRequests: 0
		}));
	}
	get poolSize() {
		return this.pool.length;
	}
	/**
	* Returns the healthiest key available, preferring keys with fewer active requests.
	*/
	acquireKey() {
		if (this.pool.length === 0) throw new Error("No Gemini API keys configured. Add VITE_GEMINI_API_KEY to your .env file.");
		this.refreshCooldowns();
		const healthyKeys = this.pool.filter((k) => k.status === "healthy");
		if (healthyKeys.length > 0) {
			healthyKeys.sort((a, b) => a.activeRequests - b.activeRequests);
			const selected = healthyKeys[0];
			selected.activeRequests++;
			selected.totalRequests++;
			return selected.key;
		}
		const coolingKeys = this.pool.filter((k) => k.status === "cooling_down" && k.cooldownUntil !== null);
		if (coolingKeys.length > 0) {
			coolingKeys.sort((a, b) => a.cooldownUntil - b.cooldownUntil);
			const soonest = coolingKeys[0];
			soonest.activeRequests++;
			soonest.totalRequests++;
			return soonest.key;
		}
		const fallback = [...this.pool].sort((a, b) => a.activeRequests - b.activeRequests)[0];
		fallback.activeRequests++;
		fallback.totalRequests++;
		return fallback.key;
	}
	releaseKey(key) {
		const record = this.pool.find((k) => k.key === key);
		if (record && record.activeRequests > 0) record.activeRequests--;
	}
	markSuccess(key) {
		const record = this.pool.find((k) => k.key === key);
		if (!record) return;
		record.consecutiveFails = 0;
		record.lastSuccessAt = Date.now();
		if (record.status !== "exhausted" && record.status !== "disabled") {
			record.status = "healthy";
			record.cooldownUntil = null;
		}
	}
	markFailed(key, error) {
		const record = this.pool.find((k) => k.key === key);
		if (!record) return;
		record.fails++;
		record.consecutiveFails++;
		record.lastFailedAt = Date.now();
		const code = error?.code || error?.status || error?.response?.status;
		const msg = (error?.message || "").toLowerCase();
		const isQuota = code === 429 || code === "RESOURCE_EXHAUSTED" || msg.includes("quota") || msg.includes("resource_exhausted");
		const isRateLimit = msg.includes("rate limit") || msg.includes("rate_limit") || code === 429 && !isQuota;
		const isServerError = typeof code === "number" && code >= 500 && code < 600 || msg.includes("500") || msg.includes("503");
		const masked = maskKey(key);
		if (isQuota || isRateLimit) {
			record.status = "cooling_down";
			record.cooldownUntil = Date.now() + 3e5;
			console.warn(`[KeyPool] Key ${masked} hit quota/rate-limit (${code}). Cooling down for 5m. Rotating to next key.`);
		} else if (isServerError) if (record.consecutiveFails >= 5) {
			record.status = "disabled";
			record.cooldownUntil = Date.now() + 3e5;
			console.error(`[KeyPool] CIRCUIT BREAKER OPEN: Key ${masked} failed 5 times in a row. Disabled for 5 mins.`);
		} else {
			record.status = "cooling_down";
			record.cooldownUntil = Date.now() + 1e4;
			console.warn(`[KeyPool] Key ${masked} hit 5xx. Cooling down for 10s.`);
		}
		else record.consecutiveFails = 0;
	}
	refreshCooldowns() {
		const now = Date.now();
		for (const record of this.pool) if (record.status !== "healthy" && record.status !== "exhausted") {
			if (record.cooldownUntil && now >= record.cooldownUntil) {
				record.status = "healthy";
				record.cooldownUntil = null;
				console.log(`[KeyPool] Key ${maskKey(record.key)} has recovered and is healthy again.`);
			}
		}
	}
	static fromEnv() {
		const keys = [];
		if (process.env.GEMINI_API_KEYS) {
			const split = process.env.GEMINI_API_KEYS.split(",").map((k) => k.trim()).filter(Boolean);
			keys.push(...split);
		}
		if (process.env.GEMINI_API_KEY) keys.push(process.env.GEMINI_API_KEY.trim());
		if (process.env.VITE_GEMINI_API_KEY) keys.push(process.env.VITE_GEMINI_API_KEY.trim());
		try {
			const viteEnv = {
				"BASE_URL": "/",
				"DEV": false,
				"MODE": "production",
				"PROD": true,
				"SSR": true,
				"TSS_DEV_SERVER": "false",
				"TSS_DEV_SSR_STYLES_BASEPATH": "/",
				"TSS_DEV_SSR_STYLES_ENABLED": "true",
				"TSS_DISABLE_CSRF_MIDDLEWARE_WARNING": "false",
				"TSS_INLINE_CSS_ENABLED": "false",
				"TSS_ROUTER_BASEPATH": "",
				"TSS_SERVER_FN_BASE": "/_serverFn/"
			};
			if (viteEnv?.VITE_GEMINI_API_KEY && !keys.includes(viteEnv.VITE_GEMINI_API_KEY.trim())) keys.push(viteEnv.VITE_GEMINI_API_KEY.trim());
		} catch {}
		for (const [key, value] of Object.entries(process.env)) if ((key.startsWith("GEMINI_API_KEY_") || key.startsWith("VITE_GEMINI_API_KEY_")) && value) keys.push(value.trim());
		if (keys.length === 0) console.error("[KeyPool] Error: No GEMINI_API_KEY or VITE_GEMINI_API_KEY found in environment variables.");
		return new KeyPool(keys);
	}
};
var delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
function isRetryableAiError(error) {
	const code = error?.code || error?.status || error?.response?.status;
	const msg = (error?.message || "").toLowerCase();
	if (code === 429 || code === "RESOURCE_EXHAUSTED" || msg.includes("quota") || msg.includes("rate limit") || msg.includes("resource_exhausted") || msg.includes("429")) return true;
	if (code === 404 || msg.includes("not found") || msg.includes("not_found")) return true;
	if (typeof code === "number" && code >= 500 && code < 600 || msg.includes("500") || msg.includes("503") || msg.includes("502")) return true;
	if (!code && (msg.includes("fetch failed") || msg.includes("network") || msg.includes("econnreset"))) return true;
	return false;
}
async function withRetry(operation, options) {
	const { maxRetries, initialDelayMs = 500, maxDelayMs = 5e3, shouldRetry = isRetryableAiError, onRetry } = options;
	let attempt = 1;
	while (true) try {
		return await operation(attempt);
	} catch (error) {
		if (attempt > maxRetries || !shouldRetry(error)) throw error;
		onRetry?.(error, attempt);
		const backoff = initialDelayMs * Math.pow(2, attempt - 1);
		const jitter = Math.random() * 200;
		await delay(Math.min(backoff + jitter, maxDelayMs));
		attempt++;
	}
}
/**
* Defines fallback chains for different model targets.
* If the primary model fails (e.g. due to overload or un-availability),
* the manager will attempt the next model in the array on the next retry.
*/
var MODEL_FALLBACK_CHAINS = {
	"gemini-2.0-flash": [
		"gemini-2.0-flash",
		"gemini-1.5-flash",
		"gemini-1.5-pro",
		"gemini-2.0-flash-exp"
	],
	"gemini-1.5-pro": [
		"gemini-1.5-pro",
		"gemini-2.0-flash",
		"gemini-1.5-flash"
	],
	"gemini-1.5-flash": ["gemini-1.5-flash", "gemini-2.0-flash"]
};
function getModelForAttempt(requestedModel, attemptNumber) {
	const chain = MODEL_FALLBACK_CHAINS[requestedModel];
	if (!chain || chain.length === 0) return requestedModel;
	return chain[Math.min(attemptNumber - 1, chain.length - 1)];
}
var GeminiManager = class {
	keyPool;
	constructor() {
		this.keyPool = KeyPool.fromEnv();
	}
	/**
	* Executes a generation request with full resiliency:
	* Load balancing, health scoring, circuit breaking, retries, and model fallbacks.
	*/
	async generateContent(messages, options) {
		const startTime = Date.now();
		let finalKey = "";
		let finalModel = "";
		try {
			const result = await withRetry(async (attempt) => {
				const key = this.keyPool.acquireKey();
				finalKey = key;
				const model = getModelForAttempt(options.model, attempt);
				finalModel = model;
				try {
					const ai = new GoogleGenAI({ apiKey: key });
					const contents = this.formatMessages(messages);
					const response = await ai.models.generateContent({
						model,
						contents,
						config: {
							maxOutputTokens: options.maxTokens ?? 2400,
							responseMimeType: options.json ? "application/json" : "text/plain"
						}
					});
					if (!response.text) throw new Error("The analysis service returned an empty response.");
					this.keyPool.markSuccess(key);
					return response.text;
				} catch (error) {
					this.keyPool.markFailed(key, error);
					throw error;
				} finally {
					this.keyPool.releaseKey(key);
				}
			}, {
				maxRetries: Math.max(5, this.keyPool.poolSize * 2),
				initialDelayMs: 200,
				maxDelayMs: 2e3,
				shouldRetry: isRetryableAiError
			});
			logAiMetric({
				maskedKey: maskKey(finalKey),
				latencyMs: Date.now() - startTime,
				retries: 0,
				model: finalModel,
				result: "Success"
			});
			return result;
		} catch (error) {
			logAiMetric({
				maskedKey: maskKey(finalKey),
				latencyMs: Date.now() - startTime,
				retries: 3,
				model: finalModel,
				result: "Failure",
				error: error.message
			});
			throw error;
		}
	}
	formatMessages(messages) {
		return messages.map((msg) => {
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
	}
};
var _instance = null;
function getGeminiManager() {
	if (!_instance) _instance = new GeminiManager();
	return _instance;
}
/** @deprecated Use getGeminiManager() instead. Kept for backward compatibility. */
var geminiManager = new Proxy({}, { get(_target, prop, receiver) {
	return Reflect.get(getGeminiManager(), prop, receiver);
} });
var activeRequests = /* @__PURE__ */ new Map();
/**
* Deduplicates concurrent identical requests by coalescing their promises.
* If request A and request B have the same cacheKey, and request A is still running,
* request B will simply wait for request A's promise to resolve and return its result.
*/
function deduplicate(cacheKey, operation) {
	if (activeRequests.has(cacheKey)) {
		console.log(`[Deduplicator] Coalescing duplicate request for key: ${cacheKey.substring(0, 8)}...`);
		return activeRequests.get(cacheKey);
	}
	const promise = operation().finally(() => {
		activeRequests.delete(cacheKey);
	});
	activeRequests.set(cacheKey, promise);
	return promise;
}
/**
* Generates a SHA-256 hash of a string, useful for generating deduplication cache keys.
*/
function generateHash(content) {
	return createHash("sha256").update(content).digest("hex");
}
/**
* Wraps a promise with a hard timeout.
* If the promise does not resolve within `timeoutMs`, it rejects with a TimeoutError.
*/
function withTimeout(promise, timeoutMs, fallbackValue) {
	let timeoutId;
	const timeoutPromise = new Promise((_, reject) => {
		timeoutId = setTimeout(() => {
			if (fallbackValue !== void 0) reject(/* @__PURE__ */ new Error(`Operation timed out after ${timeoutMs}ms`));
			else reject(/* @__PURE__ */ new Error(`Operation timed out after ${timeoutMs}ms`));
		}, timeoutMs);
	});
	return Promise.race([promise.then((result) => {
		clearTimeout(timeoutId);
		return result;
	}).catch((err) => {
		clearTimeout(timeoutId);
		throw err;
	}), timeoutPromise]).catch((err) => {
		if (fallbackValue !== void 0 && err.message.includes("timed out")) return fallbackValue;
		throw err;
	});
}
/**
* Compresses and normalizes text before sending it to an AI model to reduce token usage and improve reliability.
*/
function compressInputText(text) {
	if (!text) return "";
	let compressed = text;
	compressed = compressed.normalize("NFKC");
	compressed = compressed.replace(/\n{3,}/g, "\n\n");
	compressed = compressed.replace(/[ \t]{2,}/g, " ");
	compressed = compressed.replace(/(\?|&)(utm_[a-z]+|gclid|fbclid)=[^&\s]+/gi, "");
	compressed = compressed.replace(/[\?&](\s|$)/g, "$1");
	return compressed.trim();
}
/**
* Truncates an extremely long input string while attempting to preserve the most important parts
* (usually the beginning and the end of the text for phishing/scam analysis).
*/
function truncateForAi(text, maxLength = 1e4) {
	if (text.length <= maxLength) return text;
	const half = Math.floor((maxLength - 50) / 2);
	return `${text.substring(0, half)}\n\n...[CONTENT TRUNCATED FOR LENGTH]...\n\n${text.substring(text.length - half)}`;
}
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
var __filename = fileURLToPath(import.meta.url);
var __dirname = path.dirname(__filename);
var DB_PATH = path.join(__dirname, "local.db");
var db = null;
function getDb() {
	if (!db) {
		if (!fs.existsSync(DB_PATH)) throw new Error("Local Intelligence Database not found. Did you run npm run compile-db?");
		db = new Database(DB_PATH, { readonly: true });
	}
	return db;
}
/**
* Fast in-memory caching of keywords so we don't need to do a DB 
* round-trip for every single scan.
* We load them all into memory upon first use, as the dataset is small.
*/
var keywordCache = null;
var tldCache = null;
function loadKeywords() {
	if (!keywordCache) keywordCache = getDb().prepare("SELECT * FROM keywords").all();
	return keywordCache;
}
function loadTlds() {
	if (!tldCache) {
		const rows = getDb().prepare("SELECT * FROM tlds").all();
		tldCache = /* @__PURE__ */ new Map();
		for (const row of rows) tldCache.set(row.tld, row);
	}
	return tldCache;
}
/**
* Scans a text for any known keywords from the Intelligence DB.
*/
function findKeywordsInText(text) {
	const keywords = loadKeywords();
	const lowerText = text.toLowerCase();
	const matches = [];
	for (const kw of keywords) {
		const keywordLower = kw.keyword.toLowerCase();
		if (new RegExp(`\\b${keywordLower}\\b`, "i").test(lowerText)) matches.push(kw);
	}
	return matches;
}
/**
* Checks if a given TLD is considered suspicious.
* @param tld The TLD including the dot (e.g. ".xyz")
*/
function checkSuspiciousTld(tld) {
	return loadTlds().get(tld.toLowerCase()) || null;
}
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
	try {
		const grouped = findKeywordsInText(haystack).reduce((acc, kw) => {
			if (!acc[kw.category]) acc[kw.category] = {
				severity: kw.severity,
				matches: []
			};
			acc[kw.category].matches.push(kw.keyword);
			if (SEVERITY_WEIGHT[kw.severity] > SEVERITY_WEIGHT[acc[kw.category].severity]) acc[kw.category].severity = kw.severity;
			return acc;
		}, {});
		for (const [category, data] of Object.entries(grouped)) indicators.push({
			id: `db-kw-${category}`,
			label: `Threat Intelligence: ${category.replace("_", " ")}`,
			kind: "suspicious",
			severity: data.severity,
			detail: `The text contains language matching known ${category} patterns in the ShieldOne threat intelligence database.`,
			matches: data.matches.slice(0, 6)
		});
	} catch (err) {
		console.error("Local Intelligence DB Keyword check failed:", err);
	}
	if (input.url) {
		try {
			const parts = new URL(input.url.startsWith("http") ? input.url : `https://${input.url}`).hostname.split(".");
			if (parts.length >= 2) {
				const dbTld = checkSuspiciousTld("." + parts[parts.length - 1]);
				if (dbTld) indicators.push({
					id: "db-tld",
					label: "High-risk domain extension",
					kind: "confirmed",
					severity: dbTld.severity,
					detail: dbTld.notes || "This domain ending is frequently used for malicious sites.",
					matches: [input.url]
				});
			}
		} catch (err) {}
		if (SUSPICIOUS_TLDS.test(input.url)) {
			if (!indicators.some((i) => i.id === "db-tld")) indicators.push({
				id: "tld",
				label: "High-abuse domain ending",
				kind: "confirmed",
				severity: "medium",
				detail: "This domain ending is heavily used for throwaway phishing sites.",
				matches: [input.url]
			});
		}
		if (/[а-яА-Я]|xn--/.test(input.url)) indicators.push({
			id: "homoglyph",
			label: "Look-alike domain characters",
			kind: "confirmed",
			severity: "high",
			detail: "The address uses characters that imitate a familiar brand name.",
			matches: [input.url]
		});
		if (input.url.length > 100) indicators.push({
			id: "long-url",
			label: "Excessively long URL",
			kind: "suspicious",
			severity: "low",
			detail: "URLs over 100 characters are often used to hide the true destination in phishing attacks.",
			matches: [input.url.substring(0, 60) + "…"]
		});
		try {
			const domainPart = input.url.replace(/^https?:\/\//, "").split("/")[0];
			if (domainPart.split(".").length > 4) indicators.push({
				id: "excessive-subdomains",
				label: "Excessive subdomains",
				kind: "suspicious",
				severity: "medium",
				detail: "Multiple subdomains (e.g. login.paypal.com.secure-update.net) are a common phishing tactic.",
				matches: [domainPart]
			});
		} catch {}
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
	const searchValues = entities.map((e) => e.value.toLowerCase());
	const actualReports = [];
	try {
		const reportsRef = collection(db$1, "reports");
		const q = query(reportsRef, where("status", "==", "verified"), limit(50));
		(await getDocs(q)).forEach((doc) => {
			const data = doc.data();
			const text = ((data.title || "") + " " + (data.description || "")).toLowerCase();
			if (searchValues.some((val) => text.includes(val)) && actualReports.length < 5) actualReports.push({
				id: doc.id,
				...data
			});
		});
	} catch (err) {
		console.error("Failed to query community reports:", err);
		return {
			checked: false,
			matches: [],
			coverageNote: "Could not access community reports database at this time."
		};
	}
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
	const enrichmentPromises = entities.filter((e) => e.type === "url" || e.type === "domain" || e.type === "ip").map(async (entity) => {
		try {
			const enrichmentData = await registry.enrichEntity(entity.type, entity.value);
			return {
				entity: entity.value,
				data: enrichmentData
			};
		} catch (err) {
			console.error(`Enrichment failed for ${entity.value}:`, err);
			return {
				entity: entity.value,
				data: {}
			};
		}
	});
	const settled = await Promise.allSettled(enrichmentPromises);
	for (const outcome of settled) if (outcome.status === "fulfilled" && Object.keys(outcome.value.data).length > 0) {
		results[outcome.value.entity] = outcome.value.data;
		totalProviders += Object.keys(outcome.value.data).length;
	}
	return {
		performed: true,
		results,
		summaryNote: `Enriched ${Object.keys(results).length} entities across ${totalProviders} intelligence sources.`
	};
}
async function callGateway(options) {
	return await geminiManager.generateContent(options.messages, {
		model: options.model,
		maxTokens: options.maxTokens,
		json: options.json
	});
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
var OCR_MODEL = "gemini-1.5-flash";
var REASONING_MODEL = "gemini-1.5-flash";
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
	const optimizedContent = truncateForAi(compressInputText([input.normalized.text, input.ocr.extractedText ? `Text read from the image:\n${input.ocr.extractedText}` : ""].filter(Boolean).join("\n\n")));
	const detected = input.indicators.indicators.length > 0 ? input.indicators.indicators.map((i) => `- ${i.label} (${i.kind}, ${i.severity}) matched: ${i.matches.join(", ")}`).join("\n") : "- none matched";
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
	let parsedData = null;
	let lastError = null;
	for (let attempt = 0; attempt <= maxRetries; attempt++) {
		const modelToUse = models[Math.min(attempt, models.length - 1)];
		try {
			const raw = await callGateway({
				model: modelToUse,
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
			if (parsed.success) {
				parsedData = parsed.data;
				break;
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
		const errorMsg = lastError?.message || "AI service rate limited";
		let fallbackVerdict = "suspicious";
		let fallbackLabel = "Suspicious Content (Deterministic)";
		let fallbackConfidence = Math.min(90, Math.max(55, input.indicators.pressure));
		if (input.indicators.indicators.length === 0) {
			fallbackVerdict = "safe";
			fallbackLabel = "No Known Indicators";
			fallbackConfidence = 70;
		} else if (input.indicators.pressure >= 20 || input.indicators.indicators.some((i) => i.severity === "high" || i.severity === "critical")) {
			fallbackVerdict = "fraud";
			fallbackLabel = "High Risk Threat (Deterministic)";
			fallbackConfidence = Math.min(95, 75 + input.indicators.pressure / 4);
		}
		const fallbackEvidence = input.indicators.indicators.map((i) => ({
			quote: i.matches[0] || i.label,
			tactic: i.kind,
			explanation: i.detail,
			severity: i.severity,
			kind: i.kind
		}));
		if (fallbackEvidence.length === 0) fallbackEvidence.push({
			quote: "No specific phrases matched",
			tactic: "heuristics",
			explanation: "No known phishing patterns were matched in the deterministic rules.",
			severity: "info",
			kind: "suspicious"
		});
		data = {
			verdict: fallbackVerdict,
			verdictLabel: fallbackLabel,
			confidence: Math.round(fallbackConfidence),
			summary: `Analyzed deterministically via ShieldOne Local Intelligence DB (${input.indicators.indicators.length} indicator(s) matched). Note: AI model was unavailable (${errorMsg}).`,
			evidence: fallbackEvidence,
			reasoning: [
				{
					step: "Local Rule Engine",
					detail: `Matched ${input.indicators.indicators.length} pattern(s) in local threat database.`
				},
				{
					step: "Deterministic Scoring",
					detail: `Assigned ${fallbackConfidence}% confidence based on indicator pressure score (${input.indicators.pressure}).`
				},
				{
					step: "AI Status",
					detail: `AI reasoning was bypassed/failed: ${errorMsg}`
				}
			],
			recommendation: [
				"Do not click on unverified short links (e.g. bit.ly, tinyurl).",
				"Verify the sender through an independent official channel.",
				"Never enter credentials or OTPs on non-official websites."
			],
			limitations: ["Full generative AI explanation was unavailable; this verdict relies on deterministic rules."]
		};
		usedFallback = true;
	} else data = parsedData;
	const limitations = data.limitations.length > 0 ? data.limitations : ["The sender's real identity cannot be confirmed from this content alone."];
	if (!input.community.checked) limitations.push(input.community.coverageNote);
	return {
		...data,
		limitations,
		model: usedFallback ? "Deterministic Fallback" : REASONING_MODEL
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
async function checkScanCache(hash) {
	try {
		const cacheRef = doc(db$1, "scans_cache", hash);
		const snap = await getDoc(cacheRef);
		if (snap.exists()) {
			const data = snap.data();
			setDoc(cacheRef, { last_accessed: (/* @__PURE__ */ new Date()).toISOString() }, { merge: true }).catch(() => {});
			return data.report;
		}
		return null;
	} catch (error) {
		console.error("Cache read failed:", error);
		return null;
	}
}
async function saveScanCache(hash, report) {
	try {
		const cacheRef = doc(db$1, "scans_cache", hash);
		await setDoc(cacheRef, {
			report,
			created_at: (/* @__PURE__ */ new Date()).toISOString(),
			last_accessed: (/* @__PURE__ */ new Date()).toISOString()
		});
	} catch (error) {
		console.error("Cache write failed:", error);
	}
}
function runDecisionEngineStage(indicators, community, enrichment) {
	const evidence = [];
	const reasoning = [];
	if (community.matches && community.matches.length > 0) {
		reasoning.push({
			step: "Threat Memory",
			detail: "Found identical or highly similar verified threats in community database."
		});
		evidence.push({
			quote: "Community DB",
			tactic: "confirmed",
			explanation: "This entity is a known threat.",
			severity: "critical",
			kind: "confirmed"
		});
		return {
			shouldContinue: false,
			verdict: "fraud",
			verdictLabel: "Known Threat",
			confidence: 99,
			reasoning,
			evidence,
			summary: "This matches a known threat in our verified threat memory. Do not interact."
		};
	}
	if (enrichment.performed && enrichment.results) {
		let providerMalicious = false;
		for (const [entity, data] of Object.entries(enrichment.results)) for (const [providerName, result] of Object.entries(data)) if (result.malicious) {
			providerMalicious = true;
			evidence.push({
				quote: entity,
				tactic: providerName,
				explanation: `Flagged as malicious by ${providerName}`,
				severity: "critical",
				kind: "confirmed"
			});
		}
		if (providerMalicious) {
			reasoning.push({
				step: "Provider Check",
				detail: "External threat intelligence confirmed malicious activity."
			});
			return {
				shouldContinue: false,
				verdict: "malware",
				verdictLabel: "Confirmed Malicious",
				confidence: 99,
				reasoning,
				evidence,
				summary: "This content contains links or entities confirmed as malicious by external security providers."
			};
		}
	}
	let criticalCount = 0;
	let highCount = 0;
	for (const ind of indicators.indicators) {
		if (ind.severity === "critical") criticalCount++;
		if (ind.severity === "high") highCount++;
		evidence.push({
			quote: ind.matches[0] || ind.label,
			tactic: ind.kind,
			explanation: ind.detail,
			severity: ind.severity,
			kind: ind.kind
		});
	}
	if (criticalCount >= 1 || highCount >= 2) {
		reasoning.push({
			step: "Rule Engine",
			detail: "Multiple high-risk context rules triggered."
		});
		return {
			shouldContinue: false,
			verdict: "phishing",
			verdictLabel: "High Risk Pattern",
			confidence: 95,
			reasoning,
			evidence,
			summary: "This message exhibits multiple high-risk indicators commonly used in phishing attacks."
		};
	}
	return { shouldContinue: true };
}
async function queueThreatMemoryUpdate(scanData) {
	try {
		const queueRef = collection(db$1, "scans_queue");
		await addDoc(queueRef, {
			...scanData,
			queued_at: (/* @__PURE__ */ new Date()).toISOString(),
			status: "pending_verification"
		});
	} catch (error) {
		console.error("Failed to queue threat memory update:", error);
	}
}
async function verifyToken(idToken) {
	throw new Error("Missing FIREBASE_API_KEY");
}
async function POST(request) {
	const authHeader = request.headers.get("Authorization");
	if (!authHeader?.startsWith("Bearer ")) return new Response("Unauthorized", { status: 401 });
	const idToken = authHeader.split("Bearer ")[1];
	if (!idToken) return new Response("Unauthorized", { status: 401 });
	try {
		await verifyToken(idToken);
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
			const cacheHash = generateHash((requestPayload.text || "") + (requestPayload.url || "") + (requestPayload.imageDataUrl || ""));
			const cachedReport = await checkScanCache(cacheHash);
			if (cachedReport) {
				send({
					type: "report",
					report: cachedReport
				});
				controller.close();
				return;
			}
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
				runStage("community", "Community match", () => withTimeout(runCommunityStage({
					text: combinedText,
					url: normalized.url
				}), 3e3, {
					checked: false,
					matches: [],
					coverageNote: "Timeout"
				}), (res) => res.coverageNote),
				runStage("enrichment", "External intelligence", () => withTimeout(runEnrichmentStage({
					text: combinedText,
					url: normalized.url
				}), 4e3, {
					performed: false,
					results: {},
					summaryNote: "Timeout"
				}), (res) => res.summaryNote)
			]);
			const decision = runDecisionEngineStage(indicators, community, enrichment);
			let reasoning;
			if (!decision.shouldContinue) reasoning = await runStage("reasoning", "AI reasoning (Bypassed)", () => Promise.resolve({
				verdict: decision.verdict || "safe",
				verdictLabel: decision.verdictLabel || "Deterministic Match",
				confidence: decision.confidence || 95,
				summary: decision.summary || "Deterministic match found.",
				evidence: decision.evidence || [],
				reasoning: decision.reasoning || [],
				recommendation: ["Review the evidence provided."],
				limitations: ["AI reasoning was bypassed due to high deterministic confidence."],
				model: "Decision Engine"
			}), () => "Bypassed (High Confidence)");
			else {
				const cacheKey = generateHash("mem_" + combinedText + (normalized.url || ""));
				reasoning = await runStage("reasoning", "AI reasoning", () => deduplicate(cacheKey, () => runReasoningStage({
					normalized,
					ocr,
					language: lang,
					indicators,
					community,
					enrichment
				})), () => "Reasoning complete");
			}
			const recs = await runStage("recommendation", "Recommendation", () => Promise.resolve(runRecommendationStage({ reasoning })), () => "Recommendations generated");
			reasoning.recommendation = recs.steps;
			const scanId = crypto.randomUUID();
			const entities = extractEntities(combinedText);
			const report = {
				id: scanId,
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
				createdAt: (/* @__PURE__ */ new Date()).toISOString(),
				entities: entities.map((e) => ({
					type: e.type,
					value: e.value
				}))
			};
			send({
				type: "report",
				report
			});
			saveScanCache(cacheHash, report).catch(() => {});
			queueThreatMemoryUpdate(report).catch(() => {});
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
var serverEntryPromise;
async function getServerEntry() {
	if (!serverEntryPromise) serverEntryPromise = import("./server-Dhqdha1j.mjs").then((n) => n.t).then((m) => m.default ?? m);
	return serverEntryPromise;
}
async function normalizeCatastrophicSsrResponse(response) {
	if (response.status < 500) return response;
	if (!(response.headers.get("content-type") ?? "").includes("application/json")) return response;
	const body = await response.clone().text();
	if (!isH3SwallowedErrorBody(body)) return response;
	console.error(consumeLastCapturedError() ?? /* @__PURE__ */ new Error(`h3 swallowed SSR error: ${body}`));
	return new Response(renderErrorPage(), {
		status: 500,
		headers: { "content-type": "text/html; charset=utf-8" }
	});
}
function isH3SwallowedErrorBody(body) {
	try {
		const payload = JSON.parse(body);
		return payload.unhandled === true && payload.message === "HTTPError";
	} catch {
		return false;
	}
}
var server_default = { async fetch(request, env, ctx) {
	try {
		const url = new URL(request.url);
		if (url.pathname === "/api/health" && request.method === "GET") try {
			return await GET(request);
		} catch (err) {
			console.error("Health API Error:", err);
			return new Response("Internal Server Error", { status: 500 });
		}
		if (url.pathname === "/api/scan/stream" && request.method === "POST") try {
			return await POST(request);
		} catch (err) {
			console.error("Scan Stream API Error:", err);
			return new Response("Internal Server Error", { status: 500 });
		}
		return await normalizeCatastrophicSsrResponse(await (await getServerEntry()).fetch(request, env, ctx));
	} catch (error) {
		console.error(error);
		return new Response(renderErrorPage(), {
			status: 500,
			headers: { "content-type": "text/html; charset=utf-8" }
		});
	}
} };
//#endregion
export { server_default as default, ssr_exports as n, renderErrorPage as t };
