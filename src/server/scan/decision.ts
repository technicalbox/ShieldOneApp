import type { IndicatorOutput, CommunityOutput } from "./types";
import type { EnrichmentOutput } from "./stages";

export type DecisionResult = {
  shouldContinue: boolean; // if true, invoke Gemini
  verdict?: "safe" | "spam" | "fraud" | "phishing" | "malware";
  verdictLabel?: string;
  confidence?: number;
  reasoning?: any[];
  evidence?: any[];
  summary?: string;
};

export function runDecisionEngineStage(
  indicators: IndicatorOutput,
  community: CommunityOutput,
  enrichment: EnrichmentOutput
): DecisionResult {
  const evidence: any[] = [];
  const reasoning: any[] = [];
  
  // 1. Community / Threat Memory Check
  if (community.matches && community.matches.length > 0) {
    reasoning.push({ step: "Threat Memory", detail: "Found identical or highly similar verified threats in community database." });
    evidence.push({
      quote: "Community DB",
      tactic: "confirmed",
      explanation: "This entity is a known threat.",
      severity: "critical",
      kind: "confirmed"
    });
    
    return {
      shouldContinue: false,
      verdict: "fraud",
      verdictLabel: "Known Threat",
      confidence: 99,
      reasoning,
      evidence,
      summary: "This matches a known threat in our verified threat memory. Do not interact."
    };
  }

  // 2. External Providers Check (VirusTotal, etc.)
  if (enrichment.performed && enrichment.results) {
    let providerMalicious = false;
    let providerSafe = false;
    
    for (const [entity, data] of Object.entries(enrichment.results)) {
      for (const [providerName, result] of Object.entries(data)) {
        if (result.malicious) {
          providerMalicious = true;
          evidence.push({
            quote: entity,
            tactic: providerName,
            explanation: `Flagged as malicious by ${providerName}`,
            severity: "critical",
            kind: "confirmed"
          });
        }
      }
    }
    
    if (providerMalicious) {
      reasoning.push({ step: "Provider Check", detail: "External threat intelligence confirmed malicious activity." });
      return {
        shouldContinue: false,
        verdict: "malware",
        verdictLabel: "Confirmed Malicious",
        confidence: 99,
        reasoning,
        evidence,
        summary: "This content contains links or entities confirmed as malicious by external security providers."
      };
    }
  }

  // 3. Regex & Local DB Intelligence Rules
  let criticalCount = 0;
  let highCount = 0;
  
  for (const ind of indicators.indicators) {
    if (ind.severity === "critical") criticalCount++;
    if (ind.severity === "high") highCount++;
    
    evidence.push({
      quote: ind.matches[0] || ind.label,
      tactic: ind.kind,
      explanation: ind.detail,
      severity: ind.severity,
      kind: ind.kind
    });
  }
  
  // Rule Engine: Bank + OTP + Urgent etc...
  // A simplistic version: If multiple critical/high indicators trigger, it's definitively bad.
  if (criticalCount >= 1 || highCount >= 2) {
    reasoning.push({ step: "Rule Engine", detail: "Multiple high-risk context rules triggered." });
    return {
      shouldContinue: false,
      verdict: "phishing",
      verdictLabel: "High Risk Pattern",
      confidence: 95,
      reasoning,
      evidence,
      summary: "This message exhibits multiple high-risk indicators commonly used in phishing attacks."
    };
  }
  
  // 4. Safe Default
  if (indicators.pressure === 0 && (!enrichment.performed || Object.keys(enrichment.results).length === 0)) {
    reasoning.push({ step: "Heuristics", detail: "No suspicious language, links, or patterns detected." });
    return {
      shouldContinue: false, // Too simple to bother Gemini
      verdict: "safe",
      verdictLabel: "Safe",
      confidence: 90,
      reasoning,
      evidence,
      summary: "No known threat indicators or suspicious language found. However, always exercise normal caution."
    };
  }

  // Ambiguous case -> Needs Gemini
  return { shouldContinue: true };
}
