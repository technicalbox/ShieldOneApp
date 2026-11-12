import type { EntityType } from "../../intelligence/types";

export interface ThreatResult {
  provider: string;
  malicious: boolean;
  score: number; // 0-100 risk score
  tags: string[];
  raw_data: Record<string, unknown>;
}

export interface ThreatProvider {
  /** Unique ID of the provider (e.g. 'virustotal') */
  id: string;
  
  /** Display name for the UI */
  name: string;
  
  /** Returns true if this provider can enrich the given entity type */
  supports(type: EntityType): boolean;
  
  /** Enriches the entity value. Throws if API key missing or error occurs. */
  enrich(type: EntityType, value: string): Promise<ThreatResult | null>;
}
