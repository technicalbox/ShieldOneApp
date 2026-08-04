"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SafeBrowsingProvider = void 0;
exports.SafeBrowsingProvider = {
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
                        threatTypes: ["MALWARE", "SOCIAL_ENGINEERING", "UNWANTED_SOFTWARE", "POTENTIALLY_HARMFUL_APPLICATION"],
                        platformTypes: ["ANY_PLATFORM"],
                        threatEntryTypes: ["URL"],
                        threatEntries: [{ url: value }]
                    }
                })
            });
            if (!response.ok) {
                throw new Error(`SafeBrowsing API error: ${response.statusText}`);
            }
            const data = await response.json();
            const isMalicious = data.matches && data.matches.length > 0;
            const tags = [];
            if (isMalicious) {
                data.matches.forEach((match) => {
                    if (!tags.includes(match.threatType)) {
                        tags.push(match.threatType.toLowerCase().replace(/_/g, " "));
                    }
                });
            }
            return {
                provider: "Google Safe Browsing",
                malicious: isMalicious,
                score: isMalicious ? 100 : 0,
                tags,
                raw_data: { matches: data.matches || [] }
            };
        }
        catch (error) {
            console.error("[SafeBrowsing] Error enriching:", error);
            return null;
        }
    }
};
//# sourceMappingURL=SafeBrowsingProvider.js.map