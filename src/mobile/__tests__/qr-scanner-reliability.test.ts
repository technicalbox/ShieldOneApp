/**
 * @vitest-environment happy-dom
 */
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { decodeFromCanvas, decodeFromVideo, decodeDataUrl } from "@/mobile/lib/qr";
import { runRealMobileScan } from "@/mobile/lib/scan-bridge";
import * as streamClient from "@/lib/scan/stream-client";

describe("QR Scanner Engine Reliability", () => {
  let originalBarcodeDetector: any;

  beforeEach(() => {
    originalBarcodeDetector = (globalThis as any).BarcodeDetector;
  });

  afterEach(() => {
    (globalThis as any).BarcodeDetector = originalBarcodeDetector;
    vi.restoreAllMocks();
  });

  it("decodeFromCanvas returns null on blank canvas without throwing", () => {
    const canvas = document.createElement("canvas");
    canvas.width = 200;
    canvas.height = 200;
    const result = decodeFromCanvas(canvas);
    expect(result).toBeNull();
  });

  it("decodeFromVideo returns null when video has not loaded metadata", async () => {
    const video = document.createElement("video");
    const result = await decodeFromVideo(video);
    expect(result).toBeNull();
  });

  it("uses native BarcodeDetector when available in runtime", async () => {
    const mockDetect = vi.fn().mockResolvedValue([
      { rawValue: "https://shieldone.app/verify", format: "qr_code" },
    ]);
    class MockDetector {
      detect = mockDetect;
    }
    (window as any).BarcodeDetector = MockDetector;

    const result = await decodeFromVideo({
      readyState: 4,
      videoWidth: 640,
      videoHeight: 480,
    } as any);

    expect(result).toBe("https://shieldone.app/verify");
    expect(mockDetect).toHaveBeenCalled();
  });

  it("falls back cleanly to software pipeline when BarcodeDetector throws", async () => {
    class FailingDetector {
      detect = vi.fn().mockRejectedValue(new Error("Hardware decode error"));
    }
    (window as any).BarcodeDetector = FailingDetector;

    const result = await decodeFromVideo({
      readyState: 4,
      videoWidth: 640,
      videoHeight: 480,
    } as any);

    // Should return null without propagating the error
    expect(result).toBeNull();
  });

  it("decodeDataUrl returns null gracefully on invalid image format", async () => {
    const result = await decodeDataUrl("data:image/jpeg;base64,invalid_corrupt_data");
    expect(result).toBeNull();
  });
});

describe("Scan Bridge — Request Normalization & Reliability", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("normalizes link scan inputType to url and populates request.url", async () => {
    let capturedRequest: any = null;
    vi.spyOn(streamClient, "streamScan").mockImplementation(async (req, onEvent) => {
      capturedRequest = req;
      onEvent({
        type: "report",
        report: {
          id: "rep-1",
          inputType: req.inputType as any,
          url: req.url,
          verdict: "safe",
          verdictLabel: "Verified Official Domain",
          confidence: 98,
          summary: "Verified legitimate.",
          evidence: [],
          recommendation: ["Safe to browse."],
          stages: [],
          createdAt: new Date().toISOString(),
        },
      });
    });

    const scan = await runRealMobileScan({
      type: "link",
      input: "https://www.google.com",
    });

    expect(capturedRequest).toBeDefined();
    expect(capturedRequest.inputType).toBe("url");
    expect(capturedRequest.url).toBe("https://www.google.com");
    expect(scan.result.cloudStatus).toBe("verified_safe");
  });

  it("normalizes QR scan containing URL to url inputType and populates request.url", async () => {
    let capturedRequest: any = null;
    vi.spyOn(streamClient, "streamScan").mockImplementation(async (req, onEvent) => {
      capturedRequest = req;
      onEvent({
        type: "report",
        report: {
          id: "rep-2",
          inputType: req.inputType as any,
          url: req.url,
          verdict: "fraud",
          verdictLabel: "Phishing Destination Detected",
          confidence: 95,
          summary: "Confirmed malicious URL in threat intelligence feed.",
          evidence: [
            {
              quote: "phish-bank.xyz",
              tactic: "phishing",
              explanation: "Matches URLhaus indicator",
              severity: "critical",
              kind: "confirmed",
            },
          ],
          recommendation: ["Do not open."],
          stages: [],
          createdAt: new Date().toISOString(),
        },
      });
    });

    const scan = await runRealMobileScan({
      type: "qr",
      input: "https://phish-bank.xyz/login",
    });

    expect(capturedRequest).toBeDefined();
    expect(capturedRequest.inputType).toBe("url");
    expect(capturedRequest.url).toBe("https://phish-bank.xyz/login");
    expect(scan.result.cloudStatus).toBe("threat_detected");
    expect(scan.result.score).toBeGreaterThanOrEqual(80);
  });

  it("handles cloud scanner unavailability without falsely marking content safe", async () => {
    vi.spyOn(streamClient, "streamScan").mockImplementation(async () => {
      throw new Error("Network connection failed (HTTP 503 Service Unavailable)");
    });

    const scan = await runRealMobileScan({
      type: "link",
      input: "https://unverified-new-site.biz/promo",
    });

    expect(scan.result.cloudStatus).toBe("cloud_unavailable");
    expect(scan.result.cloudFailureReason).toContain("503");
    expect(scan.result.canRetryCloud).toBe(true);
    // Never converts an API failure into safe!
    expect(scan.result.risk).not.toBe("safe");
  });
});
