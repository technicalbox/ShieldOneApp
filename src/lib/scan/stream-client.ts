import { auth, db } from "@/lib/firebase/client";
import { collection, doc, runTransaction } from "firebase/firestore";
import type { ScanRequest, ScanStreamEvent } from "@/lib/scan/types";
import { resolveApiUrl } from "@/lib/platform/api-base";

function normalizeEntity(type: string, value: string): string {
  if (type === "url" || type === "domain") {
    return value.toLowerCase().replace(/^https?:\/\//, "").replace(/\/$/, "");
  }
  return value.toLowerCase();
}

type ClientScanCacheEntry = {
  report: any;
  cachedAt: number;
};

const CLIENT_CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes TTL for device-local cache
const memoryScanCache = new Map<string, ClientScanCacheEntry>();

function getClientCacheKey(request: ScanRequest): string {
  const parts = [request.inputType || "text", request.url || "", request.text || ""];
  return "shieldone_scan_cache_" + parts.join("::");
}

function getCachedScan(key: string): any | null {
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

function setCachedScan(key: string, report: any): void {
  const entry: ClientScanCacheEntry = { report, cachedAt: Date.now() };
  memoryScanCache.set(key, entry);
  if (typeof window !== "undefined" && window.localStorage) {
    try {
      localStorage.setItem(key, JSON.stringify(entry));
    } catch {}
  }
}

/** Streams the live pipeline from the server, one event per stage. */
export async function streamScan(
  request: ScanRequest,
  onEvent: (event: ScanStreamEvent) => void,
  signal?: AbortSignal,
): Promise<void> {
  // --- LAYER 1: Device-Local Scan Cache Check ---
  const cacheKey = getClientCacheKey(request);
  const cachedReport = (request as any).forceFresh ? null : getCachedScan(cacheKey);
  if (cachedReport) {
    onEvent({
      type: "stage",
      stage: {
        id: "input",
        label: "Device-local cache",
        status: "done",
        headline: "Instant match in local cache",
        durationMs: 1,
        facts: []
      }
    });
    onEvent({
      type: "report",
      report: {
        ...cachedReport,
        limitations: [
          ...(cachedReport.limitations || []),
          "Served from device-local cache."
        ]
      }
    });
    return;
  }

  const user = auth.currentUser;
  if (!user) throw new Error("Your session expired. Sign in again to run a scan.");
  const token = await user.getIdToken();

  const init: RequestInit = {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(request),
  };
  if (signal) init.signal = signal;

  let response: Response;
  try {
    response = await fetch(resolveApiUrl("/api/scan/stream"), init);
  } catch (err: unknown) {
    if (signal?.aborted) {
      throw new Error("Scan was cancelled.");
    }
    const message = err instanceof Error ? err.message : String(err);
    throw new Error(
      `Network connection failed (${message}). Check your internet connection and try again.`
    );
  }

  if (!response.ok || !response.body) {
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
    throw new Error(errorDetail || `The scanner is unavailable right now (HTTP ${response.status}). Please try again.`);
  }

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
            setCachedScan(cacheKey, event.report);
            // Write the scan result to Firestore from the client using the authenticated session
            const report = event.report;
            const scanRef = doc(db, "users", user.uid, "scans", report.id!);
            const entities = report.entities || [];

            await runTransaction(db, async (transaction) => {
              const entityDocs = [];
              for (const entity of entities) {
                const normalizedVal = normalizeEntity(entity.type, entity.value);
                const safeDocId = encodeURIComponent(normalizedVal).replace(/\//g, "_");
                const entityRef = doc(db, "threat_entities", safeDocId);
                const existingDoc = await transaction.get(entityRef);
                entityDocs.push({ entity, normalizedVal, entityRef, existingDoc });
              }

              const scanData = {
                user_id: user.uid,
                input_type: report.inputType,
                verdict: report.verdict,
                confidence: report.confidence,
                input_preview: report.inputText.slice(0, 4000),
                summary: report.summary,
                recommendation: report.recommendation,
                limitations: report.limitations,
                reasoning: report.reasoning,
                stages: report.stages,
                model: report.model,
                created_at: report.createdAt
              };
              transaction.set(scanRef, scanData);

              const findings = report.evidence.map((item: any) => {
                const start = report.inputText.toLowerCase().indexOf(item.quote.toLowerCase());
                return {
                  scan_id: scanRef.id,
                  finding_type: item.kind,
                  label: item.tactic,
                  severity: item.severity,
                  evidence_span: item.quote,
                  explanation: item.explanation,
                  span_start: start >= 0 ? start : null,
                  span_end: start >= 0 ? start + item.quote.length : null,
                };
              });
              
              for (const finding of findings) {
                const findingRef = doc(collection(db, `users/${user.uid}/scans/${scanRef.id}/findings`));
                transaction.set(findingRef, finding);
              }

              if (entities.length > 0) {
                const riskIncrement = report.verdict === "fraud" ? 20 : report.verdict === "suspicious" ? 5 : 0;
                for (const { entity, normalizedVal, entityRef, existingDoc } of entityDocs) {
                  if (existingDoc.exists()) {
                    const existing = existingDoc.data()!;
                    transaction.update(entityRef, {
                      scan_count: (existing["scan_count"] || 0) + 1,
                      risk_score: Math.min(100, (existing["risk_score"] || 0) + riskIncrement),
                      last_seen: new Date().toISOString()
                    });
                  } else {
                    transaction.set(entityRef, {
                      entity_type: entity.type,
                      entity_value: entity.value,
                      normalized_value: normalizedVal,
                      risk_score: riskIncrement,
                      scan_count: 1,
                      first_seen: new Date().toISOString(),
                      last_seen: new Date().toISOString()
                    });
                  }
                }
              }
            }).catch(err => {
              console.error("Failed to save scan result to Firestore:", err);
            });
          }
          
          onEvent(event);
        } catch {
          /* ignore malformed frame */
        }
      }
      boundary = buffer.indexOf("\n\n");
    }
  }
}
