/**
 * Wraps a promise with a hard timeout.
 * If the promise does not resolve within `timeoutMs`, it rejects with a TimeoutError.
 */
export function withTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number,
  fallbackValue?: T
): Promise<T> {
  let timeoutId: NodeJS.Timeout;

  const timeoutPromise = new Promise<T>((_, reject) => {
    timeoutId = setTimeout(() => {
      if (fallbackValue !== undefined) {
        // If a fallback is provided, don't reject, just return the fallback.
        // Wait, since we are inside a promise executor, we can't resolve the outer promise directly if we reject.
        // Actually, we can just reject and catch it later, but for simplicity:
        reject(new Error(`Operation timed out after ${timeoutMs}ms`));
      } else {
        reject(new Error(`Operation timed out after ${timeoutMs}ms`));
      }
    }, timeoutMs);
  });

  return Promise.race([
    promise.then((result) => {
      clearTimeout(timeoutId);
      return result;
    }).catch((err) => {
      clearTimeout(timeoutId);
      throw err;
    }),
    timeoutPromise
  ]).catch((err) => {
    if (fallbackValue !== undefined && err.message.includes("timed out")) {
      return fallbackValue;
    }
    throw err;
  });
}
