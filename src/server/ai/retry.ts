export const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export type AiErrorCategory =
  | "rate_limit"
  | "auth_error"
  | "invalid_argument"
  | "not_found"
  | "server_error"
  | "network_error"
  | "unknown";

export function categorizeAiError(error: any): AiErrorCategory {
  const code = error?.code || error?.status || error?.response?.status;
  const msg = (error?.message || "").toLowerCase();

  // 400 = Bad Request / Invalid Argument / Content not specified — Permanent client error; NEVER retry
  if (
    code === 400 ||
    code === "INVALID_ARGUMENT" ||
    msg.includes("invalid argument") ||
    msg.includes("bad request") ||
    msg.includes("contents is not specified")
  ) {
    return "invalid_argument";
  }

  // 401 / 403 = Unauthorized / Forbidden / API key invalid — Permanent auth error; NEVER retry same key
  if (
    code === 401 ||
    code === 403 ||
    code === "PERMISSION_DENIED" ||
    code === "UNAUTHENTICATED" ||
    msg.includes("permission denied") ||
    msg.includes("unauthenticated") ||
    msg.includes("api key not valid") ||
    msg.includes("api_key_invalid")
  ) {
    return "auth_error";
  }

  // 404 = Model Not Found / Unsupported Method — Retryable via alternate model fallback
  if (
    code === 404 ||
    code === "NOT_FOUND" ||
    msg.includes("not found") ||
    msg.includes("not_found") ||
    msg.includes("is not found for api version")
  ) {
    return "not_found";
  }

  // 429 = Rate limit or Quota exceeded (Google SDK uses status: "RESOURCE_EXHAUSTED" or code: 429)
  if (
    code === 429 || 
    code === "RESOURCE_EXHAUSTED" || 
    msg.includes("quota") || 
    msg.includes("rate limit") || 
    msg.includes("resource_exhausted") ||
    msg.includes("429")
  ) {
    return "rate_limit";
  }

  // 5xx = Server errors / Overloaded
  if (
    (typeof code === "number" && code >= 500 && code < 600) ||
    code === "UNAVAILABLE" ||
    code === "INTERNAL" ||
    msg.includes("500") ||
    msg.includes("503") ||
    msg.includes("502") ||
    msg.includes("overloaded")
  ) {
    return "server_error";
  }

  // Network/Connection errors (e.g. fetch failed)
  if (!code && (msg.includes("fetch failed") || msg.includes("network") || msg.includes("econnreset") || msg.includes("etimedout"))) {
    return "network_error";
  }

  return "unknown";
}

export function isRetryableAiError(error: any): boolean {
  const category = categorizeAiError(error);
  // Invalid arguments (400) and auth failures (401/403) must never be repeatedly retried
  if (category === "invalid_argument" || category === "auth_error" || category === "unknown") {
    return false;
  }
  return true;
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
