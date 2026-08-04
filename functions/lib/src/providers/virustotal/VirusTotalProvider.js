"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.VirusTotalProvider = void 0;
exports.VirusTotalProvider = {
    id: "virustotal",
    name: "VirusTotal",
    supports: (type) => ["url", "domain", "ip"].includes(type),
    enrich: async (type, value) => {
        var _a, _b;
        const apiKey = process.env.VIRUSTOTAL_API_KEY;
        if (!apiKey) {
            console.warn("[VirusTotal] Missing API key, skipping enrichment.");
            return null;
        }
        try {
            let endpoint = "";
            if (type === "url") {
                // Encode URL to base64 for VirusTotal v3 API
                const encodedUrl = Buffer.from(value).toString('base64').replace(/=/g, "");
                endpoint = `https://www.virustotal.com/api/v3/urls/${encodedUrl}`;
            }
            else if (type === "domain") {
                endpoint = `https://www.virustotal.com/api/v3/domains/${value}`;
            }
            else if (type === "ip") {
                endpoint = `https://www.virustotal.com/api/v3/ip_addresses/${value}`;
            }
            if (!endpoint)
                return null;
            const response = await fetch(endpoint, {
                method: "GET",
                headers: {
                    "x-apikey": apiKey,
                    "Accept": "application/json"
                }
            });
            if (!response.ok) {
                if (response.status === 404)
                    return null; // Not found in VT is fine
                throw new Error(`VirusTotal API error: ${response.statusText}`);
            }
            const { data } = await response.json();
            const stats = ((_a = data === null || data === void 0 ? void 0 : data.attributes) === null || _a === void 0 ? void 0 : _a.last_analysis_stats) || {};
            const maliciousCount = (stats.malicious || 0) + (stats.suspicious || 0);
            const totalCount = (stats.harmless || 0) + (stats.undetected || 0) + maliciousCount;
            const malicious = maliciousCount > 0;
            // Calculate a rough 0-100 score based on detection ratio
            const score = totalCount > 0 ? Math.round((maliciousCount / totalCount) * 100) : 0;
            const tags = [];
            if (malicious)
                tags.push("malicious_detected");
            if ((_b = data === null || data === void 0 ? void 0 : data.attributes) === null || _b === void 0 ? void 0 : _b.categories) {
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
        }
        catch (error) {
            console.error("[VirusTotal] Error enriching:", error);
            return null;
        }
    }
};
//# sourceMappingURL=VirusTotalProvider.js.map