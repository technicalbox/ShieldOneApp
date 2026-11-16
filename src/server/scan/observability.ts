/**
 * Structured server-side diagnostic observability for ShieldOne threat analysis pipeline.
 *
 * Privacy Guarantee:
 * Logs contain only safe technical metadata (stage, status, model, latency, sanitized error code).
 * Raw message text, private communications, full sensitive query tokens, and API secrets
 * are NEVER logged.
 */

export type ScanDiagnosticStage =
  | "cache_lookup"
  | "local_deterministic"
  | "privacy_guard"
  | "community"
  | "external_intel"
  | "decision_engine"
  | "gemini_ocr"
  | "gemini_reasoning"
  | "gemini_fallback"
  | "scan_completed"
  | "scan_failed";

export type ScanDiagnosticStatus =
  | "hit"
  | "miss"
  | "bypassed"
  | "invoked"
  | "success"
  | "fallback"
  | "failed";

export interface ScanDiagnosticEvent {
  scanId?: string;
  inputType: string;
  stage: ScanDiagnosticStage;
  status: ScanDiagnosticStatus;
  model?: string;
  latencyMs?: number;
  errorCategory?: string;
  cached?: boolean;
  verdict?: string;
  details?: Record<string, string | number | boolean>;
}

export function logScanDiagnostic(event: ScanDiagnosticEvent): void {
  const payload = {
    timestamp: new Date().toISOString(),
    event_type: "shieldone_scan_diagnostic",
    scan_id: event.scanId || "unassigned",
    input_type: event.inputType,
    stage: event.stage,
    status: event.status,
    model: event.model || null,
    latency_ms: event.latencyMs ?? null,
    error_category: event.errorCategory || null,
    cached: event.cached ?? false,
    verdict: event.verdict || null,
    details: event.details || {},
  };

  if (event.status === "failed") {
    console.error(JSON.stringify(payload));
  } else {
    console.log(JSON.stringify(payload));
  }
}

