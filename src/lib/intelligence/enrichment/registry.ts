import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { EntityType } from "../types";
import type { EnrichmentProvider, EnrichmentResult } from "./provider";

import { VirusTotalProvider } from "./providers/virustotal";
import { AbuseIPDBProvider } from "./providers/abuseipdb";
import { SafeBrowsingProvider } from "./providers/safebrowsing";
import { WhoisProvider } from "./providers/whois";

// Lazy singleton — avoids crashing the SSR module evaluator when env vars
// aren't yet available at import-evaluation time.
let _supabase: SupabaseClient | null = null;
function getSupabase(): SupabaseClient {
  if (!_supabase) {
    const url = process.env["SUPABASE_URL"] || process.env["VITE_SUPABASE_URL"];
    const key = process.env["SUPABASE_SERVICE_ROLE_KEY"];
    if (!url || !key) {
      throw new Error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY for enrichment registry");
    }
    _supabase = createClient(url, key);
  }
  return _supabase;
}

class EnrichmentRegistry {
  private providers: Map<string, EnrichmentProvider> = new Map();

  register(provider: EnrichmentProvider) {
    this.providers.set(provider.id, provider);
  }

  getProvidersFor(type: EntityType): EnrichmentProvider[] {
    return Array.from(this.providers.values()).filter(p => p.supports(type));
  }

  async enrichEntity(type: EntityType, value: string): Promise<Record<string, EnrichmentResult>> {
    const supportedProviders = this.getProvidersFor(type);
    if (supportedProviders.length === 0) return {};

    const results: Record<string, EnrichmentResult> = {};

    await Promise.allSettled(
      supportedProviders.map(async (provider) => {
        try {
          // 1. Check Cache
          const cacheKey = `${provider.id}:${type}:${value}`;
          const { data: cached } = await getSupabase()
            .from("enrichment_cache")
            .select("*")
            .eq("entity_id", cacheKey)
            .eq("provider", provider.id)
            .single();

          if (cached && new Date(cached.expires_at) > new Date()) {
            results[provider.id] = cached.result as unknown as EnrichmentResult;
            return;
          }

          // 2. Fetch from Provider
          const result = await provider.enrich(type, value);
          if (!result) return;

          results[provider.id] = result;

          // 3. Save to Cache (expires in 24 hours)
          const expiresAt = new Date();
          expiresAt.setHours(expiresAt.getHours() + 24);

          await getSupabase().from("enrichment_cache").upsert({
            entity_id: cacheKey,
            provider: provider.id,
            result: result as any,
            fetched_at: new Date().toISOString(),
            expires_at: expiresAt.toISOString(),
          }, { onConflict: "entity_id,provider" });

        } catch (error) {
          console.error(`[Enrichment] Provider ${provider.id} failed for ${value}:`, error);
        }
      })
    );

    return results;
  }
}

export const registry = new EnrichmentRegistry();

// Register plugins
registry.register(VirusTotalProvider);
registry.register(AbuseIPDBProvider);
registry.register(SafeBrowsingProvider);
registry.register(WhoisProvider);

