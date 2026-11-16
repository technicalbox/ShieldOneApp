export type KeyStatus = "healthy" | "cooling_down" | "exhausted" | "disabled";

export interface KeyRecord {
  key: string;
  status: KeyStatus;
  activeRequests: number;
  fails: number;         // Total fails
  consecutiveFails: number; // For circuit breaker
  lastSuccessAt: number | null;
  lastFailedAt: number | null;
  cooldownUntil: number | null;
  totalRequests: number;
}

export interface MetricPayload {
  maskedKey: string;
  latencyMs: number;
  retries: number;
  model: string;
  result: "Success" | "Failure";
  error?: string;
}

export interface AiRequestOptions {
  model: string;
  maxTokens?: number;
  json?: boolean;
  scanId?: string;
  inputType?: string;
}
