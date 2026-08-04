"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WhoisProvider = void 0;
exports.WhoisProvider = {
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
            if (!response.ok) {
                throw new Error(`WHOIS API error: ${response.statusText}`);
            }
            const data = await response.json();
            // Calculate risk based on domain age (domains < 30 days old are highly suspicious)
            let score = 0;
            let malicious = false;
            const tags = [];
            if (data.creation_date) {
                const creationDate = new Date(data.creation_date * 1000);
                const ageInDays = (Date.now() - creationDate.getTime()) / (1000 * 60 * 60 * 24);
                if (ageInDays < 30) {
                    score = 80;
                    malicious = true;
                    tags.push("newly_registered");
                }
                else if (ageInDays < 90) {
                    score = 40;
                    tags.push("recently_registered");
                }
            }
            // Check if registrar is commonly abused (simplified logic)
            if (data.registrar && (data.registrar.toLowerCase().includes("namecheap") || data.registrar.toLowerCase().includes("godaddy"))) {
                // Doesn't make it malicious, just metadata
                tags.push("retail_registrar");
            }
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
        }
        catch (error) {
            console.error("[WHOIS] Error enriching:", error);
            return null;
        }
    }
};
//# sourceMappingURL=WhoisProvider.js.map