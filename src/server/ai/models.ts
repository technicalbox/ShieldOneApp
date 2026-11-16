/**
 * Defines genuine, verified fallback chains for different Gemini model targets.
 * If the primary model fails (e.g. 404 model not found, 503 overload, 429 quota),
 * the manager will genuinely attempt the next alternate model in the array on the next retry.
 *
 * All target models are verified against Google GenAI SDK v1beta capabilities.
 */
export const MODEL_FALLBACK_CHAINS: Record<string, string[]> = {
  // Primary lightweight default: fall back to standard flash, then resilient tier
  "gemini-flash-lite-latest": [
    "gemini-flash-lite-latest",
    "gemini-flash-latest",
    "gemini-2.5-flash",
  ],
  // Standard flash: fall back to lightweight tier, then resilient tier
  "gemini-flash-latest": [
    "gemini-flash-latest",
    "gemini-flash-lite-latest",
    "gemini-2.5-flash",
  ],
  // Resilient flash tier
  "gemini-2.5-flash": [
    "gemini-2.5-flash",
    "gemini-flash-latest",
    "gemini-flash-lite-latest",
  ],
  // High-capability pro tier
  "gemini-pro-latest": [
    "gemini-pro-latest",
    "gemini-2.5-pro",
    "gemini-flash-latest",
  ],
  "gemini-2.5-pro": [
    "gemini-2.5-pro",
    "gemini-pro-latest",
    "gemini-flash-latest",
  ],
  // Legacy / deprecated model mappings redirected to genuine alternate chains
  "gemini-1.5-flash": [
    "gemini-flash-latest",
    "gemini-flash-lite-latest",
    "gemini-2.5-flash",
  ],
  "gemini-2.0-flash": [
    "gemini-flash-latest",
    "gemini-flash-lite-latest",
    "gemini-2.5-flash",
  ],
  "gemini-1.5-pro": [
    "gemini-pro-latest",
    "gemini-2.5-pro",
    "gemini-flash-latest",
  ],
};

export function getFallbackChain(requestedModel: string): string[] {
  return MODEL_FALLBACK_CHAINS[requestedModel] || [requestedModel];
}

export function getModelForAttempt(requestedModel: string, attemptNumber: number): string {
  const chain = getFallbackChain(requestedModel);
  if (!chain || chain.length === 0) {
    return requestedModel;
  }
  
  // attemptNumber is 1-indexed (1, 2, 3...)
  // We cap the index at the length of the fallback chain
  const index = Math.min(Math.max(0, attemptNumber - 1), chain.length - 1);
  return chain[index];
}

/**
 * Returns whether a model has an alternate model available for fallback
 * on the given attempt number.
 */
export function hasNextFallbackModel(requestedModel: string, currentAttempt: number): boolean {
  const chain = getFallbackChain(requestedModel);
  return currentAttempt < chain.length;
}
