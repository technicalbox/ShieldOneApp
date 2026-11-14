import {
  type TrustedPublicKey,
  TRUSTED_PUBLIC_KEYS,
  getTrustedKey,
} from "./keys";
import type { KeywordRecord, TldRecord, TrustedDomainRecord } from "./types";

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
    signature: string; // Hex or Base64url-encoded Ed25519 signature
    algorithm: "Ed25519";
  };
  public_key_id: string; // ID of the official ShieldOne signing key (e.g. "shieldone-root-2026")
  counts: {
    keywords: number;
    tlds: number;
    trusted_domains: number;
    threat_indicators?: number;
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
  if (!manifest || typeof manifest !== "object") {
    return { valid: false, reason: "Manifest is missing or not an object" };
  }

  if (manifest.manifest_version !== 1) {
    return { valid: false, reason: `Unsupported manifest version: ${manifest.manifest_version}` };
  }

  // 1. Rollback protection: sequence must strictly increase
  if (typeof manifest.sequence !== "number" || manifest.sequence <= currentSequence) {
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
  if (!manifest.payload || typeof manifest.payload !== "object") {
    return { valid: false, reason: "Missing payload metadata block in manifest" };
  }

  if (manifest.payload.algorithm !== "Ed25519") {
    return { valid: false, reason: `Unsupported signing algorithm: '${manifest.payload.algorithm}'. Only Ed25519 is supported.` };
  }

  if (!manifest.payload.sha256 || manifest.payload.sha256.length !== 64 || !/^[0-9a-fA-F]{64}$/.test(manifest.payload.sha256)) {
    return { valid: false, reason: "Malformed SHA-256 payload checksum (must be 64 hex characters)" };
  }

  if (typeof manifest.payload.size_bytes !== "number" || manifest.payload.size_bytes <= 0) {
    return { valid: false, reason: "Invalid payload byte size in manifest" };
  }

  if (!manifest.payload.signature) {
    return { valid: false, reason: "Missing digital signature" };
  }

  if (!manifest.public_key_id) {
    return { valid: false, reason: "Missing public_key_id in manifest" };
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
    `sha256:${manifest.payload.sha256.toLowerCase()}`,
    `size:${manifest.payload.size_bytes}`,
    `key:${manifest.public_key_id}`,
  ].join("|");
}

/* ------------------------------------------------------------------ */
/* Portable Byte Encoders / Decoders                                   */
/* ------------------------------------------------------------------ */

export function hexToUint8Array(hex: string): Uint8Array {
  const clean = hex.trim();
  const bytes = new Uint8Array(clean.length / 2);
  for (let i = 0; i < clean.length; i += 2) {
    bytes[i / 2] = parseInt(clean.substring(i, i + 2), 16);
  }
  return bytes;
}

export function uint8ArrayToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export function base64ToUint8Array(b64: string): Uint8Array {
  const clean = b64.replace(/-/g, "+").replace(/_/g, "/");
  const pad = clean.length % 4 ? "=".repeat(4 - (clean.length % 4)) : "";
  const binary = atob(clean + pad);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function decodeSignature(sigStr: string): Uint8Array | null {
  try {
    const clean = sigStr.trim();
    if (clean.length === 128 && /^[0-9a-fA-F]{128}$/.test(clean)) {
      return hexToUint8Array(clean);
    }
    return base64ToUint8Array(clean);
  } catch {
    return null;
  }
}

/* ------------------------------------------------------------------ */
/* Cryptographic Ed25519 Signature Verification                       */
/* ------------------------------------------------------------------ */

/**
 * Genuine Ed25519 digital signature verification using Web Crypto (SubtleCrypto).
 * Works across Node.js, modern Chromium WebView, and browser contexts.
 */
export async function verifyManifestSignature(
  manifest: AuthenticatedIntelligenceManifest,
  keystore: Record<string, TrustedPublicKey> = TRUSTED_PUBLIC_KEYS,
  nowMs: number = Date.now()
): Promise<{ valid: true } | { valid: false; reason: string }> {
  // 1. Look up key in trusted keystore
  const keyRecord = getTrustedKey(manifest.public_key_id, keystore);
  if (!keyRecord) {
    return { valid: false, reason: `Unknown signing key identifier: '${manifest.public_key_id}'` };
  }

  // 2. Reject revoked keys
  if (keyRecord.status === "revoked") {
    return { valid: false, reason: `Signing key '${manifest.public_key_id}' has been revoked` };
  }

  // 3. Reject expired or not-yet-valid keys
  const validUntilMs = new Date(keyRecord.validUntil).getTime();
  if (nowMs > validUntilMs) {
    return { valid: false, reason: `Signing key '${manifest.public_key_id}' expired on ${keyRecord.validUntil}` };
  }

  const validFromMs = new Date(keyRecord.validFrom).getTime();
  if (nowMs < validFromMs) {
    return { valid: false, reason: `Signing key '${manifest.public_key_id}' is not yet valid (valid from ${keyRecord.validFrom})` };
  }

  // 4. Reconstruct canonical manifest bytes
  const canonicalString = createCanonicalManifestString(manifest);
  const dataBytes = new TextEncoder().encode(canonicalString);

  // 5. Decode signature bytes (64 bytes for Ed25519)
  const sigBytes = decodeSignature(manifest.payload.signature);
  if (!sigBytes || sigBytes.length !== 64) {
    return { valid: false, reason: `Malformed Ed25519 signature: expected 64 bytes, got ${sigBytes?.length || 0}` };
  }

  // 6. Decode public key bytes (32 bytes for Ed25519)
  const pubBytes = hexToUint8Array(keyRecord.publicKeyHex);
  if (pubBytes.length !== 32) {
    return { valid: false, reason: `Malformed public key for '${manifest.public_key_id}': expected 32 bytes` };
  }

  // 7. Verify using Web Crypto
  try {
    const cryptoSubtle = globalThis.crypto?.subtle;
    if (!cryptoSubtle) {
      return { valid: false, reason: "Web Crypto SubtleCrypto API is unavailable in this environment" };
    }

    const cryptoKey = await cryptoSubtle.importKey(
      "raw",
      pubBytes as BufferSource,
      { name: "Ed25519" },
      false,
      ["verify"]
    );

    const isMatch = await cryptoSubtle.verify(
      { name: "Ed25519" },
      cryptoKey,
      sigBytes as BufferSource,
      dataBytes as BufferSource
    );

    if (!isMatch) {
      return { valid: false, reason: "Cryptographic signature verification failed: signature does not match canonical manifest" };
    }

    return { valid: true };
  } catch (err: any) {
    return { valid: false, reason: `Ed25519 signature verification error: ${err.message || String(err)}` };
  }
}

/* ------------------------------------------------------------------ */
/* Binary Payload Integrity Verification                              */
/* ------------------------------------------------------------------ */

/**
 * Validates payload binary hash, size, record counts, and checks for malformed/duplicate entries.
 */
export async function verifyPayloadIntegrity(
  payloadBytes: Uint8Array,
  manifest: AuthenticatedIntelligenceManifest,
  payloadData: {
    keywords?: KeywordRecord[];
    tlds?: TldRecord[];
    trustedDomains?: TrustedDomainRecord[];
    threatIndicators?: unknown[];
  }
): Promise<{ valid: true } | { valid: false; reason: string }> {
  // 1. Exact byte size check
  if (payloadBytes.byteLength !== manifest.payload.size_bytes) {
    return {
      valid: false,
      reason: `Payload byte size mismatch: expected ${manifest.payload.size_bytes} bytes, received ${payloadBytes.byteLength} bytes`,
    };
  }

  // 2. Exact SHA-256 hash check using Web Crypto
  const hashBuffer = await globalThis.crypto.subtle.digest("SHA-256", payloadBytes as BufferSource);
  const computedHashHex = uint8ArrayToHex(new Uint8Array(hashBuffer));

  if (computedHashHex.toLowerCase() !== manifest.payload.sha256.toLowerCase()) {
    return {
      valid: false,
      reason: `Payload SHA-256 checksum mismatch: expected ${manifest.payload.sha256}, computed ${computedHashHex}`,
    };
  }

  // 3. Exact record counts check
  const keywordCount = payloadData.keywords?.length || 0;
  const tldCount = payloadData.tlds?.length || 0;
  const domainCount = payloadData.trustedDomains?.length || 0;
  const threatCount = payloadData.threatIndicators?.length || 0;

  if (
    keywordCount !== manifest.counts.keywords ||
    tldCount !== manifest.counts.tlds ||
    domainCount !== manifest.counts.trusted_domains ||
    (manifest.counts.threat_indicators !== undefined && threatCount !== manifest.counts.threat_indicators)
  ) {
    return {
      valid: false,
      reason: `Record count mismatch: manifest declares (${manifest.counts.keywords} keywords, ${manifest.counts.tlds} TLDs, ${manifest.counts.trusted_domains} domains, ${manifest.counts.threat_indicators ?? 0} threat indicators), but payload contains (${keywordCount} keywords, ${tldCount} TLDs, ${domainCount} domains, ${threatCount} threat indicators)`,
    };
  }

  // 4. Duplicate and malformed indicators check
  const seenKeywords = new Set<string>();
  for (const kw of payloadData.keywords || []) {
    if (!kw || typeof kw.keyword !== "string" || kw.keyword.trim().length === 0) {
      return { valid: false, reason: `Malformed keyword record: ${JSON.stringify(kw)}` };
    }
    const key = kw.keyword.toLowerCase().trim();
    if (seenKeywords.has(key)) {
      return { valid: false, reason: `Duplicate keyword indicator in update bundle: '${kw.keyword}'` };
    }
    seenKeywords.add(key);
  }

  const seenTlds = new Set<string>();
  for (const t of payloadData.tlds || []) {
    if (!t || typeof t.tld !== "string" || !t.tld.startsWith(".")) {
      return { valid: false, reason: `Malformed TLD record: ${JSON.stringify(t)}` };
    }
    const key = t.tld.toLowerCase().trim();
    if (seenTlds.has(key)) {
      return { valid: false, reason: `Duplicate TLD indicator in update bundle: '${t.tld}'` };
    }
    seenTlds.add(key);
  }

  const seenDomains = new Set<string>();
  for (const d of payloadData.trustedDomains || []) {
    if (!d || typeof d.domain !== "string" || d.domain.trim().length === 0) {
      return { valid: false, reason: `Malformed trusted domain record: ${JSON.stringify(d)}` };
    }
    const key = d.domain.toLowerCase().trim();
    if (seenDomains.has(key)) {
      return { valid: false, reason: `Duplicate trusted domain in update bundle: '${d.domain}'` };
    }
    seenDomains.add(key);
  }

  return { valid: true };
}
