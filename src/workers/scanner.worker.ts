/// <reference lib="webworker" />

import {
  runInputStage,
  runLanguageStage,
  runDeterministicIndicators,
  runDeterministicDecision,
} from "../lib/detector";
import { ClientIntelligenceStore } from "../lib/intelligence/client-store";
import type {
  WorkerRequest,
  WorkerResponse,
  WorkerScanResult,
} from "../lib/workers/types";

// Dedicated Web Worker global context
const ctx: DedicatedWorkerGlobalScope = self as any;

// Worker-local ClientIntelligenceStore instance using self.indexedDB
const store = new ClientIntelligenceStore(
  typeof indexedDB !== "undefined" ? indexedDB : (self as any).indexedDB
);

let isStoreReady = false;

async function ensureStoreReady(): Promise<void> {
  if (!isStoreReady) {
    await store.init({ fallbackToSeedOnError: true });
    isStoreReady = true;
  }
}

/**
 * Executes the complete on-device deterministic scanning pipeline.
 */
async function processScan(payload: {
  inputType?: string;
  text?: string;
  url?: string;
}): Promise<WorkerScanResult> {
  const startTime = performance.now();
  await ensureStoreReady();

  // 1. Normalize input
  const normalized = runInputStage({
    inputType: payload.inputType || "text",
    text: payload.text,
    url: payload.url,
  });

  const combinedText = [normalized.text, normalized.url].filter(Boolean).join("\n\n");

  // 2. Language Detection
  const language = runLanguageStage({ text: combinedText });

  // 3. Extract deterministic indicators & query store
  const indicators = runDeterministicIndicators(
    { text: combinedText, url: normalized.url },
    store
  );

  // 4. Evaluate decision engine
  const decision = runDeterministicDecision(
    indicators,
    { checked: false, matches: [] }, // Offline/worker level: community unqueried
    { performed: false, results: {} }, // Offline/worker level: external unqueried
    { url: normalized.url, text: combinedText },
    store
  );

  const executionTimeMs = Math.round((performance.now() - startTime) * 100) / 100;

  return {
    normalized,
    language,
    indicators,
    decision,
    executionTimeMs,
  };
}

// Global message listener
ctx.addEventListener("message", async (event: MessageEvent<WorkerRequest>) => {
  const msg = event.data;

  // Validate basic message shape
  if (!msg || typeof msg !== "object" || !msg.type || !msg.id) {
    const errorResponse: WorkerResponse = {
      type: "ERROR",
      id: msg?.id || "unknown",
      error: "Malformed request message: missing type or id",
      code: "INVALID_MESSAGE",
    };
    ctx.postMessage(errorResponse);
    return;
  }

  try {
    switch (msg.type) {
      case "INIT": {
        await store.init(msg.options);
        isStoreReady = true;
        const response: WorkerResponse = {
          type: "READY",
          id: msg.id,
          metadata: store.metadata,
        };
        ctx.postMessage(response);
        break;
      }

      case "SCAN": {
        const result = await processScan(msg.payload);
        const response: WorkerResponse = {
          type: "SCAN_RESULT",
          id: msg.id,
          payload: result,
        };
        ctx.postMessage(response);
        break;
      }

      case "STATUS": {
        await ensureStoreReady();
        const response: WorkerResponse = {
          type: "STATUS_RESULT",
          id: msg.id,
          payload: {
            status: store.status,
            counts: store.counts,
            loadError: store.loadError,
          },
        };
        ctx.postMessage(response);
        break;
      }

      case "TERMINATE": {
        ctx.close();
        break;
      }

      default: {
        const response: WorkerResponse = {
          type: "ERROR",
          id: (msg as any).id,
          error: `Unknown message type: ${(msg as any).type}`,
          code: "UNKNOWN_TYPE",
        };
        ctx.postMessage(response);
        break;
      }
    }
  } catch (err: any) {
    const response: WorkerResponse = {
      type: "ERROR",
      id: msg.id,
      error: err instanceof Error ? err.message : String(err),
      code: "INTERNAL_ERROR",
    };
    ctx.postMessage(response);
  }
});
