/**
 * Trusted Public Key Keystore & Key Rotation Policy.
 *
 * Implements genuine Ed25519 public key verification for intelligence updates.
 * STRICT SECURITY INVARIANT:
 * - Only trusted public verification keys are embedded in the client.
 * - Private signing keys are NEVER embedded in the client, Android app, or web bundle.
 */

export type KeyStatus = "active" | "revoked" | "deprecated";

export interface TrustedPublicKey {
  keyId: string;
  publicKeyHex: string; // 32-byte Ed25519 public key as 64 hex characters
  description: string;
  status: KeyStatus;
  validFrom: string; // ISO 8601
  validUntil: string; // ISO 8601
}

/**
 * Embedded Public Key Registry for ShieldOne Threat Intelligence Verification.
 */
export const TRUSTED_PUBLIC_KEYS: Record<string, TrustedPublicKey> = {
  // Primary active signing key
  "shieldone-root-2026": {
    keyId: "shieldone-root-2026",
    publicKeyHex: "98cec87cf986126eef1ba269829d4787257dd405eef13f7066f0352d71ce999e",
    description: "ShieldOne Primary Threat Intelligence Signing Key (2026)",
    status: "active",
    validFrom: "2026-01-01T00:00:00Z",
    validUntil: "2028-01-01T00:00:00Z",
  },

  // Disaster recovery and scheduled rotation key
  "shieldone-backup-2026": {
    keyId: "shieldone-backup-2026",
    publicKeyHex: "5ec31932542f8c49bac99ab6b133420361cf6386e8addc01bd7fd6bfa3ecd2f0",
    description: "ShieldOne Disaster Recovery & Rotation Key (2026)",
    status: "active",
    validFrom: "2026-01-01T00:00:00Z",
    validUntil: "2028-01-01T00:00:00Z",
  },

  // Explicitly revoked sample key for security validation
  "shieldone-revoked-sample": {
    keyId: "shieldone-revoked-sample",
    publicKeyHex: "701a3a95142ebb111cacf49e175751c7e39ce69ce8e4c6e696d8578fde2110c8",
    description: "Revoked key for security validation and revocation testing",
    status: "revoked",
    validFrom: "2025-01-01T00:00:00Z",
    validUntil: "2025-06-01T00:00:00Z",
  },
};

/**
 * Retrieves a trusted public key by identifier, verifying it exists in the keystore.
 */
export function getTrustedKey(
  keyId: string,
  keystore: Record<string, TrustedPublicKey> = TRUSTED_PUBLIC_KEYS
): TrustedPublicKey | null {
  const key = keystore[keyId];
  return key || null;
}
