import { z } from "zod";

export const SCAM_TYPES = [
  "phishing",
  "impersonation",
  "advance_fee",
  "fake_job",
  "lottery",
  "tech_support",
  "romance",
  "investment",
  "courier",
  "custom_duty",
  "kyc",
  "other",
] as const;

export type ScamType = (typeof SCAM_TYPES)[number];
export type ReportStatus = "pending" | "verified" | "rejected" | "duplicate";
export type EntityType = "phone" | "url" | "domain" | "email" | "upi" | "bank_account" | "qr" | "ip";
export type Relationship = "used_with" | "redirects_to" | "hosted_on" | "linked_to";
export type VoteType = "up" | "down";

export interface ThreatReport {
  id: string;
  reporter_id: string;
  scam_type: ScamType;
  title: string;
  description: string;
  evidence_urls: string[];
  phone_numbers: string[];
  email_addresses: string[];
  bank_accounts: string[];
  upi_ids: string[];
  urls: string[];
  region: string | null;
  language: string;
  status: ReportStatus;
  verified_by: string | null;
  verified_at: string | null;
  upvotes: number;
  downvotes: number;
  linked_scan_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface ThreatEntity {
  id: string;
  entity_type: EntityType;
  entity_value: string;
  normalized_value: string;
  risk_score: number;
  first_seen: string;
  last_seen: string;
  report_count: number;
  scan_count: number;
  metadata: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface ThreatEdge {
  id: string;
  source_id: string;
  target_id: string;
  relationship: Relationship;
  confidence: number;
  evidence_report_id: string | null;
  created_at: string;
}

export interface EnrichmentCache {
  id: string;
  entity_id: string;
  provider: string;
  result: Record<string, unknown>;
  fetched_at: string;
  expires_at: string;
}

export interface TrendingThreat {
  id: string;
  scam_type: ScamType;
  title: string;
  description: string | null;
  report_count: number;
  affected_region: string | null;
  severity: "low" | "medium" | "high" | "critical";
  active: boolean;
  first_reported: string;
  last_reported: string;
  created_at: string;
  updated_at: string;
}

export const submitReportSchema = z.object({
  scam_type: z.enum(SCAM_TYPES),
  title: z.string().min(5).max(100),
  description: z.string().min(20).max(2000),
  evidence_urls: z.array(z.string().url()).optional(),
  phone_numbers: z.array(z.string()).optional(),
  email_addresses: z.array(z.string().email()).optional(),
  bank_accounts: z.array(z.string()).optional(),
  upi_ids: z.array(z.string()).optional(),
  urls: z.array(z.string().url()).optional(),
  region: z.string().optional(),
  language: z.string().default("en"),
  linked_scan_id: z.string().uuid().optional(),
});

export type SubmitReportInput = z.infer<typeof submitReportSchema>;
