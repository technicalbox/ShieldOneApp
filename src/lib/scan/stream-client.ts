import { auth, db } from "@/lib/firebase/client";
import { collection, doc, runTransaction } from "firebase/firestore";
import type { ScanReport, ScanRequest, ScanStreamEvent, StageTrace, Verdict } from "@/lib/scan/types";
import { resolveApiUrl } from "@/lib/platform/api-base";
import { isNativePlatform } from "@/lib/platform/platform";
import { CapacitorHttp } from "@capacitor/core";
import { scannerWorkerClient, ScannerWorkerClient, type WorkerScanResult } from "@/lib/workers";
import { sanitizePii, sanitizeUrlForLookup } from "@/lib/detector";

function normalizeEntity(type: string, value: string): string {
  if (type === "url" || type === "domain") {
    return value.toLowerCase().replace(/^https?:\/\//, "").replace(/\/$/, "");
  }
  return value.toLowerCase();
}

function extractClientEntities(text: string): { type: string; value: string }[] {
  const entities: { type: string; value: string }[] = [];
  const seen = new Set<string>();

  const urlRegex = /https?:\/\/[^\s/$.?#].[^\s]*/gi;
  const urls = text.match(urlRegex) || [];
  for (const u of urls) {
    const key = `url:${u.toLowerCase()}`;
    if (!seen.has(key)) {
      seen.add(key);
      entities.push({ type: "url", value: u });
    }
  }

  const emailRegex = /[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+/g;
  const emails = text.match(emailRegex) || [];
  for (const em of emails) {
    const key = `email:${em.toLowerCase()}`;
    if (!seen.has(key)) {
      seen.add(key);
      entities.push({ type: "email", value: em });
    }
  }

  const phoneRegex = /(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/g;
  const phones = text.match(phoneRegex) || [];
  for (const p of phones) {
    const key = `phone:${p.replace(/\s+/g, "")}`;
    if (!seen.has(key)) {
      seen.add(key);
      entities.push({ type: "phone", value: p });
    }
  }

  return entities;
}

type ClientScanCacheEntry = {
  report: ScanReport;
  cachedAt: number;
};

const CLIENT_CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes TTL for device-local cache
const memoryScanCache = new Map<string, ClientScanCacheEntry>();

function getClientCacheKey(request: ScanRequest): string {
  const parts = [request.inputType || "text", request.url || "", request.text || ""];
  return "shieldone_scan_cache_" + parts.join("::");
}

function getCachedScan(key: string): ScanReport | null {
  const mem = memoryScanCache.get(key);
  const now = Date.now();
  if (mem && now - mem.cachedAt < CLIENT_CACHE_TTL_MS) {
    return mem.report;
  }
  if (typeof window !== "undefined" && window.localStorage) {
    try {
      const item = localStorage.getItem(key);
      if (item) {
        const parsed = JSON.parse(item) as ClientScanCacheEntry;
        if (now - parsed.cachedAt < CLIENT_CACHE_TTL_MS) {
          memoryScanCache.set(key, parsed);
          return parsed.report;
        } else {
          localStorage.removeItem(key);
        }
      }
    } catch {}
  }
  return null;
}

function setCachedScan(key: string, report: ScanReport): void {
  const entry: ClientScanCacheEntry = { report, cachedAt: Date.now() };
  memoryScanCache.set(key, entry);
  if (typeof window !== "undefined" && window.localStorage) {
    try {
      localStorage.setItem(key, JSON.stringify(entry));
    } catch {}
  }
}

/**
 * Saves scan metadata to Firestore in the background.
 * PRIVACY GUARANTEE: Never writes raw message bodies or private contact details to the cloud.
 */
async function saveScanToFirestore(report: ScanReport, user: any): Promise<void> {
  if (!user || !user.uid || !report.id) return;
  try {
    const scanRef = doc(db, "users", user.uid, "scans", report.id);
    const entities = report.entities || [];

    await runTransaction(db, async (transaction) => {
      const entityDocs = [];
      for (const entity of entities) {
        // Zero-Exfiltration Privacy: NEVER store private phone numbers or emails in shared threat_entities!
        if (entity.type !== "url" && entity.type !== "domain") continue;

        const normalizedVal = normalizeEntity(entity.type, entity.value);
        const safeDocId = encodeURIComponent(normalizedVal).replace(/\//g, "_");
        const entityRef = doc(db, "threat_entities", safeDocId);
        const existingDoc = await transaction.get(entityRef);
        entityDocs.push({ entity, normalizedVal, entityRef, existingDoc });
      }

      // PRIVACY PROTECTION: Strip private message bodies from Firestore scan document
      const safeInputPreview = report.inputType === "url" && report.url
        ? sanitizeUrlForLookup(report.url)
        : "[Private message content — stored only on-device]";

      const scanData = {
        user_id: user.uid,
        input_type: report.inputType,
        verdict: report.verdict,
        confidence: report.confidence,
        input_preview: safeInputPreview,
        summary: report.summary,
        recommendation: report.recommendation,
        limitations: report.limitations,
        reasoning: report.reasoning,
        stages: report.stages,
        model: report.model,
        created_at: report.createdAt,
      };
      transaction.set(scanRef, scanData);

      // PRIVACY PROTECTION: Only record sanitized indicators in findings
      const findings = (report.evidence || []).map((item: any) => {
        return {
          scan_id: scanRef.id,
          finding_type: item.kind,
          label: item.tactic,
          severity: item.severity,
          evidence_span: item.quote ? sanitizePii(item.quote).slice(0, 80) : "",
          explanation: item.explanation,
          span_start: null,
          span_end: null,
        };
      });

      for (const finding of findings) {
        const findingRef = doc(collection(db, `users/${user.uid}/scans/${scanRef.id}/findings`));
        transaction.set(findingRef, finding);
      }

      if (entityDocs.length > 0) {
        const riskIncrement = report.verdict === "fraud" ? 20 : report.verdict === "suspicious" ? 5 : 0;
        for (const { entity, normalizedVal, entityRef, existingDoc } of entityDocs) {
          if (existingDoc.exists()) {
            const existing = existingDoc.data()!;
            transaction.update(entityRef, {
              scan_count: (existing["scan_count"] || 0) + 1,
              risk_score: Math.min(100, (existing["risk_score"] || 0) + riskIncrement),
              last_seen: new Date().toISOString(),
            });
          } else {
            transaction.set(entityRef, {
              entity_type: entity.type,
              entity_value: entity.value,
              normalized_value: normalizedVal,
              risk_score: riskIncrement,
              scan_count: 1,
              first_seen: new Date().toISOString(),
              last_seen: new Date().toISOString(),
            });
          }
        }
      }
    });
  } catch (err) {
    console.warn("Could not save scan metadata to Firestore:", err);
  }
}

function generateLocalDefinitiveReport(
  request: ScanRequest,
  workerResult: WorkerScanResult,
  traces: StageTrace[]
): ScanReport {
  const scanId = typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : `local_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;

  const combinedText = [workerResult.normalized.text, workerResult.normalized.url].filter(Boolean).join("\n\n");
  const decision = workerResult.decision;

  let verdict: Verdict = "unknown";
  if (decision.verdict === "safe") {
    verdict = "safe";
  } else if (
    decision.verdict === "phishing" ||
    decision.verdict === "fraud" ||
    decision.verdict === "malware"
  ) {
    verdict = "fraud";
  } else if (decision.verdict === "spam") {
    verdict = "suspicious";
  }

  const recommendations = verdict === "safe"
    ? [
        "Domain identity verified against ShieldOne local threat intelligence database.",
        "Always verify that you remain on the authentic domain before entering login credentials or financial details.",
      ]
    : [
        "Do not click links, open attachments, or share OTPs or credentials.",
        "Block and report the sender immediately.",
        "If you already submitted credentials or money, contact your bank or service provider immediately.",
      ];

  const limitations = [
    "Resolved deterministically via ShieldOne device-local threat intelligence.",
    "AI reasoning was bypassed due to high-confidence deterministic evidence.",
  ];

  return {
    id: scanId,
    inputType: (request.inputType || "text") as any,
    inputText: combinedText,
    url: workerResult.normalized.url,
    verdict,
    verdictLabel: decision.verdictLabel || (verdict === "safe" ? "Verified Legitimate Domain" : "High Risk Threat Pattern"),
    confidence: decision.confidence || (verdict === "safe" ? 98 : 95),
    summary: decision.summary || (verdict === "safe" ? "Verified authentic domain in local intelligence." : "High-risk threat pattern confirmed locally."),
    evidence: (decision.evidence || []).map((e) => ({
      quote: e.quote,
      tactic: e.tactic,
      explanation: e.explanation,
      severity: e.severity as any,
      kind: e.kind as any,
    })),
    reasoning: decision.reasoning || [],
    recommendation: recommendations,
    limitations,
    stages: traces,
    model: "ShieldOne Deterministic Engine (Local)",
    createdAt: new Date().toISOString(),
    entities: extractClientEntities(combinedText),
  };
}

function generateLocalPrivacyPreservedReport(
  request: ScanRequest,
  workerResult: WorkerScanResult,
  traces: StageTrace[]
): ScanReport {
  const scanId = typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : `privacy_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;

  const combinedText = [workerResult.normalized.text, workerResult.normalized.url].filter(Boolean).join("\n\n");
  const hasIndicators = workerResult.indicators.indicators.length > 0;

  const verdict: Verdict = hasIndicators ? "suspicious" : "unknown";
  const verdictLabel = hasIndicators
    ? "Potential Risk (Local Analysis)"
    : "Unverified (Private Message Kept On-Device)";
  const confidence = hasIndicators
    ? Math.min(60, Math.max(40, workerResult.indicators.pressure || 45))
    : 30;

  const summary = hasIndicators
    ? `ShieldOne detected ${workerResult.indicators.indicators.length} potential risk pattern(s) locally. To protect your privacy, your private message body was kept on-device and was not uploaded to external servers or AI models.`
    : "No known threat signatures matched in device-local intelligence. To protect your privacy, your private message body was kept on-device and was not uploaded to external servers or AI models.";

  const evidence = hasIndicators
    ? workerResult.indicators.indicators.map((i) => ({
        quote: i.matches[0] || i.label,
        tactic: i.kind,
        explanation: i.detail,
        severity: i.severity as any,
        kind: i.kind as any,
      }))
    : [
        {
          quote: "Private message kept on-device",
          tactic: "privacy_protected",
          explanation:
            "No known threat signatures matched in local intelligence. Private message content was retained strictly on-device.",
          severity: "info" as any,
          kind: "missing" as any,
        },
      ];

  const limitations = [
    "Zero-exfiltration privacy guarantee: Private message content was evaluated entirely on your device.",
    "Cloud-based AI reasoning was not automatically performed to prevent transmitting private conversations to external servers.",
    "ShieldOne provides an informed assessment, never a guarantee. Unverified messages should be verified through an independent trusted channel.",
  ];

  const recommendations = [
    "Never share OTPs, banking passwords, or personal credentials with unverified contacts.",
    "If this message asks for money or personal data, verify the sender's identity through an independent trusted channel.",
    "If you explicitly wish to perform deep contextual AI analysis with Google Gemini, you may opt in to cloud analysis.",
  ];

  return {
    id: scanId,
    inputType: (request.inputType || "text") as any,
    inputText: combinedText,
    url: workerResult.normalized.url,
    verdict,
    verdictLabel,
    confidence,
    summary,
    evidence,
    reasoning: [
      {
        step: "Local Threat Intelligence DB",
        detail: `Evaluated input locally on-device. ${workerResult.indicators.indicators.length} local indicator(s) matched.`,
      },
      {
        step: "Zero-Exfiltration Privacy Safeguard",
        detail: "Automatic transmission of private message content to external cloud servers is disabled by default.",
      },
    ],
    recommendation: recommendations,
    limitations,
    stages: traces,
    model: "ShieldOne Local Privacy Guard",
    createdAt: new Date().toISOString(),
    entities: extractClientEntities(combinedText),
  };
}

function generateOfflineReport(
  request: ScanRequest,
  workerResult: WorkerScanResult,
  traces: StageTrace[]
): ScanReport {
  const scanId = typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : `offline_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;

  const combinedText = [workerResult.normalized.text, workerResult.normalized.url].filter(Boolean).join("\n\n");
  const hasIndicators = workerResult.indicators.indicators.length > 0;

  const verdict: Verdict = hasIndicators ? "suspicious" : "unknown";
  const verdictLabel = hasIndicators
    ? "Potential Risk (Offline Analysis)"
    : "Unverified (Offline Mode)";
  const confidence = hasIndicators
    ? Math.min(65, Math.max(40, workerResult.indicators.pressure || 45))
    : 30;

  const summary = hasIndicators
    ? `ShieldOne detected ${workerResult.indicators.indicators.length} risk pattern(s) locally, but deep server-side and community verification is unavailable offline.`
    : "No known threat signatures matched in local intelligence, but external threat intelligence and AI reasoning are unavailable offline. This content cannot be guaranteed safe.";

  const evidence = hasIndicators
    ? workerResult.indicators.indicators.map((i) => ({
        quote: i.matches[0] || i.label,
        tactic: i.kind,
        explanation: i.detail,
        severity: i.severity as any,
        kind: i.kind as any,
      }))
    : [
        {
          quote: "No deterministic threat signatures matched",
          tactic: "unverified_content",
          explanation:
            "No known threat patterns matched in local intelligence. Full threat verification requires community and external intelligence feeds.",
          severity: "info" as any,
          kind: "missing" as any,
        },
      ];

  const limitations = [
    "Offline mode: Community threat intelligence database could not be queried.",
    "Offline mode: External reputation providers were unreachable.",
    "Offline mode: Gemini AI reasoning was unavailable to evaluate ambiguous content.",
    "ShieldOne gives you an informed judgement, never a guarantee. Unverified offline content should not be assumed safe.",
  ];

  const recommendations = [
    "Connect to the internet and scan again for full community and AI verification.",
    "Do not click unverified links, provide OTPs, or share financial credentials.",
    "If this message claims to be from a financial institution or official service, verify via their authentic app or website.",
  ];

  return {
    id: scanId,
    inputType: (request.inputType || "text") as any,
    inputText: combinedText,
    url: workerResult.normalized.url,
    verdict,
    verdictLabel,
    confidence,
    summary,
    evidence,
    reasoning: [
      {
        step: "Local Threat Intelligence DB",
        detail: `Evaluated input against local intelligence store. ${workerResult.indicators.indicators.length} indicator(s) matched.`,
      },
      {
        step: "Network Status Check",
        detail: "Device is offline. Server escalation and external reputation checks were skipped.",
      },
    ],
    recommendation: recommendations,
    limitations,
    stages: traces,
    model: "ShieldOne Offline Fallback (Local-First)",
    createdAt: new Date().toISOString(),
    entities: extractClientEntities(combinedText),
  };
}

function generateLocalFallbackReport(
  request: ScanRequest,
  workerResult: WorkerScanResult,
  traces: StageTrace[],
  failureReason: string
): ScanReport {
  const scanId = typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : `local_fallback_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;

  const combinedText = [workerResult.normalized.text, workerResult.normalized.url].filter(Boolean).join("\n\n");
  const hasIndicators = workerResult.indicators.indicators.length > 0;

  const verdict: Verdict = hasIndicators ? "suspicious" : "unknown";
  const verdictLabel = hasIndicators
    ? "Potential Risk (Evaluated Locally)"
    : "Unverified (Cloud Scanner Unavailable)";
  const confidence = hasIndicators
    ? Math.min(65, Math.max(40, workerResult.indicators.pressure || 45))
    : 30;

  const summary = hasIndicators
    ? `Cloud threat intelligence service was temporarily unreachable (${failureReason}). ShieldOne evaluated this input using device-local threat intelligence and identified ${workerResult.indicators.indicators.length} potential risk pattern(s).`
    : `Cloud threat intelligence service was temporarily unreachable (${failureReason}). Evaluated using device-local threat intelligence; no deterministic threat signatures matched locally. This content cannot be guaranteed safe without cloud intelligence.`;

  const evidence = hasIndicators
    ? workerResult.indicators.indicators.map((i) => ({
        quote: i.matches[0] || i.label,
        tactic: i.kind,
        explanation: i.detail,
        severity: i.severity as any,
        kind: i.kind as any,
      }))
    : [
        {
          quote: "Cloud scanner unreachable",
          tactic: "technical_fallback",
          explanation: `Server-side reputation and AI correlation could not be reached (${failureReason}). Device-local intelligence found no known threat patterns.`,
          severity: "info" as any,
          kind: "missing" as any,
        },
      ];

  const limitations = [
    "Cloud scanning unavailable; evaluated using device-local threat intelligence.",
    `Online verification service could not be contacted: ${failureReason}`,
    "Community reputation database and Gemini cloud AI analysis could not be consulted.",
    "You can retry this scan when network connectivity or server availability is restored.",
  ];

  const recommendations = [
    "Retry the scan when server connectivity is restored for full community and AI analysis.",
    "Do not click unverified links, provide OTPs, or share financial credentials.",
    "If this message claims to be from a financial institution or official service, verify directly through their official app or website.",
  ];

  const fallbackTraces: StageTrace[] = [
    ...traces,
    {
      id: "enrichment",
      label: "External intelligence (Fallback)",
      status: "failed",
      headline: "Cloud scan service unreachable — evaluated via local intelligence",
      durationMs: 0,
      facts: [failureReason, "Fallback to device-local threat intelligence executed."],
    },
    {
      id: "reasoning",
      label: "AI reasoning (Local Fallback)",
      status: "done",
      headline: "Device-local analysis completed",
      durationMs: 1,
      facts: ["Local indicators evaluated without cloud dependencies."],
    },
    {
      id: "recommendation",
      label: "Recommendation",
      status: "done",
      headline: "Local recommendations generated",
      durationMs: 0,
      facts: [],
    },
  ];

  return {
    id: scanId,
    inputType: (request.inputType || "text") as any,
    inputText: combinedText,
    url: workerResult.normalized.url,
    verdict,
    verdictLabel,
    confidence,
    summary,
    evidence,
    reasoning: [
      {
        step: "Local Threat Intelligence DB",
        detail: `Evaluated input against local intelligence store. ${workerResult.indicators.indicators.length} indicator(s) matched.`,
      },
      {
        step: "Cloud Service Fallback",
        detail: `Cloud scanner was unreachable (${failureReason}). Device-local intelligence completed analysis safely.`,
      },
    ],
    recommendation: recommendations,
    limitations,
    stages: fallbackTraces,
    model: "ShieldOne Local-First Fallback Engine",
    createdAt: new Date().toISOString(),
    entities: extractClientEntities(combinedText),
  };
}

export type StreamScanOptions = {
  signal?: AbortSignal;
  isOffline?: boolean;
  workerClient?: ScannerWorkerClient;
};

/**
 * Streams live scan pipeline with priority:
 * 1. Device-local scan cache
 * 2. Device-local threat intelligence & portable deterministic rules (Web Worker)
 * 3. Privacy Safeguard: Private message bodies are NEVER automatically uploaded
 * 4. Offline unresolved fallback (when disconnected)
 * 5. Online server pipeline (URL scans, or explicit user-opted cloud AI analysis)
 */
export async function streamScan(
  request: ScanRequest,
  onEvent: (event: ScanStreamEvent) => void,
  signalOrOptions?: AbortSignal | StreamScanOptions,
): Promise<void> {
  let signal: AbortSignal | undefined;
  let explicitOffline: boolean | undefined;
  let customWorkerClient: ScannerWorkerClient | undefined;

  if (signalOrOptions) {
    if (signalOrOptions instanceof AbortSignal || "aborted" in signalOrOptions) {
      signal = signalOrOptions as AbortSignal;
    } else {
      signal = signalOrOptions.signal;
      explicitOffline = signalOrOptions.isOffline;
      customWorkerClient = signalOrOptions.workerClient;
    }
  }

  const isDeviceOffline = explicitOffline !== undefined
    ? explicitOffline
    : typeof navigator !== "undefined" && typeof navigator.onLine === "boolean"
      ? !navigator.onLine
      : false;

  // --- LAYER 1: Device-Local Scan Cache Check ---
  const cacheKey = getClientCacheKey(request);
  const cachedReport = request.forceFresh ? null : getCachedScan(cacheKey);
  if (cachedReport) {
    onEvent({
      type: "stage",
      stage: {
        id: "input",
        label: "Device-local cache",
        status: "done",
        headline: "Instant match in local cache",
        durationMs: 1,
        facts: [],
      },
    });
    onEvent({
      type: "report",
      report: {
        ...cachedReport,
        limitations: [
          ...(cachedReport.limitations || []),
          "Served from device-local cache.",
        ],
      },
    });
    return;
  }

  if (signal?.aborted) {
    throw new Error("Scan was cancelled.");
  }

  // --- LAYERS 2 & 3: Device-Local Threat Intelligence & Portable Deterministic Detector (via Web Worker) ---
  const client = customWorkerClient || scannerWorkerClient;
  let workerResult: WorkerScanResult;

  try {
    workerResult = await client.scan({
      inputType: request.inputType,
      text: request.text,
      url: request.url,
    });
  } catch (err: any) {
    console.warn("ScannerWorkerClient scan failed; executing via fallback:", err);
    throw err;
  }

  if (signal?.aborted) {
    throw new Error("Scan was cancelled.");
  }

  // Emit progress stages matching the UI pipeline contract
  const inputTrace: StageTrace = {
    id: "input",
    label: "Input",
    status: "done",
    headline: "Input normalized",
    durationMs: Math.max(1, Math.round(workerResult.executionTimeMs / 3)),
    facts: [
      `Characters: ${workerResult.normalized.characters}`,
      `Type: ${workerResult.normalized.inputType}`,
    ],
  };
  onEvent({ type: "stage", stage: inputTrace });

  const langTrace: StageTrace = {
    id: "language",
    label: "Language",
    status: "done",
    headline: `Detected ${workerResult.language.name}`,
    durationMs: 1,
    facts: [
      `Language: ${workerResult.language.name} (${workerResult.language.code})`,
      `Script: ${workerResult.language.script}`,
    ],
  };
  onEvent({ type: "stage", stage: langTrace });

  const indCount = workerResult.indicators.indicators.length;
  const indTrace: StageTrace = {
    id: "indicators",
    label: "Threat indicators",
    status: "done",
    headline: indCount > 0 ? `Found ${indCount} threat indicator(s)` : "No high-risk threat patterns matched locally",
    durationMs: Math.max(1, Math.round(workerResult.executionTimeMs / 2)),
    facts: workerResult.indicators.indicators.map((i) => `${i.label} (${i.severity})`),
  };
  onEvent({ type: "stage", stage: indTrace });

  // Evaluate Deterministic Decision
  if (!workerResult.decision.shouldContinue) {
    // --- HIGH-CONFIDENCE DETERMINISTIC VERDICT (Bypasses Server & AI) ---
    const reasoningTrace: StageTrace = {
      id: "reasoning",
      label: "AI reasoning (Bypassed)",
      status: "done",
      headline: workerResult.decision.verdict === "safe"
        ? "Verified Legitimate Domain (0% AI Dependency)"
        : "High-Risk Threat Confirmed (0% AI Dependency)",
      durationMs: 1,
      facts: workerResult.decision.reasoning?.map((r) => `${r.step}: ${r.detail}`) || [],
    };
    onEvent({ type: "stage", stage: reasoningTrace });

    const recTrace: StageTrace = {
      id: "recommendation",
      label: "Recommendation",
      status: "done",
      headline: "Local recommendations generated",
      durationMs: 1,
      facts: [],
    };
    onEvent({ type: "stage", stage: recTrace });

    const report = generateLocalDefinitiveReport(request, workerResult, [
      inputTrace,
      langTrace,
      indTrace,
      reasoningTrace,
      recTrace,
    ]);

    setCachedScan(cacheKey, report);

    const currentUser = auth.currentUser;
    if (currentUser) {
      saveScanToFirestore(report, currentUser).catch(() => {});
    }

    onEvent({ type: "report", report });
    return;
  }

  // --- UNRESOLVED / AMBIGUOUS CASE ---

  // 1. If device is offline:
  if (isDeviceOffline) {
    const commTrace: StageTrace = {
      id: "community",
      label: "Community match",
      status: "skipped",
      headline: "Offline: Community database unavailable",
      durationMs: 0,
      facts: ["Community intelligence requires an active internet connection."],
    };
    onEvent({ type: "stage", stage: commTrace });

    const enrichTrace: StageTrace = {
      id: "enrichment",
      label: "External intelligence",
      status: "skipped",
      headline: "Offline: External intelligence feeds unavailable",
      durationMs: 0,
      facts: ["External reputation providers require an active internet connection."],
    };
    onEvent({ type: "stage", stage: enrichTrace });

    const reasoningTrace: StageTrace = {
      id: "reasoning",
      label: "AI reasoning (Offline)",
      status: "done",
      headline: "Offline: Deep AI reasoning unavailable",
      durationMs: 0,
      facts: ["Gemini AI reasoning requires an active internet connection."],
    };
    onEvent({ type: "stage", stage: reasoningTrace });

    const recTrace: StageTrace = {
      id: "recommendation",
      label: "Recommendation",
      status: "done",
      headline: "Offline recommendations generated",
      durationMs: 0,
      facts: [],
    };
    onEvent({ type: "stage", stage: recTrace });

    const offlineReport = generateOfflineReport(request, workerResult, [
      inputTrace,
      langTrace,
      indTrace,
      commTrace,
      enrichTrace,
      reasoningTrace,
      recTrace,
    ]);

    onEvent({ type: "report", report: offlineReport });
    return;
  }

  // 2. CRITICAL ZERO-EXFILTRATION PRIVACY GUARD:
  // Private message bodies (SMS, WhatsApp notifications, emails, text input) MUST NEVER be automatically
  // uploaded to cloud servers or Gemini AI without explicit user consent.
  const isPrivateTextMessage = request.inputType === "text" || (Boolean(request.text) && !request.url);
  const hasUserConsentedCloudAi = Boolean(request.allowCloudAiAnalysis);

  if (isPrivateTextMessage && !hasUserConsentedCloudAi) {
    // Private message body is retained locally. Produce local privacy-safe report with 0 network calls.
    const commTrace: StageTrace = {
      id: "community",
      label: "Community match",
      status: "skipped",
      headline: "Privacy Guard: Private message kept local",
      durationMs: 0,
      facts: ["Private message contents are never matched against external community servers."],
    };
    onEvent({ type: "stage", stage: commTrace });

    const enrichTrace: StageTrace = {
      id: "enrichment",
      label: "External intelligence",
      status: "skipped",
      headline: "Privacy Guard: On-device evaluation only",
      durationMs: 0,
      facts: ["Private conversation text is protected and never sent to external intelligence feeds."],
    };
    onEvent({ type: "stage", stage: enrichTrace });

    const reasoningTrace: StageTrace = {
      id: "reasoning",
      label: "AI reasoning (Local Only)",
      status: "done",
      headline: "On-Device Privacy Protection Active",
      durationMs: 1,
      facts: [
        "Private message bodies remain strictly on-device by default.",
        "Cloud-based contextual AI reasoning requires explicit user confirmation.",
      ],
    };
    onEvent({ type: "stage", stage: reasoningTrace });

    const recTrace: StageTrace = {
      id: "recommendation",
      label: "Recommendation",
      status: "done",
      headline: "Privacy-safe recommendations generated",
      durationMs: 0,
      facts: [],
    };
    onEvent({ type: "stage", stage: recTrace });

    const privacyReport = generateLocalPrivacyPreservedReport(request, workerResult, [
      inputTrace,
      langTrace,
      indTrace,
      commTrace,
      enrichTrace,
      reasoningTrace,
      recTrace,
    ]);

    setCachedScan(cacheKey, privacyReport);

    const currentUser = auth.currentUser;
    if (currentUser) {
      saveScanToFirestore(privacyReport, currentUser).catch(() => {});
    }

    onEvent({ type: "report", report: privacyReport });
    return;
  }

  // --- ONLINE: ESCALATE TO SERVER PIPELINE ---
  // Permitted ONLY for:
  // 1. URL scans (request.inputType === "url") with query param sanitization
  // 2. Text scans where user explicitly enabled allowCloudAiAnalysis
  let user = auth.currentUser;
  if (!user && typeof auth.authStateReady === "function") {
    try {
      await Promise.race([
        auth.authStateReady(),
        new Promise((r) => setTimeout(r, 2000)),
      ]);
      user = auth.currentUser;
    } catch {}
  }
  if (!user) throw new Error("Your session expired. Sign in again to run a scan.");
  const token = await user.getIdToken();

  // Prepare sanitized request payload
  const sanitizedRequest: ScanRequest = {
    ...request,
    url: request.url ? sanitizeUrlForLookup(request.url) : request.url,
    text: request.text ? sanitizePii(request.text) : request.text,
    allowCloudAiAnalysis: hasUserConsentedCloudAi,
  };

  const init: RequestInit = {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(sanitizedRequest),
  };
  if (signal) init.signal = signal;

  const endpointUrl = resolveApiUrl("/api/scan/stream");
  let response: Response | null = null;
  let fetchFailureReason: string | null = null;

  try {
    response = await fetch(endpointUrl, init);
  } catch (err: unknown) {
    if (signal?.aborted) {
      throw new Error("Scan was cancelled.");
    }
    const message = err instanceof Error ? err.message : String(err);
    fetchFailureReason = `Network connection failed: ${message}`;
  }

  // If WebView fetch failed on native platform (e.g. CORS preflight blocked on remote backend),
  // retry via native CapacitorHttp which executes in the Android native layer with zero CORS restrictions.
  if ((fetchFailureReason || !response || !response.ok) && isNativePlatform()) {
    try {
      const nativeRes = await CapacitorHttp.request({
        url: endpointUrl,
        method: "POST",
        headers: {
          "content-type": "application/json",
          authorization: `Bearer ${token}`,
        },
        data: sanitizedRequest,
      });

      if (nativeRes.status === 200 && nativeRes.data) {
        const textPayload = typeof nativeRes.data === "string"
          ? nativeRes.data
          : JSON.stringify(nativeRes.data);

        let nativeReportReceived = false;
        const lines = textPayload.split(/\r?\n/);
        for (const line of lines) {
          if (line.startsWith("data: ")) {
            try {
              const event = JSON.parse(line.slice(6)) as ScanStreamEvent;
              if (event.type === "report") {
                nativeReportReceived = true;
                setCachedScan(cacheKey, event.report);
                saveScanToFirestore(event.report, user).catch(() => {});
              }
              onEvent(event);
            } catch {}
          }
        }

        if (nativeReportReceived) {
          return;
        }
      } else if (nativeRes.status === 401) {
        throw new Error("Your session expired. Sign in again.");
      } else if (nativeRes.status === 403) {
        throw new Error("Access denied. Insufficient permissions.");
      } else {
        fetchFailureReason = `Cloud scanner returned status HTTP ${nativeRes.status}`;
      }
    } catch (nativeErr: any) {
      if (nativeErr?.message && (nativeErr.message.includes("session expired") || nativeErr.message.includes("Access denied"))) {
        throw nativeErr;
      }
      fetchFailureReason = `Cloud scanner connection failed: ${nativeErr?.message || String(nativeErr)}`;
    }
  }

  if (fetchFailureReason || !response || !response.ok || !response.body) {
    if (signal?.aborted) {
      throw new Error("Scan was cancelled.");
    }

    if (response) {
      let errorDetail = "";
      try {
        const errJson = await response.json();
        errorDetail = errJson.message || errJson.error || "";
      } catch {
        try {
          errorDetail = await response.text();
        } catch {}
      }

      if (response.status === 401) {
        throw new Error(errorDetail || "Your session expired. Sign in again.");
      }
      if (response.status === 403) {
        throw new Error(errorDetail || "Access denied. Insufficient permissions.");
      }

      fetchFailureReason = errorDetail || `The scanner is unavailable right now (HTTP ${response.status}).`;
    }

    // Graceful Technical Fallback:
    // If the server pipeline fails (HTTP 500, network drop, timeout), do NOT strand the user with
    // a blank or crashed screen. Produce a local report using on-device threat intelligence.
    const fallbackReport = generateLocalFallbackReport(
      request,
      workerResult,
      [inputTrace, langTrace, indTrace],
      fetchFailureReason || "Server unreachable"
    );

    setCachedScan(cacheKey, fallbackReport);
    onEvent({ type: "report", report: fallbackReport });
    return;
  }

  let reportReceived = false;

  try {
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";

    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      let boundary = buffer.indexOf("\n\n");
      while (boundary !== -1) {
        const frame = buffer.slice(0, boundary);
        buffer = buffer.slice(boundary + 2);
        const line = frame.split("\n").find((l) => l.startsWith("data: "));
        if (line) {
          try {
            const event = JSON.parse(line.slice(6)) as ScanStreamEvent;

            if (event.type === "report") {
              reportReceived = true;
              setCachedScan(cacheKey, event.report);
              saveScanToFirestore(event.report, user).catch(() => {});
            }

            onEvent(event);
          } catch {
            /* ignore malformed frame */
          }
        }
        boundary = buffer.indexOf("\n\n");
      }
    }
  } catch (streamErr: any) {
    if (signal?.aborted) {
      throw new Error("Scan was cancelled.");
    }
    console.warn("Stream reading interrupted:", streamErr);
  }

  // If the stream ended prematurely without emitting a final report, fall back locally
  if (!reportReceived) {
    if (signal?.aborted) {
      throw new Error("Scan was cancelled.");
    }
    const fallbackReport = generateLocalFallbackReport(
      request,
      workerResult,
      [inputTrace, langTrace, indTrace],
      "Stream connection ended before final verdict was delivered."
    );
    setCachedScan(cacheKey, fallbackReport);
    onEvent({ type: "report", report: fallbackReport });
  }
}
