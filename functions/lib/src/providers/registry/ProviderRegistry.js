"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const VirusTotalProvider_1 = require("../virustotal/VirusTotalProvider");
const AbuseIPDBProvider_1 = require("../abuseipdb/AbuseIPDBProvider");
const SafeBrowsingProvider_1 = require("../google/SafeBrowsingProvider");
const WhoisProvider_1 = require("../whois/WhoisProvider");
const admin_1 = require("../../admin");
class ProviderRegistry {
    constructor() {
        this.providers = [];
        this.register(new VirusTotalProvider_1.VirusTotalProvider());
        this.register(new AbuseIPDBProvider_1.AbuseIPDBProvider());
        this.register(new SafeBrowsingProvider_1.SafeBrowsingProvider());
        this.register(new WhoisProvider_1.WhoisProvider());
    }
    register(provider) {
        this.providers.push(provider);
    }
    getProvidersFor(type) {
        return this.providers.filter((p) => p.supports(type));
    }
    async enrichEntity(type, value) {
        const applicableProviders = this.getProvidersFor(type);
        if (applicableProviders.length === 0)
            return {};
        const results = {};
        const promises = applicableProviders.map(async (provider) => {
            try {
                const cacheRef = admin_1.db.collection("enrichment_cache").doc(`${provider.id}_${value}`);
                const cachedDoc = await cacheRef.get();
                if (cachedDoc.exists) {
                    const cached = cachedDoc.data();
                    const ageHours = (Date.now() - new Date(cached === null || cached === void 0 ? void 0 : cached.created_at).getTime()) / (1000 * 60 * 60);
                    if (ageHours < 24) {
                        results[provider.id] = cached === null || cached === void 0 ? void 0 : cached.result;
                        return;
                    }
                }
                const result = await provider.enrich(type, value);
                if (result) {
                    results[provider.id] = result;
                    await cacheRef.set({
                        provider_id: provider.id,
                        entity_value: value,
                        result,
                        created_at: new Date().toISOString()
                    });
                }
            }
            catch (error) {
                console.error(`Provider ${provider.id} failed to enrich ${value}:`, error);
            }
        });
        await Promise.allSettled(promises);
        return results;
    }
}
//# sourceMappingURL=ProviderRegistry.js.map