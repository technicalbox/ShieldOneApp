import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { streamScan } from "../stream-client";
import type { ScanReport, ScanRequest, ScanStreamEvent } from "../types";
import { ScannerWorkerClient } from "@/lib/workers";
import { sanitizeUrlForLookup, sanitizePii } from "@/lib/detector";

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
const mockRunTransaction = vi.fn().mockImplementation(async (_db, cb) => {
  const transaction = {
    get: vi.fn().mockResolvedValue({ exists: () => false, data: () => ({}) }),
    set: vi.fn(),
    update: vi.fn(),
  };
  await cb(transaction);
  return transaction;
});

vi.mock("firebase/firestore", () => ({
  collection: vi.fn().mockReturnValue({ id: "mock-coll" }),
  doc: vi.fn().mockReturnValue({ id: "mock-doc-id" }),
  runTransaction: (...args: any[]) => mockRunTransaction(...args),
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

describe("Production Scanner Client — streamScan & Privacy Safeguards", () => {
  let originalFetch: typeof globalThis.fetch;
  let mockFetch: any;

  beforeEach(() => {
    originalFetch = globalThis.fetch;
    mockFetch = vi.fn();
    globalThis.fetch = mockFetch;
    if (typeof window !== "undefined" && window.localStorage) {
      localStorage.clear();
    }
    mockRunTransaction.mockClear();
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

  // 4. PRIVACY GUARD: Private SMS content NEVER automatically uploaded
  it("never automatically uploads private SMS content to server; retains it on-device", async () => {
    const events: ScanStreamEvent[] = [];
    const smsText = "Your Amazon delivery for package #89412 is delayed. Tap here for update.";
    const request: ScanRequest = {
      inputType: "text",
      text: smsText,
      forceFresh: true,
    };

    // Even when online, private SMS body must NOT be sent to server
    await streamScan(
      request,
      (ev) => events.push(ev),
      { isOffline: false }
    );

    expect(mockFetch).not.toHaveBeenCalled();

    const reportEvent = events.find((e) => e.type === "report") as { type: "report"; report: ScanReport };
    expect(reportEvent).toBeDefined();
    expect(reportEvent.report.summary).toContain("kept on-device and was not uploaded");
    expect(reportEvent.report.limitations.some((l) => l.includes("Zero-exfiltration privacy guarantee"))).toBe(true);
  });

  // 5. PRIVACY GUARD: WhatsApp notification text NEVER automatically uploaded
  it("never automatically transmits WhatsApp notification text to server", async () => {
    const events: ScanStreamEvent[] = [];
    const whatsappText = "WhatsApp: Alice: Can you send me the photos from yesterday's trip?";
    const request: ScanRequest = {
      inputType: "text",
      text: whatsappText,
      forceFresh: true,
    };

    await streamScan(
      request,
      (ev) => events.push(ev),
      { isOffline: false }
    );

    expect(mockFetch).not.toHaveBeenCalled();

    const reportEvent = events.find((e) => e.type === "report") as { type: "report"; report: ScanReport };
    expect(reportEvent).toBeDefined();
    expect(reportEvent.report.verdictLabel).toContain("Unverified");
  });

  // 6. PRIVACY GUARD: PII-free but sensitive message bodies are ALSO blocked from automatic upload
  it("blocks sensitive message bodies from automatic upload even when free of PII", async () => {
    const events: ScanStreamEvent[] = [];
    const confidentialStrategy = "The board agreed to acquire competitor at $45 per share. Keep this strictly confidential until Monday morning.";
    const request: ScanRequest = {
      inputType: "text",
      text: confidentialStrategy,
      forceFresh: true,
    };

    await streamScan(
      request,
      (ev) => events.push(ev),
      { isOffline: false }
    );

    // ZERO network requests made
    expect(mockFetch).not.toHaveBeenCalled();

    const reportEvent = events.find((e) => e.type === "report") as { type: "report"; report: ScanReport };
    expect(reportEvent.report.summary).toContain("kept on-device");
  });

  // 7. URL scans retain permitted online escalation with sanitized query parameters
  it("escalates URL scans online while stripping sensitive tokens from query parameters", async () => {
    const mockReport: ScanReport = {
      id: "server-url-scan-123",
      inputType: "url",
      inputText: "https://unknown-domain-checking-online.org/page",
      url: "https://unknown-domain-checking-online.org/page",
      verdict: "suspicious",
      verdictLabel: "Suspicious Domain",
      confidence: 70,
      summary: "External reputation engines reported suspicious flags.",
      evidence: [],
      reasoning: [{ step: "External Intel", detail: "Domain flagged in feeds" }],
      recommendation: ["Do not visit"],
      limitations: [],
      stages: [],
      model: "external-intel",
      createdAt: new Date().toISOString(),
    };

    mockFetch.mockResolvedValueOnce(
      createSseResponse([
        {
          type: "stage",
          stage: {
            id: "enrichment",
            label: "External intelligence",
            status: "done",
            headline: "Queried external reputation sources",
            durationMs: 50,
            facts: [],
          },
        },
        { type: "report", report: mockReport },
      ])
    );

    const events: ScanStreamEvent[] = [];
    const request: ScanRequest = {
      inputType: "url",
      url: "https://unknown-domain-checking-online.org/page?token=secret9988&session_id=userSession77&ref=news",
      forceFresh: true,
    };

    await streamScan(
      request,
      (ev) => events.push(ev),
      { isOffline: false }
    );

    expect(mockFetch).toHaveBeenCalledTimes(1);
    const sentBodyStr = mockFetch.mock.calls[0][1].body;
    const sentBody = JSON.parse(sentBodyStr);

    // URL query tokens MUST be stripped before network transmission
    expect(sentBody.url).not.toContain("secret9988");
    expect(sentBody.url).not.toContain("userSession77");
    expect(sentBody.url).toContain("ref=news");
  });

  // 8. Explicit user consent allows cloud contextual analysis with PII sanitization
  it("permits cloud contextual analysis ONLY with explicit user opt-in and strict PII redaction", async () => {
    const mockReport: ScanReport = {
      id: "cloud-opt-in-scan-555",
      inputType: "text",
      inputText: "Sanitized text",
      url: null,
      verdict: "suspicious",
      verdictLabel: "Suspicious Context",
      confidence: 75,
      summary: "Gemini analyzed semantic context.",
      evidence: [],
      reasoning: [{ step: "Gemini AI", detail: "Context evaluated" }],
      recommendation: ["Be cautious"],
      limitations: [],
      stages: [],
      model: "gemini-2.5-flash",
      createdAt: new Date().toISOString(),
    };

    mockFetch.mockResolvedValueOnce(
      createSseResponse([{ type: "report", report: mockReport }])
    );

    const request: ScanRequest = {
      inputType: "text",
      text: "Please send the payment to phone +1-555-123-4567 or email payee@private.com. Verification OTP is 884422.",
      allowCloudAiAnalysis: true, // EXPLICIT USER OPT-IN
      forceFresh: true,
    };

    const events: ScanStreamEvent[] = [];
    await streamScan(
      request,
      (ev) => events.push(ev),
      { isOffline: false }
    );

    expect(mockFetch).toHaveBeenCalledTimes(1);
    const sentBody = JSON.parse(mockFetch.mock.calls[0][1].body);

    // PII must be redacted even with opt-in
    expect(sentBody.text).not.toContain("555-123-4567");
    expect(sentBody.text).not.toContain("payee@private.com");
    expect(sentBody.text).not.toContain("884422");
    expect(sentBody.text).toContain("[REDACTED_PHONE]");
    expect(sentBody.text).toContain("[REDACTED_EMAIL]");
    expect(sentBody.text).toContain("[REDACTED_OTP]");
  });

  // 9. Firestore writes NEVER contain raw message bodies in input_preview or threat_entities
  it("never writes private message bodies or private contact details to Firestore", async () => {
    let capturedScanData: any = null;
    let capturedEntities: any[] = [];

    mockRunTransaction.mockImplementationOnce(async (_db, cb) => {
      const transaction = {
        get: vi.fn().mockResolvedValue({ exists: () => false, data: () => ({}) }),
        set: vi.fn().mockImplementation((ref, data) => {
          if (data && data.input_preview) {
            capturedScanData = data;
          }
          if (data && data.entity_type) {
            capturedEntities.push(data);
          }
        }),
        update: vi.fn(),
      };
      await cb(transaction);
      return transaction;
    });

    const request: ScanRequest = {
      inputType: "text",
      text: "Hello, my phone is +1-555-987-6543 and email is alice@corp.com. Review https://sample-work-doc.com/brief",
      forceFresh: true,
    };

    await streamScan(
      request,
      () => {},
      { isOffline: false }
    );

    // Yield event loop for background firestore write
    await new Promise((r) => setTimeout(r, 20));

    expect(mockRunTransaction).toHaveBeenCalled();
    expect(capturedScanData).toBeDefined();

    // The message body, phone, and email MUST NOT be stored in Firestore
    expect(capturedScanData.input_preview).toBe("[Private message content — stored only on-device]");
    expect(capturedScanData.input_preview).not.toContain("alice@corp.com");
    expect(capturedScanData.input_preview).not.toContain("555-987-6543");

    // Private phones or emails MUST NEVER be catalogued as threat entities
    for (const ent of capturedEntities) {
      expect(ent.entity_type).not.toBe("phone");
      expect(ent.entity_type).not.toBe("email");
    }
  });

  // 10. Worker initialization failure fallback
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

  // 11. Worker timeout and fallback
  it("recovers from worker timeout by falling back to main-thread execution", async () => {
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

  // 12. Cancellation and error handling
  it("aborts scan cleanly when AbortSignal is cancelled", async () => {
    const controller = new AbortController();
    controller.abort();

    await expect(
      streamScan(
        { inputType: "url", url: "https://example.com" },
        () => {},
        controller.signal
      )
    ).rejects.toThrow("Scan was cancelled.");
  });

  // 13. URL Sanitization helper verification
  it("strips authentication tokens, passwords, and user identifiers from URLs", () => {
    const rawUrl = "https://legit-portal.com/login?token=jwt_xyz_123&auth=true&key=supersecret&session=sess99&code=9876&q=public_query";
    const sanitized = sanitizeUrlForLookup(rawUrl);

    expect(sanitized).not.toContain("token=jwt_xyz_123");
    expect(sanitized).not.toContain("auth=true");
    expect(sanitized).not.toContain("key=supersecret");
    expect(sanitized).not.toContain("session=sess99");
    expect(sanitized).not.toContain("code=9876");
    expect(sanitized).toContain("q=public_query");
  });

  // 14. Server HTTP 500 error triggers graceful local intelligence fallback
  it("falls back gracefully to device-local threat intelligence on server HTTP 500", async () => {
    mockFetch.mockResolvedValueOnce(
      new Response(JSON.stringify({ error: "Internal Scanner Error" }), {
        status: 500,
        statusText: "Internal Server Error",
        headers: { "content-type": "application/json" },
      })
    );

    const events: ScanStreamEvent[] = [];
    const request: ScanRequest = {
      inputType: "url",
      url: "https://unknown-test-domain-500.org/login",
      forceFresh: true,
    };

    // Must NOT throw unhandled error!
    await streamScan(
      request,
      (ev) => events.push(ev),
      { isOffline: false }
    );

    const reportEvent = events.find((e) => e.type === "report") as { type: "report"; report: ScanReport };
    expect(reportEvent).toBeDefined();
    expect(reportEvent.report.model).toBe("ShieldOne Local-First Fallback Engine");
    expect(reportEvent.report.limitations.some((l) => l.includes("Cloud scanning unavailable; evaluated using device-local threat intelligence"))).toBe(true);
  });

  // 15. Network fetch drop/failure triggers graceful local intelligence fallback
  it("falls back gracefully to local intelligence when network fetch fails completely", async () => {
    mockFetch.mockRejectedValueOnce(new Error("Failed to fetch / network dropped"));

    const events: ScanStreamEvent[] = [];
    const request: ScanRequest = {
      inputType: "url",
      url: "https://network-drop-domain.org/test",
      forceFresh: true,
    };

    // Must NOT throw unhandled error!
    await streamScan(
      request,
      (ev) => events.push(ev),
      { isOffline: false }
    );

    const reportEvent = events.find((e) => e.type === "report") as { type: "report"; report: ScanReport };
    expect(reportEvent).toBeDefined();
    expect(reportEvent.report.model).toBe("ShieldOne Local-First Fallback Engine");
    expect(reportEvent.report.limitations.some((l) => l.includes("evaluated using device-local threat intelligence"))).toBe(true);
  });

  // 16. Technical worker crash raises typed exception
  it("rejects when local scanner worker experiences fatal unrecoverable crash", async () => {
    const crashingWorkerClient = {
      scan: vi.fn().mockRejectedValue(new Error("Worker fatal memory exhaustion")),
    } as unknown as ScannerWorkerClient;

    const request: ScanRequest = {
      inputType: "url",
      url: "https://crashing-unrecoverable-test-domain.org",
      forceFresh: true,
    };

    await expect(
      streamScan(
        request,
        () => {},
        { workerClient: crashingWorkerClient }
      )
    ).rejects.toThrow("Worker fatal memory exhaustion");
  });
});
