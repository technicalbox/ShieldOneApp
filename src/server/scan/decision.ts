import type { IndicatorOutput, CommunityOutput } from "./types";
import type { EnrichmentOutput } from "./stages";
import { checkTrustedDomain } from "../intelligence/db";
import {
  evaluateUrlSecurity as evaluateUrlSecurityCore,
  runDeterministicDecision,
  type IntelligenceLookup,
  type DecisionResult,
  type ScanContext,
  type UrlSecurityCheck,
} from "../../lib/detector";

export type { DecisionResult, ScanContext, UrlSecurityCheck };

const serverLookup: IntelligenceLookup = {
  findKeywords: () => [],
  checkTld: () => null,
  checkTrustedDomain: (host: string) => checkTrustedDomain(host),
};

/**
 * Validates whether a URL safely belongs to a trusted domain.
 * Ensures open redirects, dangerous file paths, and credential-harvesting paths
 * on user-hosted platforms do not automatically pass as safe.
 */
export function evaluateUrlSecurity(rawUrl: string): UrlSecurityCheck {
  return evaluateUrlSecurityCore(rawUrl, serverLookup);
}

export function runDecisionEngineStage(
  indicators: IndicatorOutput,
  community: CommunityOutput,
  enrichment: EnrichmentOutput,
  context?: ScanContext
): DecisionResult {
  return runDeterministicDecision(indicators, community, enrichment, context, serverLookup);
}
