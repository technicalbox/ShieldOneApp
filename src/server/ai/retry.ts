export const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export function isRetryableAiError(error: any): boolean {
  const code = error?.code || error?.status || error?.response?.status;
  const msg = (error?.message || "").toLowerCase();
  
  // 429 = Rate limit or Quota exceeded (Google SDK uses status: "RESOURCE_EXHAUSTED" or code: 429)
  if (
    code === 429 || 
    code === "RESOURCE_EXHAUSTED" || 
    msg.includes("quota") || 
    msg.includes("rate limit") || 
    msg.includes("resource_exhausted") ||
    msg.includes("429")
  ) {
    return true;
  }
  
  // 404 = Model not found / unavailable on this API key (trigger fallback model!)
  if (code === 404 || msg.includes("not found") || msg.includes("not_found")) return true;
  
  // 5xx = Server errors
  if ((typeof code === "number" && code >= 500 && code < 600) || msg.includes("500") || msg.includes("503") || msg.includes("502")) return true;
  
  // Network/Connection errors (e.g. fetch failed)
  if (!code && (msg.includes("fetch failed") || msg.includes("network") || msg.includes("econnreset"))) {
    return true;
  }
  
  return false;
}

export async function withRetry<T>(
  operation: (attempt: number) => Promise<T>,
  options: {
    maxRetries: number;
    initialDelayMs?: number;
    maxDelayMs?: number;
    shouldRetry?: (error: any) => boolean;
    onRetry?: (error: any, attempt: number) => void;
  }
): Promise<T> {
  const { 
    maxRetries, 
    initialDelayMs = 500, 
    maxDelayMs = 5000,
    shouldRetry = isRetryableAiError,
    onRetry
  } = options;

  let attempt = 1;
  
  while (true) {
    try {
      return await operation(attempt);
    } catch (error: any) {
      if (attempt > maxRetries || !shouldRetry(error)) {
        throw error;
      }
      
      onRetry?.(error, attempt);
      
      // Calculate delay: initialDelay * 2^(attempt-1) + jitter
      const backoff = initialDelayMs * Math.pow(2, attempt - 1);
      const jitter = Math.random() * 200;
      const waitTime = Math.min(backoff + jitter, maxDelayMs);
      
      await delay(waitTime);
      attempt++;
    }
  }
}
