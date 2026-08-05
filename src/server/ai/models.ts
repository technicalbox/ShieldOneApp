/**
 * Defines fallback chains for different model targets.
 * If the primary model fails (e.g. due to overload or un-availability),
 * the manager will attempt the next model in the array on the next retry.
 */
export const MODEL_FALLBACK_CHAINS: Record<string, string[]> = {
  // Reasoning requires high intelligence, fallback to older pro or top flash
  "gemini-2.5-pro": [
    "gemini-2.5-pro",
    "gemini-2.5-flash",
    "gemini-2.0-flash",
    "gemini-1.5-pro",
  ],
  // OCR/Fast tasks can use any flash model
  "gemini-2.5-flash": [
    "gemini-2.5-flash",
    "gemini-2.0-flash",
    "gemini-1.5-flash",
  ],
};

export function getModelForAttempt(requestedModel: string, attemptNumber: number): string {
  const chain = MODEL_FALLBACK_CHAINS[requestedModel];
  if (!chain || chain.length === 0) {
    return requestedModel;
  }
  
  // attemptNumber is 1-indexed (1, 2, 3...)
  // We cap the index at the length of the fallback chain
  const index = Math.min(attemptNumber - 1, chain.length - 1);
  return chain[index];
}
