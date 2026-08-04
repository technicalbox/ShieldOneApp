import { onRequest } from "firebase-functions/v2/https";
import * as logger from "firebase-functions/logger";
import { auth, db } from "./admin";
import { extractEntities } from "./intelligence/search";
import {
  runInputStage,
  runLanguageStage,
  runIndicatorStage,
  runCommunityStage,
  runEnrichmentStage
} from "./scan/stages";
import {
  runOcrStage,
  runReasoningStage,
  runRecommendationStage
} from "./scan/reasoning";
import type { 
  ScanRequest, 
  ScanStreamEvent, 
  StageTrace, 
  StageId
} from "./scan/types";

function normalizeEntity(type: string, value: string): string {
  if (type === "url" || type === "domain") {
    return value.toLowerCase().replace(/^https?:\/\//, "").replace(/\/$/, "");
  }
  return value.toLowerCase();
}

export const scanStream = onRequest(
  {
    maxInstances: 10,
    region: "us-central1",
    // @ts-ignore
    enforceAppCheck: true,
    cors: true,
  },
  async (req, res) => {
    if (req.method !== "POST") {
      res.status(405).send("Method Not Allowed");
      return;
    }

    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith("Bearer ")) {
      res.status(401).send("Unauthorized");
      return;
    }
    const idToken = authHeader.split("Bearer ")[1];
    let decodedToken;
    try {
      decodedToken = await auth.verifyIdToken(idToken);
    } catch (e) {
      logger.error("Auth verification failed", e);
      res.status(401).send("Unauthorized");
      return;
    }

    res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");
    res.flushHeaders();

    const send = (event: ScanStreamEvent) => {
      res.write(`data: ${JSON.stringify(event)}\n\n`);
      // V2 Cloud Functions runs in express under the hood
      if (typeof (res as any).flush === 'function') {
        (res as any).flush();
      }
    };

    try {
      const body = req.body;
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
      
      const scanRef = db.collection("users").doc(decodedToken.uid).collection("scans").doc();
      const entities = extractEntities(combinedText);

      await db.runTransaction(async (transaction) => {
        // Reads
        const entityDocs = [];
        for (const entity of entities) {
          const normalizedVal = normalizeEntity(entity.type, entity.value);
          const entityRef = db.collection("threat_entities").doc(normalizedVal);
          const existingDoc = await transaction.get(entityRef);
          entityDocs.push({ entity, normalizedVal, entityRef, existingDoc });
        }

        // Writes
        const scanData = {
          user_id: decodedToken.uid,
          input_type: normalized.inputType,
          verdict: reasoning.verdict,
          confidence: reasoning.confidence,
          input_preview: combinedText.slice(0, 4000),
          summary: reasoning.summary,
          recommendation: reasoning.recommendation,
          limitations: reasoning.limitations,
          reasoning: reasoning.reasoning,
          stages: traces,
          model: reasoning.model,
          created_at: new Date().toISOString()
        };
        transaction.set(scanRef, scanData);

        const findings = reasoning.evidence.map((item: any) => {
          const start = combinedText.toLowerCase().indexOf(item.quote.toLowerCase());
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
          const findingRef = scanRef.collection("findings").doc();
          transaction.set(findingRef, finding);
        }

        if (entities.length > 0) {
          const riskIncrement = reasoning.verdict === "fraud" ? 20 : reasoning.verdict === "suspicious" ? 5 : 0;
          for (const { entity, normalizedVal, entityRef, existingDoc } of entityDocs) {
            if (existingDoc.exists) {
              const existing = existingDoc.data()!;
              transaction.update(entityRef, {
                scan_count: (existing.scan_count || 0) + 1,
                risk_score: Math.min(100, (existing.risk_score || 0) + riskIncrement),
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
      });

      const report = {
        id: scanRef.id,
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
      };
    enforceAppCheck: true,
    cors: true,
  },
  async (req, res) => {
    if (req.method !== "POST") {
      res.status(405).send("Method Not Allowed");
      return;
    }

    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith("Bearer ")) {
      res.status(401).send("Unauthorized");
      return;
    }
    const idToken = authHeader.split("Bearer ")[1];
    let decodedToken;
    try {
      decodedToken = await auth.verifyIdToken(idToken);
    } catch (e) {
      logger.error("Auth verification failed", e);
      res.status(401).send("Unauthorized");
      return;
    }

    res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");
    res.flushHeaders();

    const send = (event: ScanStreamEvent) => {
      res.write(`data: ${JSON.stringify(event)}\n\n`);
      // V2 Cloud Functions runs in express under the hood
      if (typeof (res as any).flush === 'function') {
        (res as any).flush();
      }
    };

    try {
      const body = req.body;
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
      
      const scanRef = db.collection("users").doc(decodedToken.uid).collection("scans").doc();
      const entities = extractEntities(combinedText);

      await db.runTransaction(async (transaction) => {
        // Reads
        const entityDocs = [];
        for (const entity of entities) {
          const normalizedVal = normalizeEntity(entity.type, entity.value);
          const entityRef = db.collection("threat_entities").doc(normalizedVal);
          const existingDoc = await transaction.get(entityRef);
          entityDocs.push({ entity, normalizedVal, entityRef, existingDoc });
        }

        // Writes
        const scanData = {
          user_id: decodedToken.uid,
          input_type: normalized.inputType,
          verdict: reasoning.verdict,
          confidence: reasoning.confidence,
          input_preview: combinedText.slice(0, 4000),
          summary: reasoning.summary,
          recommendation: reasoning.recommendation,
          limitations: reasoning.limitations,
          reasoning: reasoning.reasoning,
          stages: traces,
          model: reasoning.model,
          created_at: new Date().toISOString()
        };
        transaction.set(scanRef, scanData);

        const findings = reasoning.evidence.map((item: any) => {
          const start = combinedText.toLowerCase().indexOf(item.quote.toLowerCase());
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
          const findingRef = scanRef.collection("findings").doc();
          transaction.set(findingRef, finding);
        }

        if (entities.length > 0) {
          const riskIncrement = reasoning.verdict === "fraud" ? 20 : reasoning.verdict === "suspicious" ? 5 : 0;
          for (const { entity, normalizedVal, entityRef, existingDoc } of entityDocs) {
            if (existingDoc.exists) {
              const existing = existingDoc.data()!;
              transaction.update(entityRef, {
                scan_count: (existing.scan_count || 0) + 1,
                risk_score: Math.min(100, (existing.risk_score || 0) + riskIncrement),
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
      });

      const report = {
        id: scanRef.id,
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
      };
      
      send({ type: "report", report });
    } catch (error: any) {
      logger.error("Scan pipeline error:", error);
      send({ type: "error", message: error?.message || "The scan could not be completed." });
    } finally {
      res.end();
    }
  }
);

export const health = onRequest(
  {
    maxInstances: 2,
    region: "us-central1",
    cors: true,
  },
  async (req, res) => {
    const status: any = {
      status: "ok",
      version: "1.0.0",
      timestamp: new Date().toISOString(),
      services: {
        api: "up",
        firestore: "unknown",
        providers: "unknown",
        gemini: "unknown",
      }
    };

    // 1. Check Firestore
    try {
      await db.collection("health_check").limit(1).get();
      status.services.firestore = "up";
    } catch (e) {
      status.services.firestore = "down";
      status.status = "degraded";
    }

    // 2. Providers availability
    try {
      const { registry } = await import("./providers/registry/ProviderRegistry");
      const providerCount = registry.getProvidersFor("domain").length + registry.getProvidersFor("ip").length;
      status.services.providers = providerCount > 0 ? "up" : "down";
    } catch (e) {
      status.services.providers = "error";
    }

    // 3. Gemini Key Check
    if (process.env.GEMINI_API_KEY) {
      status.services.gemini = "configured";
    } else {
      status.services.gemini = "missing_key";
      status.status = "degraded";
    }

    const statusCode = status.status === "ok" ? 200 : 503;
    res.status(statusCode).json(status);
  }
);
