import {
  runInputStage,
  runLanguageStage,
  runDeterministicIndicators,
  runDeterministicDecision,
} from "../detector";
import { clientIntelligenceStore, type ClientStoreMetadata } from "../intelligence/client-store";
import type {
  WorkerRequest,
  WorkerResponse,
  WorkerScanResult,
} from "./types";

export type WorkerClientOptions = {
  timeoutMs?: number;
  workerFactory?: () => Worker;
  forceMainThreadFallback?: boolean;
};

type PendingRequest = {
  resolve: (val: any) => void;
  reject: (err: any) => void;
  timer: any;
};

/**
 * Main-Thread Manager for the Scanner Web Worker.
 *
 * Provides a resilient, typed interface to offload deterministic scanning
 * to a background Web Worker, with seamless automatic fallback to the
 * main-thread detector if Web Workers are unavailable or fail to initialize.
 */
export class ScannerWorkerClient {
  private _worker: Worker | null = null;
  private _isReady = false;
  private _isInitializing = false;
  private _pendingRequests = new Map<string, PendingRequest>();
  private _timeoutMs: number;
  private _workerFactory?: () => Worker;
  private _useFallback = false;
  private _fallbackReason: string | null = null;

  constructor(options: WorkerClientOptions = {}) {
    this._timeoutMs = options.timeoutMs ?? 10_000;
    this._workerFactory = options.workerFactory;
    this._useFallback = Boolean(options.forceMainThreadFallback);

    if (this._useFallback) {
      this._fallbackReason = "Forced main-thread fallback";
    } else if (typeof Worker === "undefined" && !this._workerFactory) {
      this._useFallback = true;
      this._fallbackReason = "Web Workers are not supported in this runtime environment";
    }
  }

  public get isWorkerActive(): boolean {
    return Boolean(this._worker && !this._useFallback);
  }

  public get isReady(): boolean {
    return this._isReady;
  }

  public get fallbackReason(): string | null {
    return this._fallbackReason;
  }

  /**
   * Initializes the worker and underlying intelligence store.
   */
  public async init(options?: { forceSeed?: boolean }): Promise<ClientStoreMetadata> {
    if (this._isReady) {
      return this._getMetadata();
    }

    if (this._useFallback) {
      return this._initFallback(options);
    }

    try {
      this._ensureWorkerCreated();
      const id = this._generateId();
      const response = await this._sendRequest({
        type: "INIT",
        id,
        options: {
          forceSeed: options?.forceSeed,
          fallbackToSeedOnError: true,
        },
      });

      if (response.type === "READY") {
        this._isReady = true;
        return response.metadata;
      }
      throw new Error(`Unexpected initialization response: ${response.type}`);
    } catch (err: any) {
      console.warn("ScannerWorker initialization failed. Falling back to main-thread execution:", err);
      this._useFallback = true;
      this._fallbackReason = err instanceof Error ? err.message : String(err);
      this._teardownWorker();
      return this._initFallback(options);
    }
  }

  /**
   * Executes a deterministic scan in the background worker (or via fallback).
   */
  public async scan(payload: {
    inputType?: string;
    text?: string;
    url?: string;
  }): Promise<WorkerScanResult> {
    if (this._useFallback || !this._worker) {
      return this._scanFallback(payload);
    }

    try {
      const id = this._generateId();
      const response = await this._sendRequest({
        type: "SCAN",
        id,
        payload,
      });

      if (response.type === "SCAN_RESULT") {
        return response.payload;
      }
      if (response.type === "ERROR") {
        throw new Error(response.error);
      }
      throw new Error(`Unexpected response type: ${response.type}`);
    } catch (err: any) {
      console.warn("Worker scan failed; executing via main-thread fallback:", err);
      return this._scanFallback(payload);
    }
  }

  /**
   * Returns health status of the scanner store and runtime mode.
   */
  public async getStatus(): Promise<{
    status: string;
    counts: { keywords: number; tlds: number; trustedDomains: number };
    isWorker: boolean;
    fallbackReason: string | null;
  }> {
    if (this._useFallback || !this._worker) {
      await clientIntelligenceStore.init({ fallbackToSeedOnError: true });
      return {
        status: clientIntelligenceStore.status,
        counts: clientIntelligenceStore.counts,
        isWorker: false,
        fallbackReason: this._fallbackReason,
      };
    }

    const id = this._generateId();
    const response = await this._sendRequest({ type: "STATUS", id });
    if (response.type === "STATUS_RESULT") {
      return {
        status: response.payload.status,
        counts: response.payload.counts,
        isWorker: true,
        fallbackReason: null,
      };
    }
    throw new Error(`Unexpected status response: ${response.type}`);
  }

  /**
   * Terminates the worker and frees resources.
   */
  public terminate(): void {
    if (this._worker) {
      try {
        this._worker.postMessage({ type: "TERMINATE", id: this._generateId() });
      } catch {}
      this._teardownWorker();
    }
    this._isReady = false;
  }

  // --- Internal Worker Management ---

  private _ensureWorkerCreated(): void {
    if (this._worker) return;

    if (this._workerFactory) {
      this._worker = this._workerFactory();
    } else if (typeof Worker !== "undefined") {
      this._worker = new Worker(
        new URL("../../workers/scanner.worker.ts", import.meta.url),
        { type: "module" }
      );
    } else {
      throw new Error("Web Workers are not supported in this runtime environment");
    }

    this._worker.onmessage = (event: MessageEvent<WorkerResponse>) => {
      this._handleWorkerMessage(event.data);
    };

    this._worker.onerror = (event: ErrorEvent) => {
      console.error("ScannerWorker error event:", event);
      this._rejectAllPending(new Error(event.message || "Worker error occurred"));
    };
  }

  private _handleWorkerMessage(msg: WorkerResponse): void {
    if (!msg || !msg.id) return;
    const pending = this._pendingRequests.get(msg.id);
    if (!pending) return;

    clearTimeout(pending.timer);
    this._pendingRequests.delete(msg.id);

    if (msg.type === "ERROR") {
      pending.reject(new Error(msg.error));
    } else {
      pending.resolve(msg);
    }
  }

  private _sendRequest(request: WorkerRequest): Promise<WorkerResponse> {
    return new Promise((resolve, reject) => {
      if (!this._worker) {
        reject(new Error("Worker is not available"));
        return;
      }

      const timer = setTimeout(() => {
        this._pendingRequests.delete(request.id);
        reject(new Error(`Worker request timed out after ${this._timeoutMs}ms (Request: ${request.type})`));
      }, this._timeoutMs);

      this._pendingRequests.set(request.id, { resolve, reject, timer });
      this._worker.postMessage(request);
    });
  }

  private _teardownWorker(): void {
    this._rejectAllPending(new Error("Worker terminated"));
    if (this._worker) {
      this._worker.terminate();
      this._worker = null;
    }
  }

  private _rejectAllPending(err: Error): void {
    for (const [id, req] of this._pendingRequests.entries()) {
      clearTimeout(req.timer);
      req.reject(err);
    }
    this._pendingRequests.clear();
  }

  private _generateId(): string {
    return `req_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
  }

  // --- Main-Thread Fallback Implementation ---

  private async _initFallback(options?: { forceSeed?: boolean }): Promise<ClientStoreMetadata> {
    await clientIntelligenceStore.init({
      forceSeed: options?.forceSeed,
      fallbackToSeedOnError: true,
    });
    this._isReady = true;
    return clientIntelligenceStore.metadata;
  }

  private async _scanFallback(payload: {
    inputType?: string;
    text?: string;
    url?: string;
  }): Promise<WorkerScanResult> {
    const startTime = performance.now();
    await this._initFallback();

    const normalized = runInputStage({
      inputType: payload.inputType || "text",
      text: payload.text,
      url: payload.url,
    });

    const combinedText = [normalized.text, normalized.url].filter(Boolean).join("\n\n");
    const language = runLanguageStage({ text: combinedText });
    const indicators = runDeterministicIndicators(
      { text: combinedText, url: normalized.url },
      clientIntelligenceStore
    );

    const decision = runDeterministicDecision(
      indicators,
      { checked: false, matches: [] },
      { performed: false, results: {} },
      { url: normalized.url, text: combinedText },
      clientIntelligenceStore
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

  private async _getMetadata(): Promise<ClientStoreMetadata> {
    return clientIntelligenceStore.metadata;
  }
}

/**
 * Singleton scanner worker client.
 */
export const scannerWorkerClient = new ScannerWorkerClient();
