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
import {
  runOcrStage,
  runReasoningStage,
  runRecommendationStage,
} from "../../server/scan/reasoning";

async function verifyToken(idToken: string) {
  const apiKey = import.meta.env.VITE_FIREBASE_API_KEY;
  if (!apiKey) throw new Error("Missing FIREBASE_API_KEY");
  
  const res = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${apiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ idToken })
  });
  
  if (!res.ok) {
    throw new Error("Invalid token");
  }
  
  const data = await res.json();
  if (data.users && data.users.length > 0) {
    return { uid: data.users[0].localId, email: data.users[0].email };
  }
  throw new Error("Invalid token");
}

export default async function POST(request: Request) {
  
  const authHeader = request.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return new Response("Unauthorized", { status: 401 });
  }
  
  const idToken = authHeader.split("Bearer ")[1] as string;
  if (!idToken) return new Response("Unauthorized", { status: 401 });
  
  let decodedToken;
  try {
    decodedToken = await verifyToken(idToken);
  } catch (e) {
    console.error("Auth verification failed", e);
    return new Response("Unauthorized", { status: 401 });
  }

  const encoder = new TextEncoder();
  
  const stream = new ReadableStream({
    async start(controller) {
      const send = (event: ScanStreamEvent) => {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`));
      };

      try {
        const body = await request.json();
        const requestPayload: ScanRequest = {
          inputType: body.inputType || "text",
          text: body.text,
          url: body.url,
          imageDataUrl: body.imageDataUrl
        };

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
        const ocr = await runStage("ocr", "OCR", () => runOcrStage({ imageDataUrl: requestPayload.imageDataUrl || null, inputType: normalized.inputType }), (res: any) => res.performed ? "OCR performed" : "No OCR needed");
        
        const combinedText = [normalized.text, ocr.extractedText, normalized.url].filter(Boolean).join("\n\n");
        
        const [lang, indicators, community, enrichment] = await Promise.all([
          runStage("language", "Language", () => Promise.resolve(runLanguageStage({ text: combinedText })), (res: any) => `Detected ${res.name}`),
          runStage("indicators", "Threat indicators", () => Promise.resolve(runIndicatorStage({ text: combinedText, url: normalized.url })), (res: any) => `Found ${res.indicators.length} indicators`),
          runStage("community", "Community match", () => runCommunityStage({ text: combinedText, url: normalized.url }), (res: any) => res.coverageNote),
          runStage("enrichment", "External intelligence", () => runEnrichmentStage({ text: combinedText, url: normalized.url }), (res: any) => res.summaryNote)
        ]);

        const reasoning = await runStage("reasoning", "AI reasoning", () =>
          runReasoningStage({ normalized, ocr, language: lang, indicators, community, enrichment })
        , () => "Reasoning complete");

        const recs = await runStage("recommendation", "Recommendation", () =>
          Promise.resolve(runRecommendationStage({ reasoning }))
        , () => "Recommendations generated");
        
        reasoning.recommendation = recs.steps;
        
        const scanId = crypto.randomUUID();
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
    },
  });
}
