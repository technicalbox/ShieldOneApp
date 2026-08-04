import { createFileRoute } from "@tanstack/react-router";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { checkRateLimit } from "@/lib/rate-limit";
import { GatewayError } from "@/lib/scan/ai.server";
import {
  runCommunityStage,
  runEnrichmentStage,
  runIndicatorStage,
  runInputStage,
  runLanguageStage,
} from "@/lib/scan/stages.server";
import { extractEntities, normalizeEntity } from "@/lib/intelligence/search";
import {
  runOcrStage,
  runReasoningStage,
  runRecommendationStage,
} from "@/lib/scan/reasoning.server";
import {
  scanRequestSchema,
  type ScanReport,
  type ScanStreamEvent,
  type StageId,
  type StageTrace,
} from "@/lib/scan/types";

/**
 * Live scan pipeline as a Server-Sent Events stream, so the UI can show each
 * stage as it genuinely completes rather than animating a guess.
 */
export const Route = createFileRoute("/api/scan/stream")({
  server: {
    handlers: {
      POST: async ({ request }) => handleScanStream(request),
    },
  },
});

const STAGE_LABEL: Record<StageId, string> = {
  input: "Input",
  ocr: "OCR",
  language: "Language",
  indicators: "Threat indicators",
  community: "Community match",
  enrichment: "External intelligence",
  reasoning: "AI reasoning",
  recommendation: "Recommendation",
};

function userClient(token: string) {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("Backend is not configured.");
  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        headers.set("apikey", key);
        headers.set("Authorization", `Bearer ${token}`);
        return fetch(input, { ...init, headers });
      },
    },
  });
}

async function handleScanStream(request: Request): Promise<Response> {
  const authHeader = request.headers.get("authorization") ?? "";
  const token = authHeader.toLowerCase().startsWith("bearer ")
    ? authHeader.slice(7).trim()
    : "";
  if (!token) return new Response("Unauthorized", { status: 401 });

  const supabase = userClient(token);
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser(token);
  if (userError || !user) return new Response("Unauthorized", { status: 401 });

  const rateLimit = checkRateLimit(user.id, { max: 10, windowMs: 60 * 1000 });
  if (!rateLimit.success) {
    return new Response(
      "You have reached the scan limit (10 per minute). Please wait a moment and try again.",
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return new Response("Invalid body", { status: 400 });
  }
  const parsed = scanRequestSchema.safeParse(body);
  if (!parsed.success) return new Response("Invalid scan request", { status: 400 });
  const scanRequest = parsed.data;

  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const traces: StageTrace[] = [];

      const send = (event: ScanStreamEvent) => {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`));
      };

      const emit = (
        id: StageId,
        status: StageTrace["status"],
        headline: string,
        facts: string[],
        durationMs: number,
      ) => {
        const trace: StageTrace = {
          id,
          label: STAGE_LABEL[id],
          status,
          headline,
          durationMs,
          facts,
        };
        traces.push(trace);
        send({ type: "stage", stage: trace });
      };

      const timed = async <T>(fn: () => Promise<T> | T): Promise<[T, number]> => {
        const started = Date.now();
        const value = await fn();
        return [value, Date.now() - started];
      };

      try {
        /* input */
        const [normalized, inputMs] = await timed(() => runInputStage(scanRequest));
        emit(
          "input",
          "done",
          `${normalized.inputType} input accepted`,
          [
            `${normalized.characters} characters of text`,
            normalized.url ? `Link: ${normalized.url}` : "No link submitted",
          ],
          inputMs,
        );

        /* ocr */
        const [ocr, ocrMs] = await timed(() =>
          runOcrStage({
            imageDataUrl: scanRequest.imageDataUrl ?? null,
            inputType: normalized.inputType,
          }),
        );
        emit(
          "ocr",
          ocr.performed ? "done" : "skipped",
          ocr.performed ? "Text read from the image" : "Nothing to read",
          [ocr.note],
          ocrMs,
        );

        const combinedText = [normalized.text, ocr.extractedText ?? ""]
          .filter(Boolean)
          .join("\n\n");

        /* language */
        const [language, langMs] = await timed(() =>
          runLanguageStage({ text: combinedText }),
        );
        emit(
          "language",
          combinedText ? "done" : "skipped",
          combinedText ? `${language.name} detected` : "No text to analyse",
          [`Script: ${language.script}`, `Detection confidence: ${language.confidence}%`],
          langMs,
        );

        /* indicators */
        const [indicators, indMs] = await timed(() =>
          runIndicatorStage({ text: combinedText, url: normalized.url }),
        );
        emit(
          "indicators",
          "done",
          indicators.indicators.length === 0
            ? "No known fraud patterns matched"
            : `${indicators.indicators.length} pattern${indicators.indicators.length === 1 ? "" : "s"} matched`,
          indicators.indicators.length === 0
            ? ["A clean pattern check is not proof that the message is safe."]
            : indicators.indicators.map((i) => `${i.label} — ${i.kind}`),
          indMs,
        );

        /* community */
        const [community, comMs] = await timed(() =>
          runCommunityStage({ text: combinedText, url: normalized.url }),
        );
        emit(
          "community",
          community.checked ? "done" : "skipped",
          community.checked
            ? `${community.matches.length} community report(s)`
            : "No community data available",
          [community.coverageNote],
          comMs,
        );

        /* enrichment */
        const [enrichment, enrMs] = await timed(() =>
          runEnrichmentStage({ text: combinedText, url: normalized.url }),
        );
        
        const enrichmentFacts = [enrichment.summaryNote];
        if (enrichment.performed) {
          for (const [entity, data] of Object.entries(enrichment.results)) {
            for (const [provider, result] of Object.entries(data)) {
               enrichmentFacts.push(`${entity}: ${result.provider} - ${result.malicious ? 'MALICIOUS' : 'Clean'} (Score: ${result.score})`);
            }
          }
        }

        emit(
          "enrichment",
          enrichment.performed ? "done" : "skipped",
          enrichment.performed 
            ? "External intelligence checked" 
            : "No entities to enrich",
          enrichmentFacts,
          enrMs,
        );

        /* reasoning */
        const [reasoning, reaMs] = await timed(() =>
          runReasoningStage({ normalized, ocr, language, indicators, community, enrichment }),
        );
        emit(
          "reasoning",
          "done",
          `${reasoning.verdictLabel} — ${reasoning.confidence}% confidence`,
          reasoning.reasoning.map((step) => step.step),
          reaMs,
        );

        /* recommendation */
        const [recommendation, recMs] = await timed(() =>
          runRecommendationStage({ reasoning }),
        );
        emit("recommendation", "done", recommendation.primary, [
          recommendation.uncertaintyNote,
        ], recMs);

        /* persist */
        const inputText = combinedText;
        let scanId: string | null = null;
        const { data: inserted, error: insertError } = await supabase
          .from("scans")
          .insert({
            user_id: user.id,
            input_type: normalized.inputType,
            verdict: reasoning.verdict,
            confidence: reasoning.confidence,
            input_preview: inputText.slice(0, 4000),
            summary: reasoning.summary,
            recommendation: reasoning.recommendation,
            limitations: reasoning.limitations,
            reasoning: reasoning.reasoning,
            stages: traces,
            model: reasoning.model,
          })
          .select("id, created_at")
          .single();

        if (insertError) {
          console.error("scan insert failed", insertError.message);
        } else if (inserted) {
          scanId = inserted.id;
          const rows = reasoning.evidence.map((item) => {
            const start = inputText.toLowerCase().indexOf(item.quote.toLowerCase());
            return {
              scan_id: inserted.id,
              finding_type: item.kind,
              label: item.tactic,
              severity: item.severity,
              evidence_span: item.quote,
              explanation: item.explanation,
              span_start: start >= 0 ? start : null,
              span_end: start >= 0 ? start + item.quote.length : null,
            };
          });
          if (rows.length > 0) {
            const { error: findingsError } = await supabase.from("scan_findings").insert(rows);
            if (findingsError) console.error("findings insert failed", findingsError.message);
          }

          // Threat Memory Engine: Assimilate scan entities
          try {
            const entities = extractEntities(inputText);
            if (entities.length > 0) {
              // We only increase risk score if the scan was suspicious or fraud
              const riskIncrement = reasoning.verdict === "fraud" ? 20 : reasoning.verdict === "suspicious" ? 5 : 0;
              
              for (const entity of entities) {
                const normalized = normalizeEntity(entity.type, entity.value);
                
                // Fetch existing to increment or create new
                const { data: existing } = await supabase
                  .from("threat_entities")
                  .select("id, risk_score, scan_count")
                  .eq("normalized_value", normalized)
                  .single();

                if (existing) {
                  await supabase.from("threat_entities").update({
                    scan_count: existing.scan_count + 1,
                    risk_score: Math.min(100, existing.risk_score + riskIncrement),
                    last_seen: new Date().toISOString()
                  }).eq("id", existing.id);
                } else {
                  await supabase.from("threat_entities").insert({
                    entity_type: entity.type,
                    entity_value: entity.value,
                    normalized_value: normalized,
                    risk_score: riskIncrement,
                    scan_count: 1
                  });
                }
              }
            }
          } catch (memErr) {
            console.error("Threat memory assimilation failed", memErr);
          }
        }

        const report: ScanReport = {
          id: scanId,
          inputType: normalized.inputType,
          inputText,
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
          createdAt: inserted?.created_at ?? new Date().toISOString(),
        };
        send({ type: "report", report });
      } catch (error) {
        const message =
          error instanceof GatewayError
            ? error.message
            : error instanceof Error
              ? error.message
              : "The scan could not be completed.";
        console.error("scan pipeline failed", error);
        send({ type: "error", message });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "content-type": "text/event-stream; charset=utf-8",
      "cache-control": "no-cache, no-transform",
      connection: "keep-alive",
    },
  });
}
