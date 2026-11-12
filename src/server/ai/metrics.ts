import type { MetricPayload } from "./types";

export function logAiMetric(metric: MetricPayload) {
  // In a real production app, this might send to Datadog, Axiom, etc.
  // For now, we log to stdout in a structured JSON format.
  
  const output = {
    timestamp: new Date().toISOString(),
    event: "ai_request_completed",
    ...metric,
  };

  if (metric.result === "Failure") {
    console.error(JSON.stringify(output));
  } else {
    console.log(JSON.stringify(output));
  }
}

export function maskKey(key: string): string {
  if (!key || key.length < 8) return "***";
  return `...${key.slice(-4)}`;
}
