import { maskKey } from "./metrics";
import type { KeyRecord, KeyStatus } from "./types";

export class KeyPool {
  private pool: KeyRecord[] = [];

  constructor(keys: string[]) {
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

  get poolSize(): number {
    return this.pool.length;
  }

  /**
   * Returns the healthiest key available, preferring keys with fewer active requests.
   */
  acquireKey(): string {
    if (this.pool.length === 0) {
      throw new Error(
        "No Gemini API keys configured. Add GEMINI_API_KEY to your .env file (server-only)."
      );
    }

    this.refreshCooldowns();

    // 1. Try to find a healthy key
    const healthyKeys = this.pool.filter(k => k.status === "healthy");
    
    if (healthyKeys.length > 0) {
      // Sort by active requests (ascending) to distribute load
      healthyKeys.sort((a, b) => a.activeRequests - b.activeRequests);
      const selected = healthyKeys[0];
      selected.activeRequests++;
      selected.totalRequests++;
      return selected.key;
    }

    // 2. If no healthy keys, find one that is cooling down and will be ready soonest
    const coolingKeys = this.pool.filter(k => k.status === "cooling_down" && k.cooldownUntil !== null);
    
    if (coolingKeys.length > 0) {
      coolingKeys.sort((a, b) => a.cooldownUntil! - b.cooldownUntil!);
      const soonest = coolingKeys[0];
      soonest.activeRequests++;
      soonest.totalRequests++;
      return soonest.key; 
    }

    // 3. If all keys are exhausted or disabled, just return the one with the lowest active requests
    const remaining = [...this.pool].sort((a, b) => a.activeRequests - b.activeRequests);
    const fallback = remaining[0];
    fallback.activeRequests++;
    fallback.totalRequests++;
    return fallback.key;
  }

  releaseKey(key: string): void {
    const record = this.pool.find(k => k.key === key);
    if (record && record.activeRequests > 0) {
      record.activeRequests--;
    }
  }

  markSuccess(key: string): void {
    const record = this.pool.find(k => k.key === key);
    if (!record) return;
    
    record.consecutiveFails = 0;
    record.lastSuccessAt = Date.now();
    
    // If it was somehow unhealthy but succeeded, mark it healthy
    if (record.status !== "exhausted" && record.status !== "disabled") {
      record.status = "healthy";
      record.cooldownUntil = null;
    }
  }

  markFailed(key: string, error: any): void {
    const record = this.pool.find((k) => k.key === key);
    if (!record) return;

    record.fails++;
    record.consecutiveFails++;
    record.lastFailedAt = Date.now();

    const code = error?.code || error?.status || error?.response?.status;
    const msg = (error?.message || "").toLowerCase();
    
    const isQuota = code === 429 || code === "RESOURCE_EXHAUSTED" || msg.includes("quota") || msg.includes("resource_exhausted");
    const isRateLimit = msg.includes("rate limit") || msg.includes("rate_limit") || (code === 429 && !isQuota);
    const isServerError = (typeof code === "number" && code >= 500 && code < 600) || msg.includes("500") || msg.includes("503");

    const masked = maskKey(key);

    if (isQuota || isRateLimit) {
      record.status = "cooling_down";
      // Cool down for 5 minutes when quota or rate limit is hit so KeyPool immediately tries the next key
      record.cooldownUntil = Date.now() + 5 * 60 * 1000;
      console.warn(`[KeyPool] Key ${masked} hit quota/rate-limit (${code}). Cooling down for 5m. Rotating to next key.`);
    } else if (isServerError) {
      // Circuit breaker logic for server errors
      if (record.consecutiveFails >= 5) {
        record.status = "disabled";
        // Disable for 5 minutes if it keeps failing with 5xx
        record.cooldownUntil = Date.now() + 5 * 60 * 1000;
        console.error(`[KeyPool] CIRCUIT BREAKER OPEN: Key ${masked} failed 5 times in a row. Disabled for 5 mins.`);
      } else {
        record.status = "cooling_down";
        // 10 seconds for a single server error
        record.cooldownUntil = Date.now() + 10 * 1000;
        console.warn(`[KeyPool] Key ${masked} hit 5xx. Cooling down for 10s.`);
      }
    } else {
      // Not a key/infrastructure issue (e.g. bad prompt). Don't penalize.
      record.consecutiveFails = 0; 
    }
  }

  private refreshCooldowns(): void {
    const now = Date.now();
    for (const record of this.pool) {
      if (record.status !== "healthy" && record.status !== "exhausted") {
        if (record.cooldownUntil && now >= record.cooldownUntil) {
          record.status = "healthy";
          record.cooldownUntil = null;
          console.log(`[KeyPool] Key ${maskKey(record.key)} has recovered and is healthy again.`);
        }
      }
    }
  }

  static fromEnv(): KeyPool {
    const keys: string[] = [];
    
    // Discover GEMINI_API_KEYS (comma-separated)
    if (process.env.GEMINI_API_KEYS) {
      const split = process.env.GEMINI_API_KEYS.split(",").map(k => k.trim()).filter(Boolean);
      keys.push(...split);
    }
    
    // Discover GEMINI_API_KEY
    if (process.env.GEMINI_API_KEY) {
      keys.push(process.env.GEMINI_API_KEY.trim());
    }

    // Discover VITE_GEMINI_API_KEY from process.env
    if (process.env.VITE_GEMINI_API_KEY) {
      keys.push(process.env.VITE_GEMINI_API_KEY.trim());
    }

    // Fallback: check import.meta.env (Vite SSR provides VITE_ vars here)
    try {
      const viteEnv = (import.meta as any).env;
      if (viteEnv?.VITE_GEMINI_API_KEY && !keys.includes(viteEnv.VITE_GEMINI_API_KEY.trim())) {
        keys.push(viteEnv.VITE_GEMINI_API_KEY.trim());
      }
    } catch {
      // import.meta.env not available in this runtime
    }

    // Discover numbered keys (e.g. GEMINI_API_KEY_1)
    for (const [key, value] of Object.entries(process.env)) {
      if ((key.startsWith("GEMINI_API_KEY_") || key.startsWith("VITE_GEMINI_API_KEY_")) && value) {
        keys.push(value.trim());
      }
    }

    if (keys.length === 0) {
      console.error("[KeyPool] Error: No GEMINI_API_KEY or VITE_GEMINI_API_KEY found in environment variables.");
    }

    return new KeyPool(keys);
  }
}

