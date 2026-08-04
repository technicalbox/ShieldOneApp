import { db } from "./admin-CoWVXNzy2.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ProviderRegistry-C_Cqfn86.js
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
export { registry };
