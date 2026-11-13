/**
 * Authenticated Threat Intelligence Update Contract.
 *
 * Implements cryptographic verification for downloaded intelligence updates:
 * - Ed25519 digital signature over canonical metadata (guards against tampering & rogue mirrors).
 * - SHA-256 hash over payload binary (guards against transmission corruption).
 * - Monotonically increasing sequence number (guards against rollback attacks).
 * - Expiration timestamp (guards against stale intelligence replay).
 */

export interface AuthenticatedIntelligenceManifest {
  manifest_version: 1;
  bundle_version: string; // e.g. "2026.11.14.01"
  sequence: number; // Monotonically increasing integer (e.g. 1042)
  compiled_at: string; // ISO 8601
  expires_at: string; // ISO 8601 (e.g. +14 days)
  payload: {
    sha256: string; // SHA-256 of the uncompressed intelligence database/blob
    size_bytes: number;
    signature: string; // Base64url-encoded Ed25519 signature
    algorithm: "Ed25519";
  };
  public_key_id: string; // ID of the official ShieldOne signing key (e.g. "shieldone-root-2026")
  counts: {
    keywords: number;
    tlds: number;
    trusted_domains: number;
    threat_indicators: number;
  };
}

export type ManifestValidationResult =
  | { valid: true }
  | { valid: false; reason: string };

/**
 * Validates manifest freshness, sequence progression, and schema before signature check.
 */
export function validateManifestMetadata(
  manifest: AuthenticatedIntelligenceManifest,
  currentSequence: number,
  nowMs: number = Date.now()
): ManifestValidationResult {
  if (manifest.manifest_version !== 1) {
    return { valid: false, reason: `Unsupported manifest version: ${manifest.manifest_version}` };
  }

  // 1. Rollback protection: sequence must strictly increase
  if (manifest.sequence <= currentSequence) {
    return {
      valid: false,
      reason: `Anti-rollback violation: incoming sequence ${manifest.sequence} <= current ${currentSequence}`,
    };
  }

  // 2. Expiration check: reject expired intelligence bundles
  const expiryMs = new Date(manifest.expires_at).getTime();
  if (isNaN(expiryMs) || nowMs >= expiryMs) {
    return { valid: false, reason: `Bundle is expired (expired at ${manifest.expires_at})` };
  }

  // 3. Payload sanity checks
  if (!manifest.payload.sha256 || manifest.payload.sha256.length !== 64) {
    return { valid: false, reason: "Malformed SHA-256 payload checksum" };
  }

  if (!manifest.payload.signature) {
    return { valid: false, reason: "Missing digital signature" };
  }

  return { valid: true };
}

/**
 * Creates the canonical byte payload for digital signature verification.
 * Guarantees reproducible byte output regardless of JSON key ordering.
 */
export function createCanonicalManifestString(manifest: AuthenticatedIntelligenceManifest): string {
  return [
    `v:${manifest.manifest_version}`,
    `b:${manifest.bundle_version}`,
    `seq:${manifest.sequence}`,
    `compiled:${manifest.compiled_at}`,
    `expires:${manifest.expires_at}`,
    `sha256:${manifest.payload.sha256}`,
    `size:${manifest.payload.size_bytes}`,
    `key:${manifest.public_key_id}`,
  ].join("|");
}
