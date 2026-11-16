import type {
  ThreatIndicator,
  RevocationTombstone,
  BundleHistoryRecord,
} from "./feed-types";
import type { IFeedStorage } from "./feed-storage";
import {
  type AuthenticatedIntelligenceManifest,
  createCanonicalManifestString,
  uint8ArrayToHex,
} from "../../lib/detector/manifest";
import { signCanonicalManifest } from "../../lib/detector/signer";
import type { KeywordRecord, TldRecord, TrustedDomainRecord } from "../../lib/detector/types";

// Development/testing default matching "shieldone-root-2026"
export const DEFAULT_ROOT_KEY_ID = "shieldone-root-2026";
export const DEFAULT_ROOT_PRIV_PKCS8_HEX =
  "302e020100300506032b65700422042004881b01cf74aad6a0b8c44511e96ec99c27ac9bd0efe03441b2892e333ea9d3";

export interface FullBundlePayload {
  bundleType: "full";
  sequence: number;
  bundleVersion: string;
  keywords: KeywordRecord[];
  tlds: TldRecord[];
  trustedDomains: TrustedDomainRecord[];
  threatIndicators: ThreatIndicator[];
  tombstones: RevocationTombstone[];
}

export interface DeltaBundlePayload {
  bundleType: "delta";
  baseSequence: number;
  sequence: number;
  bundleVersion: string;
  additions: ThreatIndicator[];
  tombstones: RevocationTombstone[];
}

export type BundlePayload = FullBundlePayload | DeltaBundlePayload;

export interface CompiledBundleResult {
  manifest: AuthenticatedIntelligenceManifest;
  payloadBytes: Uint8Array;
  payloadJson: string;
  payloadData: BundlePayload;
  historyRecord: BundleHistoryRecord;
}

export class BundleCompiler {
  private privateKeyPkcs8Hex?: string;
  private keyId: string;

  constructor(
    private storage: IFeedStorage,
    privateKeyPkcs8Hex?: string,
    keyId: string = DEFAULT_ROOT_KEY_ID
  ) {
    this.keyId = keyId;
    if (privateKeyPkcs8Hex) {
      this.privateKeyPkcs8Hex = privateKeyPkcs8Hex;
    } else if (process.env.SHIELDONE_SIGNING_KEY_PKCS8_HEX) {
      this.privateKeyPkcs8Hex = process.env.SHIELDONE_SIGNING_KEY_PKCS8_HEX;
    } else if (process.env.NODE_ENV === "test") {
      this.privateKeyPkcs8Hex = DEFAULT_ROOT_PRIV_PKCS8_HEX;
    } else {
      this.privateKeyPkcs8Hex = undefined;
    }
  }

  /**
   * Compiles a full authenticated intelligence bundle from active promoted snapshots.
   */
  async compileFullBundle(options?: {
    bundleVersion?: string;
    keywords?: KeywordRecord[];
    tlds?: TldRecord[];
    trustedDomains?: TrustedDomainRecord[];
    expiresInDays?: number;
  }): Promise<CompiledBundleResult> {
    if (!this.privateKeyPkcs8Hex) {
      throw new Error(
        "Cannot sign intelligence bundle: SHIELDONE_SIGNING_KEY_PKCS8_HEX is not configured. Bundles will not be signed with insecure default keys in production."
      );
    }
    const latestHistory = await this.storage.getLatestBundleHistory();
    const nextSequence = latestHistory ? latestHistory.sequence + 1 : 1;

    const bundleVersion =
      options?.bundleVersion ||
      `${new Date().toISOString().substring(0, 10).replace(/-/g, ".")}.${String(nextSequence).padStart(2, "0")}`;

    // 1. Fetch active indicators and active tombstones
    const activeIndicators = await this.storage.getAllActiveIndicators();
    const allTombstones = await this.storage.getTombstones();

    // Filter out revoked indicators (where an unexpired tombstone exists)
    const activeTombstoneLookup = new Set<string>();
    const now = Date.now();
    for (const t of allTombstones) {
      if (!t.reinstated_at && new Date(t.cooldown_expires_at).getTime() > now) {
        activeTombstoneLookup.add(t.indicator_id);
      }
    }

    const unrevokedIndicators = activeIndicators.filter(
      (ind) => !activeTombstoneLookup.has(ind.indicator_id) && ind.is_active && !ind.is_revoked
    );

    const keywords = options?.keywords || [];
    const tlds = options?.tlds || [];
    const trustedDomains = options?.trustedDomains || [];

    const payloadData: FullBundlePayload = {
      bundleType: "full",
      sequence: nextSequence,
      bundleVersion,
      keywords,
      tlds,
      trustedDomains,
      threatIndicators: unrevokedIndicators,
      tombstones: allTombstones,
    };

    const payloadJson = JSON.stringify(payloadData);
    const payloadBytes = new TextEncoder().encode(payloadJson);

    // Compute SHA-256
    const hashBuffer = await globalThis.crypto.subtle.digest(
      "SHA-256",
      payloadBytes as BufferSource
    );
    const sha256Hex = uint8ArrayToHex(new Uint8Array(hashBuffer));

    const compiledAt = new Date().toISOString();
    const expiresInDays = options?.expiresInDays ?? 14;
    const expiresAt = new Date(Date.now() + expiresInDays * 24 * 3600 * 1000).toISOString();

    // Construct canonical manifest
    const manifest: AuthenticatedIntelligenceManifest = {
      manifest_version: 1,
      bundle_version: bundleVersion,
      sequence: nextSequence,
      compiled_at: compiledAt,
      expires_at: expiresAt,
      payload: {
        sha256: sha256Hex,
        size_bytes: payloadBytes.byteLength,
        signature: "",
        algorithm: "Ed25519",
      },
      public_key_id: this.keyId,
      counts: {
        keywords: keywords.length,
        tlds: tlds.length,
        trusted_domains: trustedDomains.length,
        threat_indicators: unrevokedIndicators.length,
      },
    };

    // Sign canonical manifest with Ed25519
    const signatureHex = await signCanonicalManifest(manifest, this.privateKeyPkcs8Hex);
    manifest.payload.signature = signatureHex;

    const historyRecord: BundleHistoryRecord = {
      sequence: nextSequence,
      bundle_version: bundleVersion,
      bundle_type: "full",
      base_sequence: null,
      compiled_at: compiledAt,
      expires_at: expiresAt,
      total_indicators: unrevokedIndicators.length,
      additions_count: unrevokedIndicators.length,
      tombstones_count: allTombstones.length,
      sha256: sha256Hex,
      size_bytes: payloadBytes.byteLength,
      storage_path: `bundles/seq_${nextSequence}_full.json`,
    };

    await this.storage.saveBundleHistory(historyRecord);

    return {
      manifest,
      payloadBytes,
      payloadJson,
      payloadData,
      historyRecord,
    };
  }

  /**
   * Compiles an incremental delta bundle for sequence difference 1.
   *
   * Invariant (Architecture 8.2):
   * Delta bundles enforce base_sequence verification.
   * If base sequence is missing or gap > 1, client falls back to full snapshot.
   */
  async compileDeltaBundle(
    baseSequence: number,
    options?: {
      bundleVersion?: string;
      expiresInDays?: number;
    }
  ): Promise<CompiledBundleResult> {
    if (!this.privateKeyPkcs8Hex) {
      throw new Error(
        "Cannot sign intelligence bundle: SHIELDONE_SIGNING_KEY_PKCS8_HEX is not configured. Bundles will not be signed with insecure default keys in production."
      );
    }
    const baseHistory = await this.storage.getBundleHistory(baseSequence);
    if (!baseHistory) {
      throw new Error(`Base sequence ${baseSequence} not found in bundle history. Full sync required.`);
    }

    const latestHistory = await this.storage.getLatestBundleHistory();
    // If latest sequence is already baseSequence + 1, target is latestHistory.sequence.
    // If latest sequence is baseSequence, next is baseSequence + 1.
    let targetSequence: number;
    if (latestHistory && latestHistory.sequence === baseSequence + 1) {
      targetSequence = latestHistory.sequence;
    } else if (latestHistory && latestHistory.sequence === baseSequence) {
      targetSequence = baseSequence + 1;
    } else if (!latestHistory) {
      targetSequence = baseSequence + 1;
    } else {
      throw new Error(
        `Delta sequence gap too large (base: ${baseSequence}, server: ${latestHistory.sequence}). Client must request full snapshot.`
      );
    }

    const bundleVersion =
      options?.bundleVersion ||
      `${new Date().toISOString().substring(0, 10).replace(/-/g, ".")}.${String(targetSequence).padStart(2, "0")}`;

    // Get current active indicators and tombstones
    const activeIndicators = await this.storage.getAllActiveIndicators();
    const allTombstones = await this.storage.getTombstones();

    // Additions: indicators in current set
    // For incremental step, tombstones created since base sequence
    const baseTimestamp = new Date(baseHistory.compiled_at).getTime();
    const recentTombstones = allTombstones.filter(
      (t) => new Date(t.revoked_at).getTime() >= baseTimestamp
    );

    const payloadData: DeltaBundlePayload = {
      bundleType: "delta",
      baseSequence,
      sequence: targetSequence,
      bundleVersion,
      additions: activeIndicators,
      tombstones: recentTombstones,
    };

    const payloadJson = JSON.stringify(payloadData);
    const payloadBytes = new TextEncoder().encode(payloadJson);

    // Compute SHA-256
    const hashBuffer = await globalThis.crypto.subtle.digest(
      "SHA-256",
      payloadBytes as BufferSource
    );
    const sha256Hex = uint8ArrayToHex(new Uint8Array(hashBuffer));

    const compiledAt = new Date().toISOString();
    const expiresInDays = options?.expiresInDays ?? 14;
    const expiresAt = new Date(Date.now() + expiresInDays * 24 * 3600 * 1000).toISOString();

    const manifest: AuthenticatedIntelligenceManifest = {
      manifest_version: 1,
      bundle_version: bundleVersion,
      sequence: targetSequence,
      compiled_at: compiledAt,
      expires_at: expiresAt,
      payload: {
        sha256: sha256Hex,
        size_bytes: payloadBytes.byteLength,
        signature: "",
        algorithm: "Ed25519",
      },
      public_key_id: this.keyId,
      counts: {
        keywords: 0,
        tlds: 0,
        trusted_domains: 0,
        threat_indicators: activeIndicators.length,
      },
    };

    const signatureHex = await signCanonicalManifest(manifest, this.privateKeyPkcs8Hex);
    manifest.payload.signature = signatureHex;

    const historyRecord: BundleHistoryRecord = {
      sequence: targetSequence,
      bundle_version: bundleVersion,
      bundle_type: "delta",
      base_sequence: baseSequence,
      compiled_at: compiledAt,
      expires_at: expiresAt,
      total_indicators: activeIndicators.length,
      additions_count: activeIndicators.length,
      tombstones_count: recentTombstones.length,
      sha256: sha256Hex,
      size_bytes: payloadBytes.byteLength,
      storage_path: `bundles/seq_${targetSequence}_delta_from_${baseSequence}.json`,
    };

    await this.storage.saveBundleHistory(historyRecord);

    return {
      manifest,
      payloadBytes,
      payloadJson,
      payloadData,
      historyRecord,
    };
  }

  /**
   * Version-Negotiated Client Fallback Evaluator.
   * Implements the Fallback Matrix from Architecture 8.2.
   */
  async evaluateClientRequest(request: {
    clientSequence?: number;
    clientManifestVersion?: number;
    clientSupportsDelta?: boolean;
    ifNoneMatch?: string;
  }): Promise<{
    action: "not_modified" | "serve_delta" | "serve_full";
    reason: string;
    targetSequence?: number;
  }> {
    const latest = await this.storage.getLatestBundleHistory();
    if (!latest) {
      return { action: "serve_full", reason: "No historical bundles exist yet. Serving initial full snapshot." };
    }

    // 1. ETag / If-None-Match check
    if (request.ifNoneMatch && request.ifNoneMatch.replace(/"/g, "") === latest.sha256) {
      return { action: "not_modified", reason: "Client ETag matches latest bundle SHA-256", targetSequence: latest.sequence };
    }

    // 2. Up to date check
    if (request.clientSequence && request.clientSequence === latest.sequence) {
      return { action: "not_modified", reason: "Client sequence matches server sequence", targetSequence: latest.sequence };
    }

    // 3. Incompatible manifest version check
    if (request.clientManifestVersion && request.clientManifestVersion !== 1) {
      return {
        action: "serve_full",
        reason: `Unsupported client manifest version ${request.clientManifestVersion}. Falling back to full snapshot.`,
        targetSequence: latest.sequence,
      };
    }

    // 4. Missing or zero client sequence -> full snapshot
    if (!request.clientSequence || request.clientSequence <= 0) {
      return { action: "serve_full", reason: "Client has no existing sequence. Serving initial full snapshot.", targetSequence: latest.sequence };
    }

    // 5. Sequence continuity check: delta available if sequence diff is exactly 1 and client supports delta
    const sequenceDiff = latest.sequence - request.clientSequence;
    if (sequenceDiff === 1 && request.clientSupportsDelta) {
      return { action: "serve_delta", reason: `Client is at sequence ${request.clientSequence}. Serving delta for sequence ${latest.sequence}.`, targetSequence: latest.sequence };
    }

    // 6. Sequence gap > 1 or delta unsupported -> full snapshot fallback
    return {
      action: "serve_full",
      reason: `Sequence gap (${sequenceDiff} versions) or delta unsupported. Falling back to full snapshot.`,
      targetSequence: latest.sequence,
    };
  }
}
