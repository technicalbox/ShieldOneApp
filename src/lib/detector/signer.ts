import {
  type AuthenticatedIntelligenceManifest,
  createCanonicalManifestString,
  hexToUint8Array,
  uint8ArrayToHex,
} from "./manifest";
import type { KeywordRecord, TldRecord, TrustedDomainRecord } from "./types";

/**
 * Server-side / Build-time Manifest Signing Utility.
 *
 * Computes SHA-256 checksums over payload bytes and signs the canonical
 * manifest string with an authentic Ed25519 private key.
 *
 * IMPORTANT SECURITY INVARIANT:
 * This module is intended for testing, CI/CD, and compilation scripts.
 * Private signing keys must NEVER be bundled into client-facing application code.
 */

export async function signCanonicalManifest(
  manifest: AuthenticatedIntelligenceManifest,
  privateKeyPkcs8Hex: string
): Promise<string> {
  const cryptoSubtle = globalThis.crypto?.subtle;
  if (!cryptoSubtle) {
    throw new Error("Web Crypto SubtleCrypto API is unavailable");
  }

  const privKeyBytes = hexToUint8Array(privateKeyPkcs8Hex);
  const cryptoKey = await cryptoSubtle.importKey(
    "pkcs8",
    privKeyBytes as BufferSource,
    { name: "Ed25519" },
    false,
    ["sign"]
  );

  const canonicalString = createCanonicalManifestString(manifest);
  const dataBytes = new TextEncoder().encode(canonicalString);

  const sigBuffer = await cryptoSubtle.sign(
    { name: "Ed25519" },
    cryptoKey,
    dataBytes as BufferSource
  );

  return uint8ArrayToHex(new Uint8Array(sigBuffer));
}

export async function createSignedBundle(options: {
  bundleVersion: string;
  sequence: number;
  privateKeyPkcs8Hex: string;
  keyId: string;
  payloadData: {
    keywords: KeywordRecord[];
    tlds: TldRecord[];
    trustedDomains: TrustedDomainRecord[];
  };
  compiledAt?: string;
  expiresAt?: string;
}): Promise<{
  manifest: AuthenticatedIntelligenceManifest;
  payloadBytes: Uint8Array;
  payloadData: typeof options.payloadData;
}> {
  const payloadJson = JSON.stringify(options.payloadData);
  const payloadBytes = new TextEncoder().encode(payloadJson);

  // Compute SHA-256 of payload
  const hashBuffer = await globalThis.crypto.subtle.digest("SHA-256", payloadBytes as BufferSource);
  const sha256Hex = uint8ArrayToHex(new Uint8Array(hashBuffer));

  const compiledAt = options.compiledAt || new Date().toISOString();
  const expiresAt =
    options.expiresAt ||
    new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(); // +14 days default

  const manifest: AuthenticatedIntelligenceManifest = {
    manifest_version: 1,
    bundle_version: options.bundleVersion,
    sequence: options.sequence,
    compiled_at: compiledAt,
    expires_at: expiresAt,
    payload: {
      sha256: sha256Hex,
      size_bytes: payloadBytes.byteLength,
      signature: "", // Populated below
      algorithm: "Ed25519",
    },
    public_key_id: options.keyId,
    counts: {
      keywords: options.payloadData.keywords.length,
      tlds: options.payloadData.tlds.length,
      trusted_domains: options.payloadData.trustedDomains.length,
    },
  };

  // Sign canonical manifest
  const signatureHex = await signCanonicalManifest(manifest, options.privateKeyPkcs8Hex);
  manifest.payload.signature = signatureHex;

  return {
    manifest,
    payloadBytes,
    payloadData: options.payloadData,
  };
}
