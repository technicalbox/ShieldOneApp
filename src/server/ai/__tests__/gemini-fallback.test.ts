import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import {
  MODEL_FALLBACK_CHAINS,
  getFallbackChain,
  getModelForAttempt,
  hasNextFallbackModel,
} from "../models";
import {
  categorizeAiError,
  isRetryableAiError,
  withRetry,
} from "../retry";
import { KeyPool } from "../key-pool";

describe("Task 1 — Gemini Model Fallback Chains & Compatibility", () => {
  it("defines genuine non-circular fallback chains for all model tiers", () => {
    for (const [model, chain] of Object.entries(MODEL_FALLBACK_CHAINS)) {
      expect(chain.length).toBeGreaterThan(1);
      // Ensure no circular adjacent duplicates in chain
      for (let i = 0; i < chain.length - 1; i++) {
        expect(chain[i]).not.toBe(chain[i + 1]);
      }
    }
  });

  it("attempts genuine alternate models across successive attempts", () => {
    const primary = "gemini-flash-lite-latest";
    const attempt1Model = getModelForAttempt(primary, 1);
    const attempt2Model = getModelForAttempt(primary, 2);
    const attempt3Model = getModelForAttempt(primary, 3);

    expect(attempt1Model).toBe("gemini-flash-lite-latest");
    expect(attempt2Model).toBe("gemini-flash-latest");
    expect(attempt3Model).toBe("gemini-2.5-flash");

    // All 3 models must be distinct (genuine fallback)
    expect(attempt1Model).not.toBe(attempt2Model);
    expect(attempt2Model).not.toBe(attempt3Model);
  });

  it("reports whether a model has further alternate fallback targets", () => {
    const primary = "gemini-flash-lite-latest";
    expect(hasNextFallbackModel(primary, 1)).toBe(true);
    expect(hasNextFallbackModel(primary, 2)).toBe(true);
    expect(hasNextFallbackModel(primary, 3)).toBe(false);
  });

  it("maps legacy aliases to genuine alternate model chains", () => {
    const legacy15 = getFallbackChain("gemini-1.5-flash");
    expect(legacy15[0]).toBe("gemini-flash-latest");
    expect(legacy15[1]).toBe("gemini-flash-lite-latest");
    expect(legacy15[2]).toBe("gemini-2.5-flash");
  });
});

describe("Task 1 — Error Categorization & Retry Policy", () => {
  it("categorizes 400 Bad Request / Invalid Argument as permanent non-retryable error", () => {
    const err400 = { status: 400, message: "GenerateContentRequest.contents: contents is not specified" };
    expect(categorizeAiError(err400)).toBe("invalid_argument");
    expect(isRetryableAiError(err400)).toBe(false);
  });

  it("categorizes 401 / 403 API key errors as permanent non-retryable auth error", () => {
    const err401 = { status: 401, message: "API key not valid. Please pass a valid API key." };
    const err403 = { status: 403, message: "Permission denied on the service" };
    expect(categorizeAiError(err401)).toBe("auth_error");
    expect(isRetryableAiError(err401)).toBe(false);
    expect(categorizeAiError(err403)).toBe("auth_error");
    expect(isRetryableAiError(err403)).toBe(false);
  });

  it("categorizes 404 Model Not Found as retryable for model fallback", () => {
    const err404 = { status: 404, message: "models/gemini-unavailable is not found for api version" };
    expect(categorizeAiError(err404)).toBe("not_found");
    expect(isRetryableAiError(err404)).toBe(true);
  });

  it("categorizes 429 Rate Limit / Quota Exceeded as retryable", () => {
    const err429 = { status: 429, message: "RESOURCE_EXHAUSTED: quota exceeded" };
    expect(categorizeAiError(err429)).toBe("rate_limit");
    expect(isRetryableAiError(err429)).toBe(true);
  });

  it("categorizes 500 / 503 Server Errors as retryable", () => {
    const err503 = { status: 503, message: "The model is overloaded. Please try again later." };
    expect(categorizeAiError(err503)).toBe("server_error");
    expect(isRetryableAiError(err503)).toBe(true);
  });
});

describe("Task 1 — Model Fallback Execution in withRetry", () => {
  it("successfully falls back to genuine alternate model when primary fails with 404", async () => {
    const modelsAttempted: string[] = [];
    const requestedModel = "gemini-flash-lite-latest";

    const result = await withRetry(
      async (attempt) => {
        const currentModel = getModelForAttempt(requestedModel, attempt);
        modelsAttempted.push(currentModel);

        if (attempt === 1) {
          // Primary model fails with 404 Model Not Found
          throw { status: 404, message: "models/gemini-flash-lite-latest is not found" };
        }
        // Alternate model succeeds
        return `Success from ${currentModel}`;
      },
      {
        maxRetries: 3,
        initialDelayMs: 10,
        maxDelayMs: 50,
      }
    );

    expect(result).toBe("Success from gemini-flash-latest");
    expect(modelsAttempted).toEqual(["gemini-flash-lite-latest", "gemini-flash-latest"]);
  });

  it("immediately halts and throws on permanent 400 Bad Request without wasting retries", async () => {
    let callCount = 0;

    await expect(
      withRetry(
        async () => {
          callCount++;
          throw { status: 400, message: "Invalid argument: contents is not specified" };
        },
        {
          maxRetries: 5,
          initialDelayMs: 10,
        }
      )
    ).rejects.toMatchObject({ status: 400 });

    expect(callCount).toBe(1); // Never retried
  });

  it("respects retry limits and exhausts when all models fail", async () => {
    let callCount = 0;

    await expect(
      withRetry(
        async () => {
          callCount++;
          throw { status: 503, message: "Service Unavailable" };
        },
        {
          maxRetries: 2,
          initialDelayMs: 10,
          maxDelayMs: 20,
        }
      )
    ).rejects.toMatchObject({ status: 503 });

    expect(callCount).toBe(3); // 1 initial + 2 retries
  });
});

describe("Task 3 — API Key Security & VITE_ Fallback Removal", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
    delete process.env.GEMINI_API_KEY;
    delete process.env.GEMINI_API_KEYS;
    delete process.env.VITE_GEMINI_API_KEY;
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it("ignores VITE_GEMINI_API_KEY to prevent bundling secrets into client", () => {
    process.env.VITE_GEMINI_API_KEY = "AIzaSyLeakedToClientKey";

    const pool = KeyPool.fromEnv();
    expect(pool.poolSize).toBe(0);
    expect(() => pool.acquireKey()).toThrow("No Gemini API keys configured");
  });

  it("discovers server-only GEMINI_API_KEY correctly", () => {
    process.env.GEMINI_API_KEY = "AIzaSyServerOnlyKey123456789";

    const pool = KeyPool.fromEnv();
    expect(pool.poolSize).toBe(1);
    expect(pool.acquireKey()).toBe("AIzaSyServerOnlyKey123456789");
  });

  it("disables key immediately upon encountering 401 / 403 auth error", () => {
    const key = "AIzaSyInvalidKey";
    const pool = new KeyPool([key]);

    pool.markFailed(key, { status: 401, message: "API key not valid" });

    // Key status should be disabled, preventing immediate re-selection
    const record = (pool as any).pool[0];
    expect(record.status).toBe("disabled");
  });
});

