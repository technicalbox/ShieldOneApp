# ShieldOne Architecture

## Philosophy: Local-First Intelligence

ShieldOne is a **Local-First Intelligence** platform. 

Detection is performed using local knowledge, deterministic analysis, and threat intelligence *whenever possible*. AI is reserved for semantic reasoning, explanation, and resolving uncertainty—not as the primary detection mechanism.

This simple principle ensures the architecture remains fast, cost-efficient, resilient, and highly scalable.

## The Intelligence Pyramid & Priority Order

Every scan progresses through increasingly expensive stages. Each stage attempts to reach a confident verdict before escalating to the next.

1. **Normalization & Compression**: Sanitize inputs to maximize cache hit rates and minimize tokens.
2. **Duplicate Cache**: In-memory coalescing of concurrent identical requests.
3. **Verified Threat Memory**: Have we confirmed this exact threat before via OSINT or community? If so, return immediately.
4. **Community Intelligence**: Do we have verified reports from the community?
5. **Deterministic Rule Engine**: RegEx, TLD heuristics, known bad patterns.
6. **External Threat Intelligence Providers**: VirusTotal, AbuseIPDB, SafeBrowsing.
7. **Gemini AI**: The final reasoning engine.

Gemini is literally the top of the pyramid. It is invoked *only* when deterministic analysis and threat intelligence cannot produce a sufficiently confident verdict.

## Intelligence Orchestrator

The pipeline is governed by an **Intelligence Orchestrator**. Instead of hardcoding a sequential run of all stages, each stage is evaluated and returns a `StageVerdict`:
```typescript
interface StageVerdict {
  confidence: number;
  verdict: "safe" | "suspicious" | "fraud" | "unknown";
  reasoning: string;
  decision: "STOP" | "CONTINUE" | "ESCALATE";
}
```
If a stage yields `STOP`, the pipeline short-circuits. `ESCALATE` immediately jumps to Gemini.
Every decision made by ShieldOne must be explainable. The Orchestrator records *why* every stage was executed, skipped, or escalated, and this chain becomes part of the final Explainability Report.

## Two-Tier Threat Memory

To prevent AI hallucinations or mass scans from polluting the database, memory is strictly segmented:
1. **Verified Threat Memory (Trusted)**: Updated *only* via VirusTotal, SafeBrowsing, AbuseIPDB, verified Community Reports, or manual Admin validation. The Orchestrator trusts this first.
2. **Observational Memory (Unverified)**: Stores scan counts, AI confidences, and general observations. Used as contextual signals, but never trusted as verified ground truth automatically.

Reputation is scored dynamically across multiple dimensions (Provider, Community, Local, AI) and categorized by Verification Level (`verified`, `probable`, `suspected`, `unknown`).

## Background Feedback Loop
Scans never mutate trusted knowledge bases synchronously. Results are queued, validated, and processed in the background to update Observational Memory and Analytics without blocking the user response.

> **Status**: Architecture frozen. Future iterations will focus strictly on testing, benchmarking, security, performance, and UI polish.
