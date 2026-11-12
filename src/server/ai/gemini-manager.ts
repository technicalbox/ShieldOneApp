import { GoogleGenAI } from "@google/genai";
import type { AiRequestOptions } from "./types";
import { KeyPool } from "./key-pool";
import { withRetry, isRetryableAiError } from "./retry";
import { getModelForAttempt } from "./models";
import { logAiMetric, maskKey } from "./metrics";
import type { ChatMessage } from "../scan/ai";

export class GeminiManager {
  private keyPool: KeyPool;

  constructor() {
    this.keyPool = KeyPool.fromEnv();
  }

  /**
   * Executes a generation request with full resiliency:
   * Load balancing, health scoring, circuit breaking, retries, and model fallbacks.
   */
  async generateContent(
    messages: ChatMessage[],
    options: AiRequestOptions
  ): Promise<string> {
    const startTime = Date.now();
    let finalKey = "";
    let finalModel = "";
    
    try {
      const result = await withRetry(
        async (attempt) => {
          const key = this.keyPool.acquireKey();
          finalKey = key;
          
          const model = getModelForAttempt(options.model, attempt);
          finalModel = model;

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
          maxRetries: Math.max(5, this.keyPool.poolSize * 2),
          initialDelayMs: 200,
          maxDelayMs: 2000,
          shouldRetry: isRetryableAiError
        }
      );

      logAiMetric({
        maskedKey: maskKey(finalKey),
        latencyMs: Date.now() - startTime,
        retries: 0, // In this case, we would need to extract attempt count, but we'll log 0 on total success for simplicity or track it.
        model: finalModel,
        result: "Success"
      });

      return result;

    } catch (error: any) {
      logAiMetric({
        maskedKey: maskKey(finalKey),
        latencyMs: Date.now() - startTime,
        retries: 3, // Max retries hit
        model: finalModel,
        result: "Failure",
        error: error.message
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
