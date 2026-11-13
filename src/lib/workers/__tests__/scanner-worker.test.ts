import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { ScannerWorkerClient } from "../scanner-worker-client";
import {
  runInputStage,
  runLanguageStage,
  runDeterministicIndicators,
  runDeterministicDecision,
} from "../../detector";
import { clientIntelligenceStore } from "../../intelligence/client-store";
import type { WorkerRequest, WorkerResponse } from "../types";

/**
 * Compliant in-process Worker mock for Vitest to test message routing,
 * asynchronous postMessage dispatch, and event listener lifecycle.
 */
class MockWorker implements Worker {
  public onmessage: ((this: Worker, ev: MessageEvent) => any) | null = null;
  public onerror: ((this: AbstractWorker, ev: ErrorEvent) => any) | null = null;
  public onmessageerror: ((this: Worker, ev: MessageEvent) => any) | null = null;
  public terminated = false;
  public messageLog: any[] = [];

  constructor(private _handler: (msg: any, postMessage: (res: any) => void) => void) {}

  postMessage(message: any) {
    if (this.terminated) return;
    this.messageLog.push(message);

    setTimeout(() => {
      this._handler(message, (response: any) => {
        if (!this.terminated && this.onmessage) {
          this.onmessage(new MessageEvent("message", { data: response }));
        }
      });
    }, 5);
  }

  terminate() {
    this.terminated = true;
  }

  addEventListener() {}
  removeEventListener() {}
  dispatchEvent() {
    return true;
  }
}

describe("ScannerWorker — Architecture & Message Dispatch", () => {
  let mockWorker: MockWorker;
  let client: ScannerWorkerClient;

  beforeEach(async () => {
    await clientIntelligenceStore.init({ fallbackToSeedOnError: true });

    // Emulate scanner.worker.ts execution logic in the mock worker
    mockWorker = new MockWorker((msg: WorkerRequest, postReply) => {
      if (!msg || typeof msg !== "object" || !msg.type || !msg.id) {
        postReply({
          type: "ERROR",
          id: msg?.id || "unknown",
          error: "Malformed request message: missing type or id",
        });
        return;
      }

      if (msg.type === "INIT") {
        postReply({
          type: "READY",
          id: msg.id,
          metadata: clientIntelligenceStore.metadata,
        });
      } else if (msg.type === "SCAN") {
        const payload = msg.payload;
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

        postReply({
          type: "SCAN_RESULT",
          id: msg.id,
          payload: {
            normalized,
            language,
            indicators,
            decision,
            executionTimeMs: 1.25,
          },
        });
      } else if (msg.type === "STATUS") {
        postReply({
          type: "STATUS_RESULT",
          id: msg.id,
          payload: {
            status: clientIntelligenceStore.status,
            counts: clientIntelligenceStore.counts,
            loadError: clientIntelligenceStore.loadError,
          },
        });
      } else if (msg.type === "TERMINATE") {
        postReply({ type: "READY", id: msg.id, metadata: clientIntelligenceStore.metadata });
      }
    });

    client = new ScannerWorkerClient({
      workerFactory: () => mockWorker,
      timeoutMs: 1000,
    });
  });

  afterEach(() => {
    client.terminate();
  });

  it("initializes worker and transitions to ready state", async () => {
    const meta = await client.init();
    expect(client.isReady).toBe(true);
    expect(client.isWorkerActive).toBe(true);
    expect(meta.sequence).toBe(1);
    expect(meta.counts.keywords).toBe(99);
  });

  it("detects clean input (Wikipedia) in worker with zero AI calls", async () => {
    await client.init();
    const result = await client.scan({
      inputType: "url",
      url: "https://en.wikipedia.org/wiki/Computer_security",
    });

    expect(result.decision.shouldContinue).toBe(false);
    expect(result.decision.verdict).toBe("safe");
    expect(result.decision.confidence).toBe(98);
    expect(result.executionTimeMs).toBeGreaterThan(0);
  });

  it("detects correlated known threats deterministically in worker", async () => {
    await client.init();
    const result = await client.scan({
      inputType: "text",
      text: "URGENT: Your SBI bank account is blocked. Enter OTP immediately: http://192.168.1.1/login",
    });

    expect(result.decision.shouldContinue).toBe(false);
    expect(result.decision.verdict).toBe("phishing");
    expect(result.decision.confidence).toBeGreaterThanOrEqual(95);
  });

  it("escalates ambiguous or unseen inputs for online evaluation", async () => {
    await client.init();
    const result = await client.scan({
      inputType: "url",
      url: "https://unseen-company-site-9128.org/index.html",
    });

    expect(result.decision.shouldContinue).toBe(true);
    expect(result.decision.verdict).toBeUndefined();
  });

  it("executes multiple consecutive scans through the same worker instance", async () => {
    await client.init();

    const scans = [
      client.scan({ inputType: "url", url: "https://en.wikipedia.org/wiki/Computer_security" }),
      client.scan({ inputType: "text", text: "URGENT: Your SBI account is blocked. Verify OTP: http://192.168.1.1/login" }),
      client.scan({ inputType: "url", url: "https://google.com/search" }),
    ];

    const results = await Promise.all(scans);
    expect(results).toHaveLength(3);
    expect(results[0].decision.verdict).toBe("safe");
    expect(results[1].decision.verdict).toBe("phishing");
    // Only 1 worker instance was spawned for all 3 scans
    expect(mockWorker.messageLog.length).toBe(4); // 1 INIT + 3 SCAN
  });

  it("handles malformed messages safely without crashing", async () => {
    await client.init();

    // Directly post a malformed message missing required fields
    const replyPromise = new Promise((resolve) => {
      mockWorker.onmessage = (ev) => resolve(ev.data);
    });

    mockWorker.postMessage({ foo: "bar" });
    const reply: any = await replyPromise;

    expect(reply.type).toBe("ERROR");
    expect(reply.error).toContain("Malformed request message");
  });

  it("supports clean and graceful worker termination", () => {
    expect(mockWorker.terminated).toBe(false);
    client.terminate();
    expect(client.isReady).toBe(false);
  });
});

describe("ScannerWorkerClient — Main-Thread Fallback & Resilience", () => {
  it("provides 100% verdict parity when running via main-thread fallback", async () => {
    // Force main-thread fallback mode
    const fallbackClient = new ScannerWorkerClient({ forceMainThreadFallback: true });
    expect(fallbackClient.isWorkerActive).toBe(false);
    expect(fallbackClient.fallbackReason).toBe("Forced main-thread fallback");

    await fallbackClient.init();

    // 1. Clean Wikipedia
    const resSafe = await fallbackClient.scan({
      inputType: "url",
      url: "https://en.wikipedia.org/wiki/Computer_security",
    });
    expect(resSafe.decision.shouldContinue).toBe(false);
    expect(resSafe.decision.verdict).toBe("safe");
    expect(resSafe.decision.confidence).toBe(98);

    // 2. Correlated threat
    const resThreat = await fallbackClient.scan({
      inputType: "text",
      text: "URGENT: Your SBI account is blocked. Enter OTP immediately: http://192.168.1.1/login",
    });
    expect(resThreat.decision.shouldContinue).toBe(false);
    expect(resThreat.decision.verdict).toBe("phishing");
    expect(resThreat.decision.confidence).toBeGreaterThanOrEqual(95);

    // 3. Status check
    const status = await fallbackClient.getStatus();
    expect(status.isWorker).toBe(false);
    expect(status.counts.keywords).toBe(99);
  });

  it("automatically falls back to main-thread when worker initialization fails", async () => {
    // Failing worker
    const brokenWorker = new MockWorker((msg, postReply) => {
      postReply({ type: "ERROR", id: msg.id, error: "Simulated worker init crash" });
    });

    const client = new ScannerWorkerClient({
      workerFactory: () => brokenWorker,
    });

    // Init will fail in worker, but automatically recover via main-thread fallback
    const meta = await client.init();
    expect(client.isWorkerActive).toBe(false);
    expect(client.fallbackReason).toContain("Simulated worker init crash");
    expect(meta.counts.keywords).toBe(99);

    // Subsequent scans transparently succeed via fallback
    const res = await client.scan({
      inputType: "url",
      url: "https://en.wikipedia.org/wiki/Computer_security",
    });
    expect(res.decision.verdict).toBe("safe");
  });
});
