type RateLimitRecord = {
  timestamps: number[];
};

const store = new Map<string, RateLimitRecord>();

export type RateLimitConfig = {
  /** Maximum requests allowed within the window */
  max: number;
  /** Window size in milliseconds */
  windowMs: number;
};

export function checkRateLimit(key: string, config: RateLimitConfig): { success: boolean } {
  const now = Date.now();
  const record = store.get(key) ?? { timestamps: [] };

  // Remove timestamps older than the window
  const validTimestamps = record.timestamps.filter((t) => now - t < config.windowMs);

  if (validTimestamps.length >= config.max) {
    // Keep the record updated even on failure so the memory doesn't leak endlessly
    // but we don't add a new timestamp because the request was rejected.
    store.set(key, { timestamps: validTimestamps });
    return { success: false };
  }

  // Add the new request timestamp
  validTimestamps.push(now);
  store.set(key, { timestamps: validTimestamps });

  return { success: true };
}

// Optional: cleanup interval to prevent memory leaks from inactive users
setInterval(() => {
  const now = Date.now();
  // Assume the longest window we care about is 1 hour
  const maxWindow = 60 * 60 * 1000;
  for (const [key, record] of store.entries()) {
    const valid = record.timestamps.filter((t) => now - t < maxWindow);
    if (valid.length === 0) {
      store.delete(key);
    } else {
      store.set(key, { timestamps: valid });
    }
  }
}, 5 * 60 * 1000).unref?.();
