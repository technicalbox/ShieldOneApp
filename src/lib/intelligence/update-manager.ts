import { clientIntelligenceStore, ClientIntelligenceStore } from "./client-store";
import type { AuthenticatedIntelligenceManifest } from "../detector/manifest";
import type { StoreUpdatePayload } from "./client-store";
import { resolveApiUrl } from "@/lib/platform/api-base";

export type UpdateCheckResult =
  | { updated: true; newSequence: number; bundleVersion: string }
  | { updated: false; reason: "offline" | "up_to_date" | "throttled" | "network_error" | "verification_failed"; error?: string };

export type UpdateManagerOptions = {
  endpointUrl?: string;
  minIntervalMs?: number; // Minimum interval between checks (default: 1 hour)
  store?: ClientIntelligenceStore;
};

/**
 * Update Synchronization Coordinator for ShieldOne Threat Intelligence.
 *
 * Responsibilities:
 * 1. Coordinates periodic background update checks without flooding network.
 * 2. Never downloads on every scan (throttled).
 * 3. Transmits only minimal technical metadata (sequence number and bundle version). Zero PII or scan text.
 * 4. Ensures offline operation and network errors never erase or corrupt the local database.
 */
export class IntelligenceUpdateManager {
  private _store: ClientIntelligenceStore;
  private _endpointUrl: string;
  private _minIntervalMs: number;
  private _lastCheckTimeMs = 0;
  private _isChecking = false;

  constructor(options: UpdateManagerOptions = {}) {
    this._store = options.store || clientIntelligenceStore;
    this._endpointUrl = options.endpointUrl
      ? resolveApiUrl(options.endpointUrl)
      : resolveApiUrl("/api/intelligence/bundle");
    this._minIntervalMs = options.minIntervalMs ?? 60 * 60 * 1000; // 1 hour throttle
  }

  public get lastCheckTimeMs(): number {
    return this._lastCheckTimeMs;
  }

  public get isChecking(): boolean {
    return this._isChecking;
  }

  /**
   * Checks for and installs authenticated intelligence updates.
   */
  public async checkForUpdates(options?: {
    force?: boolean;
    nowMs?: number;
    customFetch?: typeof fetch;
  }): Promise<UpdateCheckResult> {
    const nowMs = options?.nowMs ?? Date.now();

    // 1. Enforce update check throttle unless force is requested
    if (!options?.force && nowMs - this._lastCheckTimeMs < this._minIntervalMs) {
      return { updated: false, reason: "throttled" };
    }

    // 2. Offline check
    const isOffline = typeof navigator !== "undefined" && typeof navigator.onLine === "boolean" && !navigator.onLine;
    if (isOffline) {
      return { updated: false, reason: "offline" };
    }

    if (this._isChecking) {
      return { updated: false, reason: "throttled" };
    }

    this._isChecking = true;
    this._lastCheckTimeMs = nowMs;

    try {
      const fetchFn = options?.customFetch || (typeof fetch !== "undefined" ? fetch : null);
      if (!fetchFn) {
        return { updated: false, reason: "network_error", error: "Fetch API is unavailable" };
      }

      // PRIVACY: Transmit only minimum technical metadata
      const currentMeta = this._store.metadata;
      const headers: Record<string, string> = {
        "x-shieldone-sequence": String(currentMeta.sequence),
        "x-shieldone-bundle": currentMeta.bundle_version,
      };

      const response = await fetchFn(this._endpointUrl, {
        method: "GET",
        headers,
      });

      if (response.status === 304) {
        return { updated: false, reason: "up_to_date" };
      }

      if (!response.ok) {
        return {
          updated: false,
          reason: "network_error",
          error: `Update server returned HTTP ${response.status}`,
        };
      }

      const bundleJson = await response.json();
      const manifest: AuthenticatedIntelligenceManifest = bundleJson.manifest;
      const payloadData: StoreUpdatePayload = bundleJson.payloadData;
      let payloadBytes: Uint8Array;

      if (bundleJson.payloadBase64) {
        const binary = atob(bundleJson.payloadBase64);
        payloadBytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) {
          payloadBytes[i] = binary.charCodeAt(i);
        }
      } else {
        payloadBytes = new TextEncoder().encode(JSON.stringify(payloadData));
      }

      // 3. Staged, authenticated atomic installation
      try {
        await this._store.applyAuthenticatedUpdate(manifest, payloadBytes, payloadData, { nowMs });
      } catch (applyErr: any) {
        // Safe Full Snapshot Fallback:
        // If a delta update fails due to a sequence gap, automatically request the full authoritative snapshot.
        if (applyErr?.message?.includes("Full bundle required") && payloadData.bundleType === "delta") {
          console.info("Delta gap encountered. Requesting full authoritative snapshot bundle...");
          const fullResp = await fetchFn(`${this._endpointUrl}?force_full=true`, {
            method: "GET",
            headers: { "x-shieldone-force-full": "true" },
          });
          if (fullResp.ok) {
            const fullJson = await fullResp.json();
            const fullManifest: AuthenticatedIntelligenceManifest = fullJson.manifest;
            const fullPayloadData: StoreUpdatePayload = fullJson.payloadData;
            let fullBytes: Uint8Array;
            if (fullJson.payloadBase64) {
              const bin = atob(fullJson.payloadBase64);
              fullBytes = new Uint8Array(bin.length);
              for (let i = 0; i < bin.length; i++) fullBytes[i] = bin.charCodeAt(i);
            } else {
              fullBytes = new TextEncoder().encode(JSON.stringify(fullPayloadData));
            }
            await this._store.applyAuthenticatedUpdate(fullManifest, fullBytes, fullPayloadData, { nowMs });
            return {
              updated: true,
              newSequence: fullManifest.sequence,
              bundleVersion: fullManifest.bundle_version,
            };
          }
        }
        throw applyErr;
      }

      return {
        updated: true,
        newSequence: manifest.sequence,
        bundleVersion: manifest.bundle_version,
      };
    } catch (err: any) {
      console.warn("Intelligence update failed; preserving existing local database:", err?.message || err);
      return {
        updated: false,
        reason: "verification_failed",
        error: err instanceof Error ? err.message : String(err),
      };
    } finally {
      this._isChecking = false;
    }
  }
}

export const intelligenceUpdateManager = new IntelligenceUpdateManager();
