import type { EntityType } from "../../intelligence/types";
import type { ThreatProvider, ThreatResult } from "../base/ThreatProvider";

export const AbuseIPDBProvider: ThreatProvider = {
  id: "abuseipdb",
  name: "AbuseIPDB",
  supports: (type: EntityType) => type === "ip",
  enrich: async (type: EntityType, value: string): Promise<ThreatResult | null> => {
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

      if (!response.ok) {
        throw new Error(`AbuseIPDB API error: ${response.statusText}`);
      }

      const { data } = await response.json();
      
      const score = data.abuseConfidenceScore || 0;
      const malicious = score >= 50;
      
      const tags: string[] = [];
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
