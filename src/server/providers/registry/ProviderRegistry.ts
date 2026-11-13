import type { EntityType } from "../../intelligence/types";
import type { ThreatProvider, ThreatResult } from "../base/ThreatProvider";
import { VirusTotalProvider } from "../virustotal/VirusTotalProvider";
import { AbuseIPDBProvider } from "../abuseipdb/AbuseIPDBProvider";
import { SafeBrowsingProvider } from "../google/SafeBrowsingProvider";
import { WhoisProvider } from "../whois/WhoisProvider";
import { db } from "../../../lib/firebase/server-client";
import { doc, collection, getDoc, setDoc } from "firebase/firestore/lite";

class ProviderRegistry {
  private providers: ThreatProvider[] = [];

  constructor() {
    this.register(VirusTotalProvider);
    this.register(AbuseIPDBProvider);
    this.register(SafeBrowsingProvider);
    this.register(WhoisProvider);
  }

  register(provider: ThreatProvider) {
    this.providers.push(provider);
  }

  getProvidersFor(type: EntityType): ThreatProvider[] {
    return this.providers.filter((p) => p.supports(type));
  }

  async enrichEntity(type: EntityType, value: string): Promise<Record<string, ThreatResult>> {
    const applicableProviders = this.getProvidersFor(type);
    if (applicableProviders.length === 0) return {};

    const results: Record<string, ThreatResult> = {};
    const promises = applicableProviders.map(async (provider) => {
      try {
        const safeKey = Buffer.from(value).toString("base64url");
        const cacheRef = doc(collection(db, "enrichment_cache"), `${provider.id}_${safeKey}`);
        const cachedDoc = await getDoc(cacheRef);

        if (cachedDoc.exists()) {
          const cached = cachedDoc.data();
          const ageHours = (Date.now() - new Date(cached?.created_at).getTime()) / (1000 * 60 * 60);
          
          if (ageHours < 24) {
            results[provider.id] = cached?.result as ThreatResult;
            return;
          }
        }

        const timeoutPromise = new Promise<null>((_, reject) => 
          setTimeout(() => reject(new Error('Provider timeout')), 5000)
        );
        const result = await Promise.race([
          provider.enrich(type, value),
          timeoutPromise
        ]);

        if (result) {
          results[provider.id] = result;
          await setDoc(cacheRef, {
            provider_id: provider.id,
            entity_value: value,
            result,
            created_at: new Date().toISOString()
          });
        }
      } catch (error) {
        console.error(`Provider ${provider.id} failed to enrich ${value}:`, error);
      }
    });

    await Promise.allSettled(promises);
    return results;
  }
}



export const registry = new ProviderRegistry();
