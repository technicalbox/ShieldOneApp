export type VerificationLevel = "verified" | "probable" | "suspected" | "unknown";

/**
 * Reputation scoring across multiple dimensions, preventing AI hallucinations
 * from automatically verifying a threat.
 */
export interface EntityReputation {
  id: string; // e.g. "url:example.com"
  
  // Dimensions
  providerScore: number;
  communityScore: number;
  localScore: number;
  aiScore: number;
  
  verificationLevel: VerificationLevel;
  
  // Observational telemetry
  firstSeenAt: number;
  lastSeenAt: number;
  scanCount: number;
  dangerousCount: number;
  safeCount: number;
}

/**
 * A stub for the background feedback loop that updates observational memory
 * without blocking the user's scan request.
 */
export function queueObservationalUpdate(reputationUpdate: Partial<EntityReputation>) {
  // In production, this pushes to a Google Cloud Pub/Sub topic or similar queue
  // to asynchronously update the Threat Memory Graph and Analytics without
  // slowing down the main Intelligence Orchestrator.
  console.log(`[Reputation Queue] Queued observational update for: ${reputationUpdate.id}`);
}
