import type {
  ScanRequest,
  ScanStreamEvent,
  StageTrace,
  StageId,
} from "../../server/scan/types";

function normalizeEntity(type: string, value: string): string {
  if (type === "url" || type === "domain") {
    return value.toLowerCase().replace(/^https?:\/\//, "").replace(/\/$/, "");
  }
  return value.toLowerCase();
}

import { deduplicate, generateHash, withTimeout } from "../../server/ai";
import { db } from "../../lib/firebase/server-client";
import { collection, doc, runTransaction, getDoc } from "firebase/firestore/lite";
import { extractEntities } from "../../server/intelligence/search";
import {
  runInputStage,
  runLanguageStage,
  runIndicatorStage,
  runCommunityStage,
  runEnrichmentStage,
} from "../../server/scan/stages";
import { runOcrStage, runReasoningStage, runRecommendationStage } from "../../server/scan/reasoning";
import {
  checkScanCache,
  saveScanCache,
  computeScanCacheKey,
  isCacheValidForContext,
  verifyCachedReportAgainstThreatIntelligence,
  checkActiveThreatIndicator,
} from "../../server/scan/cache";
import { runDecisionEngineStage } from "../../server/scan/decision";
import { queueThreatMemoryUpdate } from "../../server/scan/memory";
import { logScanDiagnostic } from "../../server/scan/observability";

import { createRemoteJWKSet, jwtVerify } from "jose";

const GOOGLE_JWKS = createRemoteJWKSet(
  new URL("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com")
);

const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Authorization, Content-Type",
};

export async function OPTIONS() {
  return new Response(null, {
    status: 204,
    headers: {
      ...CORS_HEADERS,
      "Access-Control-Max-Age": "86400",
    },
  });
}

/**
 * Cryptographically verifies Firebase ID tokens using Google's public JWKS.
 * Checks signature, expiration (exp), audience (aud), and issuer (iss).
 * Does NOT rely on client web API keys.
 */
async function verifyToken(idToken: string) {
  const projectId = process.env.FIREBASE_PROJECT_ID || import.meta.env.VITE_FIREBASE_PROJECT_ID;
  if (!projectId) {
    throw new Error("Missing FIREBASE_PROJECT_ID configuration");
  }

  try {
    const { payload } = await jwtVerify(idToken, GOOGLE_JWKS, {
      issuer: `https://securetoken.google.com/${projectId}`,
      audience: projectId,
      algorithms: ["RS256"],
      clockTolerance: 10,
    });

    if (!payload.sub || typeof payload.sub !== "string") {
      throw new Error("Token payload missing subject UID");
    }

    return { uid: payload.sub, email: (payload.email as string) || null };
  } catch (err: any) {
    if (err?.code === "ERR_JWT_EXPIRED") {
      const expErr = new Error("Firebase ID token has expired");
      (expErr as any).statusCode = 401;
      (expErr as any).code = "auth/id-token-expired";
      throw expErr;
    }
    const invalidErr = new Error(`Firebase token validation failed: ${err?.message || "Invalid signature or claim"}`);
    (invalidErr as any).statusCode = 401;
    (invalidErr as any).code = "auth/invalid-id-token";
    throw invalidErr;
  }
}

export default async function POST(request: Request) {
  if (request.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: CORS_HEADERS,
    });
  }

  const authHeader = request.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return new Response(
      JSON.stringify({ error: "Unauthorized", message: "Missing or malformed Authorization header." }),
      {
        status: 401,
        headers: { "Content-Type": "application/json", ...CORS_HEADERS },
      }
    );
  }

  const idToken = authHeader.split("Bearer ")[1]?.trim();
  if (!idToken) {
    return new Response(
      JSON.stringify({ error: "Unauthorized", message: "Empty bearer token." }),
      {
        status: 401,
        headers: { "Content-Type": "application/json", ...CORS_HEADERS },
      }
    );
  }

  let decodedToken;
  try {
    decodedToken = await verifyToken(idToken);
  } catch (e: any) {
    console.error("[Auth] Token verification failed:", e?.message);
    const statusCode = e?.statusCode || 401;
    return new Response(
      JSON.stringify({
        error: "Unauthorized",
        code: e?.code || "auth/invalid-token",
        message: e?.message || "Token verification failed.",
      }),
      {
        status: statusCode,
        headers: { "Content-Type": "application/json", ...CORS_HEADERS },
      }
    );
  }

  const encoder = new TextEncoder();
  
  const stream = new ReadableStream({
    async start(controller) {
      const send = (event: ScanStreamEvent) => {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`));
      };

      try {
        const body = await request.json();
        const scanId = crypto.randomUUID();
        const requestPayload: ScanRequest = {
          inputType: body.inputType || "text",
          text: body.text,
          url: body.url,
          imageDataUrl: body.imageDataUrl,
          allowCloudAiAnalysis: body.allowCloudAiAnalysis,
        };

        // Privacy Guard: Never process private message bodies without explicit user consent
        if (requestPayload.inputType === "text" && !requestPayload.allowCloudAiAnalysis) {
          logScanDiagnostic({
            scanId,
            inputType: "text",
            stage: "privacy_guard",
            status: "bypassed",
            details: { note: "Cloud analysis rejected without explicit user consent" },
          });
          send({
            type: "error",
            message: "Automatic upload of private message bodies is prohibited. Private messages are analyzed on-device.",
          });
          controller.close();
          return;
        }
        
        // 1. Process-Local Deduplication Cache (Strictly URL scans only)
        let cachedReport: any | null = null;
        if (!body.forceFresh && requestPayload.inputType === "url" && requestPayload.url) {
          const cacheHash = computeScanCacheKey({
            inputType: "url",
            url: requestPayload.url,
          });
          if (cacheHash) {
            const candidate = await checkScanCache(cacheHash, scanId);
            if (candidate) {
              const isValid = await verifyCachedReportAgainstThreatIntelligence(requestPayload.url, candidate);
              if (isValid) {
                cachedReport = candidate;
              } else {
                logScanDiagnostic({
                  scanId,
                  inputType: "url",
                  stage: "cache_lookup",
                  status: "miss",
                  cached: false,
                  details: { note: "Cached safe verdict invalidated by fresh threat intelligence or DB state" },
                });
              }
            }
          }
        }
        
        if (cachedReport) {
          send({ type: "report", report: { ...cachedReport, id: scanId } });
          controller.close();
          return;
        }

        const traces: StageTrace[] = [];
        const runStage = async <T,>(
          id: StageId,
          label: string,
          action: () => Promise<T>,
          payloadMapper: (res: T) => string
        ): Promise<T> => {
          const trace: StageTrace = { id, label, status: "running", headline: `Running ${label}...`, durationMs: 0, facts: [] };
          send({ type: "stage", stage: trace });
          const start = Date.now();
          const result = await action();
          const ms = Date.now() - start;
          trace.status = "done";
          trace.durationMs = ms;
          trace.headline = payloadMapper(result);
          traces.push(trace);
          send({ type: "stage", stage: trace });
          return result;
        };

        const normalized = await runStage("input", "Input", () => Promise.resolve(runInputStage(requestPayload)), () => "Input normalized");
        const ocr = await runStage("ocr", "OCR", () => runOcrStage({ imageDataUrl: requestPayload.imageDataUrl || null, inputType: normalized.inputType, scanId }), (res: any) => res.performed ? "OCR performed" : "No OCR needed");
        
        const combinedText = [normalized.text, ocr.extractedText, normalized.url].filter(Boolean).join("\n\n");
        
        // Query active feed intelligence for URL scans
        const activeThreat = normalized.url
          ? await checkActiveThreatIndicator(normalized.url)
          : null;

        const [lang, indicators, community, enrichment] = await Promise.all([
          runStage("language", "Language", () => Promise.resolve(runLanguageStage({ text: combinedText })), (res: any) => `Detected ${res.name}`),
          runStage("indicators", "Threat indicators", () => Promise.resolve(runIndicatorStage({ text: combinedText, url: normalized.url }, activeThreat)), (res: any) => `Found ${res.indicators.length} indicators`),
          runStage("community", "Community match", () => withTimeout(runCommunityStage({ text: combinedText, url: normalized.url }), 3000, { checked: false, matches: [], coverageNote: "Timeout" }), (res: any) => res.coverageNote),
          runStage("enrichment", "External intelligence", () => withTimeout(runEnrichmentStage({ text: combinedText, url: normalized.url }), 4000, { performed: false, results: {}, summaryNote: "Timeout" }), (res: any) => res.summaryNote)
        ]);

        // --- DECISION ENGINE ---
        const decision = runDecisionEngineStage(indicators, community, enrichment, {
          url: normalized.url,
          text: combinedText,
        });
        let reasoning: any;
        
        if (!decision.shouldContinue) {
          // Bypass AI completely based on Decision Engine evidence
          logScanDiagnostic({
            scanId,
            inputType: normalized.inputType,
            stage: "decision_engine",
            status: "bypassed",
            model: "Decision Engine",
            verdict: decision.verdict || "safe",
            details: { reason: "High-confidence deterministic rule matched" },
          });

          reasoning = await runStage("reasoning", "AI reasoning (Bypassed)", () => Promise.resolve({
            verdict: decision.verdict || "safe",
            verdictLabel: decision.verdictLabel || "Deterministic Match",
            confidence: decision.confidence || 95,
            summary: decision.summary || "Deterministic match found.",
            evidence: decision.evidence || [],
            reasoning: decision.reasoning || [],
            recommendation: ["Review the evidence provided."],
            limitations: ["AI reasoning was bypassed due to high deterministic confidence."],
            model: "Decision Engine"
          }), () => "Bypassed (High Confidence)");
        } else {
          // Needs AI. Use Deduplicator so concurrent identical requests share the same Gemini call.
          logScanDiagnostic({
            scanId,
            inputType: normalized.inputType,
            stage: "decision_engine",
            status: "invoked",
            details: { reason: "Content is ambiguous or unverified; escalating to Gemini" },
          });

          const memKey = generateHash("mem_" + combinedText + (normalized.url || ""));
          reasoning = await runStage("reasoning", "AI reasoning", () =>
            deduplicate(memKey, () => runReasoningStage({ normalized, ocr, language: lang, indicators, community, enrichment, scanId }))
          , () => "Reasoning complete");
        }

        const recs = await runStage("recommendation", "Recommendation", () =>
          Promise.resolve(runRecommendationStage({ reasoning }))
        , () => "Recommendations generated");
        
        reasoning.recommendation = recs.steps;
        const entities = extractEntities(combinedText);

        const report = {
          id: scanId,
          inputType: normalized.inputType,
          inputText: combinedText,
          url: normalized.url,
          verdict: reasoning.verdict,
          verdictLabel: reasoning.verdictLabel,
          confidence: reasoning.confidence,
          summary: reasoning.summary,
          evidence: reasoning.evidence,
          reasoning: reasoning.reasoning,
          recommendation: reasoning.recommendation,
          limitations: reasoning.limitations,
          stages: traces,
          model: reasoning.model,
          createdAt: new Date().toISOString(),
          entities: entities.map(e => ({ type: e.type, value: e.value }))
        };
        
        send({ type: "report", report });
        
        // Background tasks (fire and forget) — URLs ONLY; never cache or queue private text
        if (report.inputType === "url" && report.url) {
          const cacheHash = computeScanCacheKey({ inputType: "url", url: report.url });
          if (cacheHash) {
            saveScanCache(cacheHash, report).catch(() => {});
          }
          queueThreatMemoryUpdate(report).catch(() => {});
        }
      } catch (error: any) {
        console.error("Scan pipeline error:", error);
        send({ type: "error", message: error?.message || "The scan could not be completed." });
      } finally {
        controller.close();
      }
    }
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      "Connection": "keep-alive",
      ...CORS_HEADERS,
    },
  });
}
