import { createHash } from "crypto";

const activeRequests = new Map<string, Promise<any>>();

/**
 * Deduplicates concurrent identical requests by coalescing their promises.
 * If request A and request B have the same cacheKey, and request A is still running,
 * request B will simply wait for request A's promise to resolve and return its result.
 */
export function deduplicate<T>(
  cacheKey: string,
  operation: () => Promise<T>
): Promise<T> {
  if (activeRequests.has(cacheKey)) {
    console.log(`[Deduplicator] Coalescing duplicate request for key: ${cacheKey.substring(0, 8)}...`);
    return activeRequests.get(cacheKey) as Promise<T>;
  }

  const promise = operation().finally(() => {
    // Remove the promise from the map once it resolves or rejects
    // We only deduplicate CONCURRENT requests. 
    // For long-term caching, use Firestore or a real cache layer.
    activeRequests.delete(cacheKey);
  });

  activeRequests.set(cacheKey, promise);

  return promise;
}

/**
 * Generates a SHA-256 hash of a string, useful for generating deduplication cache keys.
 */
export function generateHash(content: string): string {
  return createHash("sha256").update(content).digest("hex");
}
