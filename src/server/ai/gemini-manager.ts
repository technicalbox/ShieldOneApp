import { GoogleGenAI } from "@google/genai";
import type { AiRequestOptions } from "./types";
import { KeyPool } from "./key-pool";
import { withRetry, isRetryableAiError, categorizeAiError } from "./retry";
import { getModelForAttempt, getFallbackChain } from "./models";
import { logAiMetric, maskKey } from "./metrics";
import { logScanDiagnostic } from "../scan/observability";
import type { ChatMessage } from "../scan/ai";

export class GeminiManager {
  private keyPool: KeyPool;

  constructor() {
    this.keyPool = KeyPool.fromEnv();
  }

  /**
   * Executes a generation request with full resiliency:
   * Load balancing, health scoring, circuit breaking, retries, and genuine model fallbacks.
   */
  async generateContent(
    messages: ChatMessage[],
    options: AiRequestOptions
  ): Promise<string> {
    const startTime = Date.now();
    let finalKey = "";
    let finalModel = options.model;
    let actualAttempts = 0;
    const chain = getFallbackChain(options.model);
    let previousModel = options.model;

    const stage = options.model.includes("ocr") ? "gemini_ocr" : "gemini_reasoning";
    
    try {
      const result = await withRetry(
        async (attempt) => {
          actualAttempts = attempt;
          const key = this.keyPool.acquireKey();
          finalKey = key;
          
          const model = getModelForAttempt(options.model, attempt);
          finalModel = model;

          if (attempt > 1 && model !== previousModel) {
            logScanDiagnostic({
              scanId: options.scanId,
              inputType: options.inputType || "unknown",
              stage: "gemini_fallback",
              status: "fallback",
              model,
              details: {
                from_model: previousModel,
                to_model: model,
                attempt,
              },
            });
            previousModel = model;
          }

          try {
            const ai = new GoogleGenAI({ apiKey: key });
            const contents = this.formatMessages(messages);

            const response = await ai.models.generateContent({
              model,
              contents,
              config: {
                maxOutputTokens: options.maxTokens ?? 2400,
                responseMimeType: options.json ? "application/json" : "text/plain",
              },
            });

            if (!response.text) {
              throw new Error("The analysis service returned an empty response.");
            }

            this.keyPool.markSuccess(key);
            return response.text;
          } catch (error: any) {
            this.keyPool.markFailed(key, error);
            throw error;
          } finally {
            this.keyPool.releaseKey(key);
          }
        },
        {
          // Allow retrying through available fallback models and keys, capped at 4 attempts
          maxRetries: Math.min(4, Math.max(chain.length, this.keyPool.poolSize * 2)),
          initialDelayMs: 250,
          maxDelayMs: 2000,
          shouldRetry: isRetryableAiError,
        }
      );

      const latencyMs = Date.now() - startTime;
      logAiMetric({
        maskedKey: maskKey(finalKey),
        latencyMs,
        retries: Math.max(0, actualAttempts - 1),
        model: finalModel,
        result: "Success"
      });

      logScanDiagnostic({
        scanId: options.scanId,
        inputType: options.inputType || "unknown",
        stage,
        status: "success",
        model: finalModel,
        latencyMs,
        details: { attempts: actualAttempts },
      });

      return result;

    } catch (error: any) {
      const latencyMs = Date.now() - startTime;
      const errorCategory = categorizeAiError(error);

      logAiMetric({
        maskedKey: maskKey(finalKey),
        latencyMs,
        retries: Math.max(0, actualAttempts - 1),
        model: finalModel,
        result: "Failure",
        error: error.message
      });

      logScanDiagnostic({
        scanId: options.scanId,
        inputType: options.inputType || "unknown",
        stage,
        status: "failed",
        model: finalModel,
        latencyMs,
        errorCategory,
        details: { attempts: actualAttempts, code: error?.code || error?.status || "UNKNOWN" },
      });
      
      throw error;
    }
  }

  private formatMessages(messages: ChatMessage[]) {
    return messages.map((msg) => {
      let parts = [];
      if (typeof msg.content === "string") {
        parts = [{ text: msg.content }];
      } else {
        parts = msg.content.map((part) => {
          if (part.type === "text") return { text: part.text };
          if (part.type === "image_url") {
            const match = part.image_url.url.match(/^data:(image\/\w+);base64,(.*)$/);
            if (match) {
              return {
                inlineData: {
                  mimeType: match[1],
                  data: match[2],
                },
              };
            }
            throw new Error("Unsupported image format");
          }
          return { text: "" };
        });
      }
      
      return {
        role: msg.role === "system" ? "model" : "user",
        parts,
      };
    });
  }
}

// Lazy singleton — avoids crashing at module-load time if env vars aren't ready yet
let _instance: GeminiManager | null = null;

export function getGeminiManager(): GeminiManager {
  if (!_instance) {
    _instance = new GeminiManager();
  }
  return _instance;
}

/** @deprecated Use getGeminiManager() instead. Kept for backward compatibility. */
export const geminiManager: GeminiManager = new Proxy({} as GeminiManager, {
  get(_target, prop, receiver) {
    return Reflect.get(getGeminiManager(), prop, receiver);
  },
});
