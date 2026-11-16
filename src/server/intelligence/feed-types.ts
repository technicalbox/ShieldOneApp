/**
 * ShieldOne Threat Feed Manager — Core Interfaces & Types (Stage 2.6.1)
 *
 * Implements the data models for:
 * 1. Feed Registry & Health Records
 * 2. Distributed Locks with Fencing Generations
 * 3. Feed Checkpoints
 * 4. Staged Snapshots & Staged Records
 * 5. Materialized Threat Indicators (Versioned by snapshot)
 * 6. Indicator Observations (Provenance tracking)
 * 7. Revocation Tombstones (False-positive anti-reintroduction)
 * 8. Bundle History & Vulnerability Intelligence (CISA KEV)
 */

export type FeedCategory = "malware" | "c2" | "phishing" | "scam" | "vulnerability";
export type FeedFormat = "csv" | "json" | "text" | "stix2";
export type FeedHealthStatus = "healthy" | "degraded" | "failing" | "disabled";

export type IndicatorType =
  | "url"
  | "domain"
  | "ip"
  | "keyword"
  | "sha256"
  | "sha1"
  | "md5"
  | "certificate_fingerprint"
  | "ja3_fingerprint";
export type IndicatorSeverity = "low" | "medium" | "high" | "critical";

export type SnapshotStatus = "staging" | "validating" | "validated" | "promoted" | "failed" | "pruned";
export type TombstoneReason = "false_positive" | "remediated" | "legal_order";

/**
 * Registry metadata for a threat intelligence source.
 * Stored in `feed_registry/{feed_id}`.
 */
export interface FeedSource {
  id: string; // e.g. "urlhaus", "threatfox"
  name: string; // e.g. "abuse.ch URLhaus"
  description: string;
  category: FeedCategory;
  format: FeedFormat;
  url: string; // Downstream download endpoint
  homepage_url: string;
  license: string; // e.g. "CC0 1.0 Universal"
  attribution: string;
  upstream_family: string; // Root lineage family (e.g. "abusech")
  update_interval_hours: number;
  reliability_score: number; // Measured precision rate [0.0, 1.0]
  sample_count: number; // Number of audited indicators used to compute reliability
  is_probationary: boolean; // True if sample_count < 100
  enabled: boolean;
  active_snapshot_id: string | null; // Promoted snapshot pointer
  last_attempt_at: string | null; // ISO timestamp
  last_success_at: string | null; // ISO timestamp
  last_etag: string | null;
  last_modified_header: string | null;
  consecutive_failures: number;
  health_status: FeedHealthStatus;
  created_at: string;
  updated_at: string;
}

/**
 * Distributed Lock with Monotonically Increasing Fencing Generation.
 * Stored in `feed_locks/{feed_id}`.
 */
export interface FeedLock {
  feed_id: string;
  locked_by: string; // Worker instance identifier
  lock_generation: number; // Monotonically increasing fencing token
  acquired_at: string; // ISO timestamp
  heartbeat_at: string; // ISO timestamp (renewed periodically)
  expires_at_ms: number; // Epoch milliseconds when lease expires
}

/**
 * Checkpoint record for a staged ingestion run.
 * Stored in `feed_checkpoints/{feed_id}`.
 */
export interface FeedCheckpoint {
  feed_id: string;
  snapshot_id: string; // SHA-256 of downloaded payload
  lock_generation: number; // Fencing token active when checkpoint was saved
  last_processed_line: number;
  records_processed: number;
  updated_at: string;
}

/**
 * Metadata record for an immutable staged feed snapshot.
 * Stored in `feed_snapshots/{snapshot_id}`.
 */
export interface FeedSnapshot {
  snapshot_id: string; // SHA-256 hash of feed payload stream
  feed_id: string;
  created_at: string; // ISO timestamp
  status: SnapshotStatus;
  total_records: number;
  malformed_records: number;
  sha256: string;
  byte_size: number;
  error_message?: string | null;
  promoted_at?: string | null;
  pruned_at?: string | null;
}

/**
 * Raw record staged in an isolated snapshot namespace prior to validation.
 * Stored in `feed_snapshots/{snapshot_id}/staged_records/{source_record_id}`.
 */
export interface StagedRecord {
  source_record_id: string; // Deterministic sha256(feed_id + ":" + snapshot_id + ":" + raw_indicator)
  snapshot_id: string;
  feed_id: string;
  indicator_type: IndicatorType;
  raw_indicator: string;
  lookup_value: string;
  feed_severity: IndicatorSeverity;
  feed_confidence: number; // 0-100
  feed_metadata: Record<string, unknown>;
  staged_at: string; // ISO timestamp
}

/**
 * Canonical threat indicator materialized from a validated snapshot.
 * Read by bundle compilers and detection queries strictly matching `snapshot_id == active_snapshot_id`.
 * Stored in `threat_indicators/{indicator_id}_{snapshot_id}`.
 */
export interface ThreatIndicator {
  indicator_id: string; // Deterministic sha256(type + ":" + lookup_value)
  snapshot_id: string; // Associated promoted snapshot ID
  feed_id: string; // Authoritative root feed source ID (e.g. "urlhaus")
  indicator_type: IndicatorType;
  raw_value: string; // Exact verbatim raw indicator
  lookup_value: string; // Conservative normalized lookup key
  derived_variants: Array<{
    type: "path_variant" | "stripped_analytics" | "subdomain_variant";
    value: string;
    method: string;
  }>;
  unicode_domain?: string | null;
  punycode_domain?: string | null;
  category: FeedCategory;
  severity: IndicatorSeverity;
  confidence_score: number; // 0-100 calculated multi-family score
  primary_family: string; // e.g. "abusech"
  independent_families_count: number;
  observation_count: number;
  known_raw_variants: Array<{
    raw_value: string;
    first_seen: string;
    feed_id: string;
  }>;
  first_seen_at: string;
  last_seen_at: string;
  verification_status: "online" | "accessible" | "unverified";
  verified_at: string | null;
  verification_source: string | null;
  expires_at: string; // TTL expiration epoch
  is_active: boolean;
  is_revoked: boolean;
  revocation_reason?: string | null;
  created_at: string;
  updated_at: string;
}

/**
 * Individual observation sighting tracking provenance.
 * Stored in `indicator_observations/{observation_id}`.
 */
export interface IndicatorObservation {
  observation_id: string; // Deterministic sha256(feed_id + ":" + indicator_id + ":" + snapshot_id)
  indicator_id: string; // Foreign key to ThreatIndicator
  feed_id: string;
  upstream_family: string;
  observed_at: string; // ISO timestamp
  feed_severity: IndicatorSeverity;
  feed_confidence: number;
  source_record_id: string;
  snapshot_id: string;
  raw_snippet: string; // Capped at 1 KB
}

/**
 * Tombstone record for an indicator revoked due to false-positive or remediation.
 * Stored in `revocation_tombstones/{indicator_id}`.
 */
export interface RevocationTombstone {
  indicator_id: string;
  lookup_value: string;
  indicator_type: IndicatorType;
  revoked_at: string; // ISO timestamp
  cooldown_expires_at: string; // ISO timestamp (+90 days default)
  reason: TombstoneReason;
  audit_notes: string;
  reinstated_at: string | null;
  reinstatement_audit: string | null;
}

/**
 * Historical record of published intelligence bundles.
 * Stored in `bundle_history/seq_{sequence}`.
 */
export interface BundleHistoryRecord {
  sequence: number;
  bundle_version: string;
  bundle_type: "full" | "delta";
  base_sequence: number | null;
  compiled_at: string;
  expires_at: string;
  total_indicators: number;
  additions_count: number;
  tombstones_count: number;
  sha256: string;
  size_bytes: number;
  storage_path: string;
}

/**
 * Separate vulnerability intelligence model (CISA KEV).
 * Stored in `vulnerability_catalog/{cve_id}`.
 */
export interface VulnerabilityRecord {
  cve_id: string; // e.g. "CVE-2023-34362"
  vendor_project: string;
  product: string;
  vulnerability_name: string;
  date_added: string;
  short_description: string;
  required_action: string;
  due_date: string;
  known_ransomware_campaign_use: boolean;
  notes?: string;
}

