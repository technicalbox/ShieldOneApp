import { streamScan } from "@/lib/scan/stream-client";
import type { ScanReport, ScanRequest } from "@/lib/scan/types";
import { addScan, type Scan, type ScanType } from "@/mobile/lib/store";
import {
  analyzeLink,
  analyzeMessage,
  analyzeQr,
  scoreToRiskBand,
  type Analysis,
  type Indicator,
  type Risk,
} from "@/mobile/lib/analyzer";

/**
 * Bridges the real ShieldOne 6-layer threat detection engine
 * (Device-local cache -> Local threat intelligence -> Deterministic engine ->
 *  Community reputation -> External intelligence -> Gemini AI fallback)
 * to the mobile UI.
 */
export async function runRealMobileScan(opts: {
  type: ScanType;
  input: string;
  imageDataUrl?: string;
  allowCloudAiAnalysis?: boolean;
}): Promise<Scan> {
  const trimmed = opts.input.trim();
  const isQrUrl = opts.type === "qr" && /^(https?:\/\/|www\.)/i.test(trimmed);
  const cleanUrl = opts.type === "link"
    ? (trimmed.startsWith("www.") ? `https://${trimmed}` : trimmed)
    : isQrUrl
      ? (trimmed.startsWith("www.") ? `https://${trimmed}` : trimmed)
      : undefined;

  const request: ScanRequest = {
    inputType: opts.type === "link" || isQrUrl ? "url" : opts.type === "screenshot" ? "image" : opts.type === "qr" ? "qr" : "text",
    text: opts.type === "message" || opts.type === "screenshot" ? opts.input : cleanUrl || opts.input,
    url: cleanUrl,
    imageDataUrl: opts.imageDataUrl,
    allowCloudAiAnalysis: opts.allowCloudAiAnalysis,
  };

  let finalReport: ScanReport | null = null;
  let streamErrorMsg: string | null = null;

  try {
    await streamScan(request, (event) => {
      if (event.type === "report") {
        finalReport = event.report;
      }
    });
  } catch (err: any) {
    streamErrorMsg = err?.message || String(err);
    console.warn("[ScanBridge] Stream error or interrupted, evaluating on-device fallback:", err);
  }

  // If no cloud report was produced (offline or stream error), run on-device engine
  if (!finalReport) {
    let localAnalysis: Analysis;
    if (opts.type === "link") {
      localAnalysis = analyzeLink(opts.input);
    } else if (opts.type === "qr") {
      localAnalysis = analyzeQr(opts.input);
    } else {
      localAnalysis = analyzeMessage(opts.input);
    }

    if (localAnalysis.risk === "critical" || localAnalysis.risk === "high") {
      localAnalysis.cloudStatus = "threat_detected";
    } else if (localAnalysis.cloudStatus === "verified_safe") {
      // Confirmed official authentic domain in local registry
      localAnalysis.cloudStatus = "verified_safe";
    } else {
      localAnalysis.cloudStatus = "cloud_unavailable";
      localAnalysis.cloudFailureReason = streamErrorMsg
        ? `Cloud connection failed: ${streamErrorMsg}`
        : "Cloud threat intelligence service was temporarily unreachable.";
      localAnalysis.canRetryCloud = true;
      // NEVER claim unverified content is safe when cloud verification fails!
      if (localAnalysis.risk === "safe") {
        localAnalysis.risk = "unknown";
        localAnalysis.score = null;
        localAnalysis.verdict = "Unverified (Cloud Scanner Unavailable)";
      }
    }

    return addScan(opts.type, opts.input, localAnalysis);
  }

  const rep = finalReport as ScanReport;

  // Calibrate Threat Score (0–100) based on verified verdict and evidence
  let score: number | null = null;
  const rawConfidence = rep.confidence ?? 80;

  if (rep.verdict === "fraud") {
    score = rawConfidence >= 80 ? Math.min(100, Math.max(80, Math.round(rawConfidence))) : Math.max(60, Math.min(79, Math.round(rawConfidence)));
  } else if (rep.verdict === "suspicious") {
    const isCreditNotice =
      rep.verdictLabel?.toLowerCase().includes("credit") ||
      rep.summary?.toLowerCase().includes("credit alert") ||
      rep.summary?.toLowerCase().includes("bank deposit");
    score = isCreditNotice ? 35 : Math.max(40, Math.min(59, Math.round(rawConfidence || 50)));
  } else if (rep.verdict === "safe") {
    score = Math.max(0, Math.min(19, Math.round(100 - rawConfidence)));
  } else {
    score = null;
  }

  const risk: Risk = scoreToRiskBand(score);

  const indicators: Indicator[] = (rep.evidence || []).map((e) => ({
    label: e.tactic || e.explanation || "Detected Signal",
    detail: e.explanation || e.quote || "Observed pattern in scan input",
    quote: e.quote,
    weight: e.severity === "critical" ? 35 : e.severity === "high" ? 25 : e.severity === "medium" ? 15 : 10,
    severity: e.severity,
  }));

  const stagesRan = rep.stages?.map((s) => s.label).filter(Boolean).join(" → ") || "Device-local threat intelligence";

  const isCloudUnavailable =
    rep.model?.toLowerCase().includes("fallback") ||
    rep.verdictLabel?.toLowerCase().includes("cloud scanner unavailable") ||
    rep.summary?.toLowerCase().includes("temporarily unreachable") ||
    rep.stages?.some((s) => s.id === "enrichment" && s.status === "failed");

  const isOffline =
    rep.model?.toLowerCase().includes("offline") ||
    rep.verdictLabel?.toLowerCase().includes("offline mode");

  let cloudStatus: "verified_safe" | "threat_detected" | "unverified" | "cloud_unavailable" | "scanning";
  let cloudFailureReason: string | undefined;
  let canRetryCloud = false;

  if (isCloudUnavailable) {
    cloudStatus = "cloud_unavailable";
    cloudFailureReason =
      rep.limitations?.find((l) => l.includes("Online verification service could not be contacted") || l.includes("unreachable")) ||
      "Cloud threat intelligence service was temporarily unreachable.";
    canRetryCloud = true;
  } else if (isOffline) {
    cloudStatus = "cloud_unavailable";
    cloudFailureReason = "Device is offline. Connect to the internet for full cloud intelligence.";
    canRetryCloud = true;
  } else if (rep.verdict === "safe") {
    cloudStatus = "verified_safe";
  } else if (rep.verdict === "fraud" || rep.verdict === "suspicious") {
    cloudStatus = "threat_detected";
  } else {
    cloudStatus = "unverified";
  }

  const analysis: Analysis = {
    risk,
    score,
    confidence: Math.round(rawConfidence),
    category: rep.verdictLabel || (risk === "critical" ? "Critical Cyber Threat" : risk === "high" ? "High Risk Scam" : risk === "caution" ? "Cautionary Notice" : "General Pattern"),
    verdict: rep.verdictLabel || (risk === "critical" || risk === "high" ? "High Risk Threat Detected" : risk === "safe" ? "Verified Safe / No Threats" : "Suspicious Pattern"),
    indicators,
    explanation: rep.summary || "Analyzed against ShieldOne multi-layer threat intelligence.",
    action: rep.recommendation?.[0] || (risk === "critical" || risk === "high" ? "Do not open, reply, or share OTPs or credentials." : "Exercise caution before proceeding."),
    limitations: rep.limitations || ["Evaluated via ShieldOne threat intelligence pipeline."],
    sourcesConsulted: rep.stages?.map((s) => s.label).filter(Boolean) || ["ShieldOne Engine"],
    analysisMethod: rep.model || "Multi-Layer Correlation Engine",
    cloudStatus,
    cloudFailureReason,
    canRetryCloud,
    details: [
      ...(cleanUrl ? [{ label: "Decoded Destination", value: cleanUrl }] : []),
      { label: "Scan Type", value: opts.type.toUpperCase() },
      { label: "Intelligence Pipeline", value: stagesRan },
      ...(rep.model ? [{ label: "Engine / Model", value: rep.model }] : []),
      ...(rep.url ? [{ label: "Target Domain / URL", value: rep.url }] : []),
    ],
  };

  return addScan(opts.type, opts.input, analysis);
}
