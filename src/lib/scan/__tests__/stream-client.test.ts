import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { streamScan } from "../stream-client";
import type { ScanReport, ScanRequest, ScanStreamEvent } from "../types";
import { ScannerWorkerClient } from "@/lib/workers";

// Mock Firebase client
vi.mock("@/lib/firebase/client", () => ({
  auth: {
    currentUser: {
      uid: "test-user-123",
      getIdToken: vi.fn().mockResolvedValue("mock-jwt-token"),
    },
  },
  db: {},
}));

// Mock Firestore lite/full
vi.mock("firebase/firestore", () => ({
  collection: vi.fn(),
  doc: vi.fn().mockReturnValue({ id: "mock-doc-id" }),
  runTransaction: vi.fn().mockResolvedValue(undefined),
}));

// Helper to create SSE stream response
function createSseResponse(events: ScanStreamEvent[], status = 200, statusText = "OK"): Response {
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    start(controller) {
      for (const ev of events) {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(ev)}\n\n`));
      }
      controller.close();
    },
  });
  return new Response(stream, {
    status,
    statusText,
    headers: { "content-type": "text/event-stream" },
  });
}

describe("Production Scanner Client — streamScan", () => {
  let originalFetch: typeof globalThis.fetch;
  let mockFetch: any;

  beforeEach(() => {
    originalFetch = globalThis.fetch;
    mockFetch = vi.fn();
    globalThis.fetch = mockFetch;
    if (typeof window !== "undefined" && window.localStorage) {
      localStorage.clear();
    }
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  // 1. Known phishing input while offline
  it("detects known phishing input locally while offline with 0 network calls", async () => {
    const events: ScanStreamEvent[] = [];
    const request: ScanRequest = {
      inputType: "text",
      text: "URGENT: Your SBI net banking is suspended due to KYC expired. Visit http://192.168.1.100/sbi and submit your OTP now to avoid permanent block.",
      forceFresh: true,
    };

    await streamScan(
      request,
      (ev) => events.push(ev),
      { isOffline: true }
    );

    expect(mockFetch).not.toHaveBeenCalled();

    const reportEvent = events.find((e) => e.type === "report") as { type: "report"; report: ScanReport };
    expect(reportEvent).toBeDefined();
    expect(reportEvent.report.verdict).toBe("fraud");
    expect(reportEvent.report.confidence).toBeGreaterThanOrEqual(85);
    expect(reportEvent.report.model).toContain("Deterministic Engine");

    const stageEvents = events.filter((e) => e.type === "stage");
    expect(stageEvents.some((s) => s.stage.id === "indicators")).toBe(true);
    expect(stageEvents.some((s) => s.stage.id === "reasoning" && s.stage.headline.includes("High-Risk Threat"))).toBe(true);
  });

  // 2. Known clean trusted URL while offline
  it("confirms known clean trusted URL locally while offline with 0 network calls", async () => {
    const events: ScanStreamEvent[] = [];
    const request: ScanRequest = {
      inputType: "url",
      url: "https://en.wikipedia.org/wiki/Computer_security",
      forceFresh: true,
    };

    await streamScan(
      request,
      (ev) => events.push(ev),
      { isOffline: true }
    );

    expect(mockFetch).not.toHaveBeenCalled();

    const reportEvent = events.find((e) => e.type === "report") as { type: "report"; report: ScanReport };
    expect(reportEvent).toBeDefined();
    expect(reportEvent.report.verdict).toBe("safe");
    expect(reportEvent.report.confidence).toBe(98);
    expect(reportEvent.report.verdictLabel).toBe("Verified Legitimate Domain");
  });

  // 3. Unknown URL while offline (MUST NEVER BE SAFE)
  it("never marks unknown URL safe while offline; returns unverified unknown state", async () => {
    const events: ScanStreamEvent[] = [];
    const request: ScanRequest = {
      inputType: "url",
      url: "https://completely-unknown-domain-test-12345.com/blog",
      forceFresh: true,
    };

    await streamScan(
      request,
      (ev) => events.push(ev),
      { isOffline: true }
    );

    expect(mockFetch).not.toHaveBeenCalled();

    const reportEvent = events.find((e) => e.type === "report") as { type: "report"; report: ScanReport };
    expect(reportEvent).toBeDefined();
    expect(reportEvent.report.verdict).toBe("unknown");
    expect(reportEvent.report.verdictLabel).toContain("Unverified");
    expect(reportEvent.report.confidence).toBeLessThanOrEqual(35);
    expect(reportEvent.report.limitations.some((lim) => lim.toLowerCase().includes("offline"))).toBe(true);
  });

  // 4. Ambiguous message while offline
  it("returns unverified unknown state for ambiguous message while offline", async () => {
    const events: ScanStreamEvent[] = [];
    const request: ScanRequest = {
      inputType: "text",
      text: "Hey, can you please review the attached slide deck when you get into the office tomorrow?",
      forceFresh: true,
    };

    await streamScan(
      request,
      (ev) => events.push(ev),
      { isOffline: true }
    );

    expect(mockFetch).not.toHaveBeenCalled();

    const reportEvent = events.find((e) => e.type === "report") as { type: "report"; report: ScanReport };
    expect(reportEvent).toBeDefined();
    expect(reportEvent.report.verdict).toBe("unknown");
    expect(reportEvent.report.confidence).toBe(30);
    expect(reportEvent.report.limitations.some((l) => l.includes("Gemini AI reasoning was unavailable"))).toBe(true);
  });

  // 5. Known phishing input while online without Gemini
  it("resolves known phishing input deterministically without calling server or Gemini when online", async () => {
    const events: ScanStreamEvent[] = [];
    const request: ScanRequest = {
      inputType: "text",
      text: "HDFC Alert: Your account is blocked. Visit http://10.0.0.1/sbi and enter your password and OTP right now.",
      forceFresh: true,
    };

    await streamScan(
      request,
      (ev) => events.push(ev),
      { isOffline: false }
    );

    // Should resolve locally via deterministic engine without server fetch
    expect(mockFetch).not.toHaveBeenCalled();

    const reportEvent = events.find((e) => e.type === "report") as { type: "report"; report: ScanReport };
    expect(reportEvent.report.verdict).toBe("fraud");
  });

  // 6. Unresolved input online escalating to the server
  it("escalates unresolved input to server pipeline when online", async () => {
    const mockReport: ScanReport = {
      id: "server-scan-999",
      inputType: "text",
      inputText: "Unresolved context that requires deep Gemini reasoning",
      url: null,
      verdict: "suspicious",
      verdictLabel: "Suspicious Context",
      confidence: 72,
      summary: "Server-side analysis confirmed suspicious social engineering tactics.",
      evidence: [],
      reasoning: [{ step: "Gemini AI", detail: "Deep semantic analysis" }],
      recommendation: ["Exercise caution"],
      limitations: ["Based on language patterns"],
      stages: [],
      model: "gemini-2.5-flash",
      createdAt: new Date().toISOString(),
    };

    mockFetch.mockResolvedValueOnce(
      createSseResponse([
        {
          type: "stage",
          stage: {
            id: "community",
            label: "Community match",
            status: "done",
            headline: "Checked community database",
            durationMs: 12,
            facts: [],
          },
        },
        { type: "report", report: mockReport },
      ])
    );

    const events: ScanStreamEvent[] = [];
    const request: ScanRequest = {
      inputType: "text",
      text: "Unresolved context that requires deep Gemini reasoning",
      forceFresh: true,
    };

    await streamScan(
      request,
      (ev) => events.push(ev),
      { isOffline: false }
    );

    expect(mockFetch).toHaveBeenCalledTimes(1);
    const [fetchUrl, fetchInit] = mockFetch.mock.calls[0];
    expect(fetchUrl).toContain("/api/scan/stream");
    expect(fetchInit.headers.authorization).toBe("Bearer mock-jwt-token");

    const reportEvent = events.find((e) => e.type === "report") as { type: "report"; report: ScanReport };
    expect(reportEvent.report.id).toBe("server-scan-999");
    expect(reportEvent.report.model).toBe("gemini-2.5-flash");
  });

  // 7. Worker initialization failure fallback
  it("automatically falls back to main-thread when worker initialization throws", async () => {
    const failingWorkerClient = new ScannerWorkerClient({
      workerFactory: () => {
        throw new Error("Simulated worker construction crash");
      },
    });

    const events: ScanStreamEvent[] = [];
    const request: ScanRequest = {
      inputType: "url",
      url: "https://en.wikipedia.org/wiki/Portal:Current_events",
      forceFresh: true,
    };

    await streamScan(
      request,
      (ev) => events.push(ev),
      { workerClient: failingWorkerClient, isOffline: true }
    );

    const reportEvent = events.find((e) => e.type === "report") as { type: "report"; report: ScanReport };
    expect(reportEvent.report.verdict).toBe("safe");
    expect(reportEvent.report.confidence).toBe(98);
  });

  // 8. Worker timeout and fallback
  it("recovers from worker timeout by falling back to main-thread execution", async () => {
    // Create a client with 10ms timeout and a worker that never replies
    const hangingWorker = {
      postMessage: vi.fn(),
      terminate: vi.fn(),
      onmessage: null as any,
      onerror: null as any,
    } as unknown as Worker;

    const timeoutWorkerClient = new ScannerWorkerClient({
      timeoutMs: 10,
      workerFactory: () => hangingWorker,
    });

    const events: ScanStreamEvent[] = [];
    const request: ScanRequest = {
      inputType: "text",
      text: "KYC alert: Your SBI bank account is blocked. Visit http://192.168.1.1/sbi and provide your OTP immediately.",
      forceFresh: true,
    };

    await streamScan(
      request,
      (ev) => events.push(ev),
      { workerClient: timeoutWorkerClient, isOffline: true }
    );

    const reportEvent = events.find((e) => e.type === "report") as { type: "report"; report: ScanReport };
    expect(reportEvent.report.verdict).toBe("fraud");
  });

  // 9. Existing SSE progress compatibility
  it("emits stage traces matching the UI PipelineView contract", async () => {
    const events: ScanStreamEvent[] = [];
    const request: ScanRequest = {
      inputType: "url",
      url: "https://en.wikipedia.org/wiki/Main_Page",
      forceFresh: true,
    };

    await streamScan(request, (ev) => events.push(ev), { isOffline: true });

    const stages = events.filter((e) => e.type === "stage").map((e: any) => e.stage);
    expect(stages.length).toBeGreaterThanOrEqual(3);

    for (const stage of stages) {
      expect(stage).toHaveProperty("id");
      expect(stage).toHaveProperty("label");
      expect(stage).toHaveProperty("status");
      expect(stage).toHaveProperty("headline");
      expect(typeof stage.durationMs).toBe("number");
      expect(Array.isArray(stage.facts)).toBe(true);
    }
  });

  // 10. Cancellation and error handling
  it("aborts scan cleanly when AbortSignal is cancelled", async () => {
    const controller = new AbortController();
    controller.abort();

    await expect(
      streamScan(
        { inputType: "text", text: "Some input" },
        () => {},
        controller.signal
      )
    ).rejects.toThrow("Scan was cancelled.");
  });

  it("handles HTTP 401 unauthorized gracefully", async () => {
    mockFetch.mockResolvedValueOnce(
      new Response(JSON.stringify({ error: "Unauthorized", message: "Token expired" }), {
        status: 401,
        headers: { "content-type": "application/json" },
      })
    );

    await expect(
      streamScan(
        { inputType: "text", text: "Ambiguous text requiring server escalation", forceFresh: true },
        () => {},
        { isOffline: false }
      )
    ).rejects.toThrow("Token expired");
  });

  // 11. Regression verdict parity
  it("preserves exact deterministic verdict parity with portable detector", async () => {
    const events1: ScanStreamEvent[] = [];
    const events2: ScanStreamEvent[] = [];

    const phishingText = "Your SBI account is deactivated. Verify your identity at http://192.168.1.1/kyc with your OTP now.";

    await streamScan(
      { inputType: "text", text: phishingText, forceFresh: true },
      (ev) => events1.push(ev),
      { isOffline: true }
    );

    await streamScan(
      { inputType: "text", text: phishingText, forceFresh: true },
      (ev) => events2.push(ev),
      { isOffline: false }
    );

    const report1 = (events1.find((e) => e.type === "report") as any).report;
    const report2 = (events2.find((e) => e.type === "report") as any).report;

    expect(report1.verdict).toBe(report2.verdict);
    expect(report1.verdict).toBe("fraud");
    expect(report1.confidence).toBe(report2.confidence);
  });

  // 12. No raw private message content in unintended network requests or logs
  it("sanitizes sensitive PII (emails, phones, OTPs) before transmitting to server", async () => {
    mockFetch.mockResolvedValueOnce(
      createSseResponse([
        {
          type: "report",
          report: {
            id: "scan-pii-test",
            inputType: "text",
            inputText: "Sanitized",
            url: null,
            verdict: "unknown",
            verdictLabel: "Unverified",
            confidence: 30,
            summary: "Done",
            evidence: [],
            reasoning: [],
            recommendation: [],
            limitations: [],
            stages: [],
            model: "test",
            createdAt: new Date().toISOString(),
          },
        },
      ])
    );

    const sensitiveMessage = "Please review this note: my phone is 9876543210 and email is private.victim@corp.com with OTP 829104. More details at https://unknown-corp-doc-review-123.com/memo";

    await streamScan(
      { inputType: "text", text: sensitiveMessage, forceFresh: true },
      () => {},
      { isOffline: false }
    );

    expect(mockFetch).toHaveBeenCalledTimes(1);
    const sentBodyStr = mockFetch.mock.calls[0][1].body;
    const sentBody = JSON.parse(sentBodyStr);

    // Raw PII must NOT appear in network payload
    expect(sentBody.text).not.toContain("9876543210");
    expect(sentBody.text).not.toContain("private.victim@corp.com");
    expect(sentBody.text).not.toContain("829104");

    // Redacted tokens MUST be present
    expect(sentBody.text).toContain("[REDACTED_PHONE]");
    expect(sentBody.text).toContain("[REDACTED_EMAIL]");
    expect(sentBody.text).toContain("[REDACTED_OTP]");
  });
});
