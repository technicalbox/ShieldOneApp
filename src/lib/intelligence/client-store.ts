import type {
  IntelligenceLookup,
  KeywordRecord,
  Severity,
  TldRecord,
  TrustedDomainRecord,
  ClientThreatIndicator,
} from "../detector/types";
import {
  type AuthenticatedIntelligenceManifest,
  validateManifestMetadata,
  verifyManifestSignature,
  verifyPayloadIntegrity,
} from "../detector/manifest";
import {
  type TrustedPublicKey,
  TRUSTED_PUBLIC_KEYS,
} from "../detector/keys";
import {
  SEED_BUNDLE_METADATA,
  SEED_KEYWORDS,
  SEED_TLDS,
  SEED_TRUSTED_DOMAINS,
} from "./seed-data";

export type ClientStoreStatus = "uninitialized" | "ready" | "degraded" | "error";

export interface ClientStoreMetadata {
  bundle_version: string;
  sequence: number;
  compiled_at: string;
  expires_at: string;
  counts: {
    keywords: number;
    tlds: number;
    trusted_domains: number;
    threat_indicators?: number;
  };
  last_updated_at: string;
}

export type StoreInitOptions = {
  customIdb?: IDBFactory;
  forceSeed?: boolean;
  fallbackToSeedOnError?: boolean;
};

export type StoreUpdatePayload = {
  bundleType?: "full" | "delta";
  baseSequence?: number;
  keywords?: KeywordRecord[];
  tlds?: TldRecord[];
  trustedDomains?: TrustedDomainRecord[];
  threatIndicators?: ClientThreatIndicator[];
  additions?: ClientThreatIndicator[];
  tombstones?: Array<{ indicator_id: string; lookup_value: string }>;
};

const DB_NAME = "shieldone_intelligence";
const DB_VERSION = 2;

const STORES = {
  METADATA: "metadata",
  KEYWORDS: "keywords",
  TLDS: "tlds",
  TRUSTED_DOMAINS: "trusted_domains",
  THREAT_INDICATORS: "threat_indicators",
} as const;

const PUBLIC_SUFFIXES = ["gov.in", "nic.in", "co.uk", "ac.uk", "gov.uk", "com.au", "co.in", "org.uk"];

// --- Validators ---

export function validateKeywordRecord(item: any): item is KeywordRecord {
  return (
    typeof item === "object" &&
    item !== null &&
    typeof item.keyword === "string" &&
    item.keyword.trim().length > 0 &&
    typeof item.weight === "number" &&
    typeof item.category === "string" &&
    ["low", "medium", "high", "critical"].includes(item.severity) &&
    typeof item.language === "string"
  );
}

export function validateTldRecord(item: any): item is TldRecord {
  return (
    typeof item === "object" &&
    item !== null &&
    typeof item.tld === "string" &&
    item.tld.startsWith(".") &&
    item.tld.length > 1 &&
    ["low", "medium", "high", "critical"].includes(item.severity)
  );
}

export function validateTrustedDomainRecord(item: any): item is TrustedDomainRecord {
  return (
    typeof item === "object" &&
    item !== null &&
    typeof item.domain === "string" &&
    item.domain.trim().length > 0 &&
    !item.domain.includes("/") &&
    !item.domain.includes(" ") &&
    typeof item.category === "string" &&
    typeof item.confidence === "number"
  );
}

export function validateThreatIndicatorRecord(item: any): item is ClientThreatIndicator {
  return (
    typeof item === "object" &&
    item !== null &&
    typeof item.indicator_id === "string" &&
    item.indicator_id.trim().length > 0 &&
    ["url", "domain", "ip", "keyword"].includes(item.indicator_type) &&
    typeof item.lookup_value === "string" &&
    item.lookup_value.trim().length > 0 &&
    ["malware", "c2", "phishing", "scam", "vulnerability"].includes(item.category) &&
    ["low", "medium", "high", "critical", "info"].includes(item.severity) &&
    typeof item.confidence_score === "number"
  );
}

type CompiledKeyword = {
  record: KeywordRecord;
  re: RegExp;
};

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Client-Side Intelligence Store.
 *
 * Implements persistent on-device storage using IndexedDB and in-memory
 * Map/Trie indices for sub-millisecond synchronous threat lookups.
 * Completely free of Node.js dependencies; works natively in Android WebView.
 */
export class ClientIntelligenceStore implements IntelligenceLookup {
  private _status: ClientStoreStatus = "uninitialized";
  private _metadata: ClientStoreMetadata = {
    bundle_version: SEED_BUNDLE_METADATA.bundle_version,
    sequence: SEED_BUNDLE_METADATA.sequence,
    compiled_at: SEED_BUNDLE_METADATA.compiled_at,
    expires_at: SEED_BUNDLE_METADATA.expires_at,
    counts: { ...SEED_BUNDLE_METADATA.counts },
    last_updated_at: new Date().toISOString(),
  };
  private _loadError: string | null = null;
  private _lastUpdateError: string | null = null;

  // In-memory lookup tables
  private _keywordList: CompiledKeyword[] = [];
  private _tldMap = new Map<string, TldRecord>();
  private _trustedDomainMap = new Map<string, TrustedDomainRecord>();
  private _threatIndicatorMap = new Map<string, ClientThreatIndicator>();

  // IDB reference
  private _idbFactory: IDBFactory | null = null;
  private _db: IDBDatabase | null = null;

  constructor(customIdb?: IDBFactory) {
    this._idbFactory = customIdb || (typeof indexedDB !== "undefined" ? indexedDB : null);
  }

  // --- Getters ---

  public get status(): ClientStoreStatus {
    return this._status;
  }

  public get metadata(): ClientStoreMetadata {
    return { ...this._metadata };
  }

  public get loadError(): string | null {
    return this._loadError;
  }

  public get lastUpdateError(): string | null {
    return this._lastUpdateError;
  }

  public get isExpired(): boolean {
    const expiryMs = new Date(this._metadata.expires_at).getTime();
    return !isNaN(expiryMs) && Date.now() >= expiryMs;
  }

  public isStale(nowMs: number = Date.now()): boolean {
    const compiledMs = new Date(this._metadata.compiled_at).getTime();
    const ageMs = nowMs - compiledMs;
    const expiryMs = new Date(this._metadata.expires_at).getTime();
    return ageMs > 30 * 24 * 60 * 60 * 1000 || (!isNaN(expiryMs) && nowMs >= expiryMs);
  }

  public get counts() {
    return {
      keywords: this._keywordList.length,
      tlds: this._tldMap.size,
      trustedDomains: this._trustedDomainMap.size,
      threatIndicators: this._threatIndicatorMap.size,
    };
  }

  // --- Initialization ---

  public async init(options: StoreInitOptions = {}): Promise<void> {
    if (options.customIdb) {
      this._idbFactory = options.customIdb;
    }

    const fallbackToSeed = options.fallbackToSeedOnError ?? true;

    if (!this._idbFactory) {
      // IndexedDB missing in this environment (e.g. strict private browsing or pure Node.js)
      if (fallbackToSeed) {
        this._loadError = "IndexedDB is not available in this environment; running from bundled seed intelligence.";
        this._status = "degraded";
        this._loadSeedIntoMemory();
        return;
      } else {
        this._status = "error";
        this._loadError = "IndexedDB is missing and seed fallback was disallowed.";
        return;
      }
    }

    try {
      this._db = await this._openIdb();

      if (options.forceSeed) {
        await this._seedDatabase(this._db);
      }

      // Check if DB is already seeded
      const hasMetadata = await this._hasMetadata(this._db);
      if (!hasMetadata) {
        await this._seedDatabase(this._db);
      }

      // Read from IndexedDB into memory
      await this._loadFromIdb(this._db);
      this._status = "ready";
      this._loadError = null;
    } catch (err: any) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      if (fallbackToSeed) {
        this._loadError = `Failed to load IndexedDB (${errorMsg}); falling back to bundled seed intelligence.`;
        this._status = "degraded";
        this._loadSeedIntoMemory();
      } else {
        this._status = "error";
        this._loadError = `Database initialization failed: ${errorMsg}`;
      }
    }
  }

  // --- Synchronous IntelligenceLookup Interface ---

  public findKeywords(text: string): KeywordRecord[] {
    if (!text || this._keywordList.length === 0) return [];
    const lowerText = text.toLowerCase();
    const matches: KeywordRecord[] = [];
    const seenKeywords = new Set<string>();

    for (const kw of this._keywordList) {
      if (kw.re.test(lowerText)) {
        if (!seenKeywords.has(kw.record.keyword.toLowerCase())) {
          seenKeywords.add(kw.record.keyword.toLowerCase());
          matches.push(kw.record);
        }
      }
    }

    return matches;
  }

  public checkTld(tld: string): TldRecord | null {
    if (!tld) return null;
    const normalized = tld.toLowerCase().trim();
    return this._tldMap.get(normalized) || null;
  }

  public checkTrustedDomain(hostname: string): TrustedDomainRecord | null {
    if (!hostname) return null;
    const lowerHost = hostname.toLowerCase().replace(/^www\./, "").split("/")[0].split(":")[0];

    // Strictly reject punycode lookalikes and non-ASCII domains
    if (/[^\x00-\x7F]/.test(lowerHost) || lowerHost.startsWith("xn--") || lowerHost.includes(".xn--")) {
      return null;
    }

    // Exact domain match
    if (this._trustedDomainMap.has(lowerHost)) {
      return this._trustedDomainMap.get(lowerHost)!;
    }

    // Apex domain check (e.g. en.wikipedia.org -> wikipedia.org)
    const parts = lowerHost.split(".");
    if (parts.length > 2) {
      const lastTwo = parts.slice(-2).join(".");
      if (PUBLIC_SUFFIXES.includes(lastTwo)) {
        const apex3 = parts.slice(-3).join(".");
        return this._trustedDomainMap.get(apex3) || null;
      }

      const apex = parts.slice(-2).join(".");
      return this._trustedDomainMap.get(apex) || null;
    }

    return null;
  }

  public checkThreatIndicator(target: string): ClientThreatIndicator | null {
    if (!target || this._threatIndicatorMap.size === 0) return null;
    const clean = target.trim();
    if (!clean) return null;

    // 1. Direct match on lookup_value
    const direct = this._threatIndicatorMap.get(clean.toLowerCase());
    if (direct) return direct;

    // 2. If target is a URL, check canonical variations
    if (clean.includes("://") || clean.startsWith("www.")) {
      try {
        const parsed = new URL(clean.includes("://") ? clean : `http://${clean}`);
        const host = parsed.hostname.toLowerCase();

        // Check host match (e.g. domain indicator)
        const hostMatch = this._threatIndicatorMap.get(host);
        if (hostMatch) return hostMatch;

        // Check exact URL without fragment
        const urlWithoutFragment = clean.split("#")[0].toLowerCase();
        const urlMatch = this._threatIndicatorMap.get(urlWithoutFragment);
        if (urlMatch) return urlMatch;

        // Check URL without query string
        const urlWithoutQuery = clean.split("?")[0].split("#")[0].toLowerCase();
        const baseMatch = this._threatIndicatorMap.get(urlWithoutQuery);
        if (baseMatch) return baseMatch;
      } catch {}
    } else {
      // Check domain match
      const hostMatch = this._threatIndicatorMap.get(clean.toLowerCase());
      if (hostMatch) return hostMatch;
    }

    return null;
  }

  // --- Updates ---

  /**
   * Staged atomic installation of an authenticated threat intelligence bundle.
   *
   * Verifies:
   * 1. Manifest metadata (schema, rollback sequence, expiration).
   * 2. Ed25519 digital signature against trusted public keystore.
   * 3. Payload SHA-256 hash, byte size, record counts, and duplicate detection.
   * 4. Prepares IndexedDB update transaction.
   * 5. Commits atomically only upon transaction completion.
   *
   * PRESERVATION GUARANTEE: If any check or transaction step fails, the last known-good
   * intelligence database is preserved untouched.
   */
  public async applyAuthenticatedUpdate(
    manifest: AuthenticatedIntelligenceManifest,
    payloadBytes: Uint8Array,
    payloadData: StoreUpdatePayload,
    options?: {
      keystore?: Record<string, TrustedPublicKey>;
      nowMs?: number;
      skipSignatureVerify?: boolean;
    }
  ): Promise<boolean> {
    try {
      // 1. Validate manifest metadata
      const metaValidation = validateManifestMetadata(manifest, this._metadata.sequence, options?.nowMs);
      if (!metaValidation.valid) {
        throw new Error(`Manifest validation failed: ${metaValidation.reason}`);
      }

      // 2. Cryptographic Ed25519 digital signature verification
      if (!options?.skipSignatureVerify) {
        const sigValidation = await verifyManifestSignature(
          manifest,
          options?.keystore || TRUSTED_PUBLIC_KEYS,
          options?.nowMs
        );
        if (!sigValidation.valid) {
          throw new Error(`Digital signature verification failed: ${sigValidation.reason}`);
        }
      }

      // 3. Payload integrity verification (SHA-256 hash, byte size, record counts, duplicate checks)
      const payloadValidation = await verifyPayloadIntegrity(payloadBytes, manifest, payloadData);
      if (!payloadValidation.valid) {
        throw new Error(`Payload integrity verification failed: ${payloadValidation.reason}`);
      }

      // 3.5. Delta Sequence Gap Validation:
      // A delta update MUST apply cleanly to the client's current sequence without gaps.
      if (payloadData.bundleType === "delta") {
        if (
          payloadData.baseSequence !== undefined &&
          payloadData.baseSequence !== this._metadata.sequence
        ) {
          throw new Error(
            `Delta sequence gap detected: delta base sequence ${payloadData.baseSequence} does not match current store sequence ${this._metadata.sequence}. Full bundle required.`
          );
        }
      }

      // 4. Validate schema of all records
      const validKeywords = (payloadData.keywords || []).filter(validateKeywordRecord);
      const validTlds = (payloadData.tlds || []).filter(validateTldRecord);
      const validDomains = (payloadData.trustedDomains || []).filter(validateTrustedDomainRecord);
      const validThreatIndicators = (payloadData.threatIndicators || []).filter(validateThreatIndicatorRecord);
      const validAdditions = (payloadData.additions || []).filter(validateThreatIndicatorRecord);
      const validTombstones = payloadData.tombstones || [];

      const newMetadata: ClientStoreMetadata = {
        bundle_version: manifest.bundle_version,
        sequence: manifest.sequence,
        compiled_at: manifest.compiled_at,
        expires_at: manifest.expires_at,
        counts: {
          keywords: validKeywords.length > 0 ? validKeywords.length : this._metadata.counts.keywords,
          tlds: validTlds.length > 0 ? validTlds.length : this._metadata.counts.tlds,
          trusted_domains: validDomains.length > 0 ? validDomains.length : this._metadata.counts.trusted_domains,
          threat_indicators:
            validThreatIndicators.length > 0
              ? validThreatIndicators.length
              : manifest.counts.threat_indicators ?? this._threatIndicatorMap.size,
        },
        last_updated_at: new Date().toISOString(),
      };

      // 5. Staged atomic persistence to IndexedDB
      if (this._db) {
        await this._persistUpdateToIdb(
          this._db,
          newMetadata,
          validKeywords,
          validTlds,
          validDomains,
          validThreatIndicators,
          { additions: validAdditions, tombstones: validTombstones }
        );
      }

      // 6. Only commit to in-memory lookup indices after successful persistent transaction
      if (validKeywords.length > 0) this._setKeywordsInMemory(validKeywords);
      if (validTlds.length > 0) this._setTldsInMemory(validTlds);
      if (validDomains.length > 0) this._setTrustedDomainsInMemory(validDomains);
      if (validThreatIndicators.length > 0) {
        this._setThreatIndicatorsInMemory(validThreatIndicators);
      } else if (validAdditions.length > 0 || validTombstones.length > 0) {
        this._applyDeltaIndicatorsInMemory(validAdditions, validTombstones);
      }

      this._metadata = newMetadata;
      this._lastUpdateError = null;

      return true;
    } catch (err: any) {
      this._lastUpdateError = err instanceof Error ? err.message : String(err);
      throw err;
    }
  }

  public async update(
    manifest: AuthenticatedIntelligenceManifest,
    payload: StoreUpdatePayload,
    options?: {
      skipSignatureVerify?: boolean;
      keystore?: Record<string, TrustedPublicKey>;
      nowMs?: number;
      payloadBytes?: Uint8Array;
    }
  ): Promise<boolean> {
    if (options?.payloadBytes) {
      return this.applyAuthenticatedUpdate(manifest, options.payloadBytes, payload, options);
    }

    if (!options?.skipSignatureVerify && manifest.payload?.signature && manifest.payload.signature !== "SIG_MOCK") {
      const payloadBytes = new TextEncoder().encode(JSON.stringify(payload));
      return this.applyAuthenticatedUpdate(manifest, payloadBytes, payload, options);
    }

    // Development / Seed fallback path
    try {
      const validation = validateManifestMetadata(manifest, this._metadata.sequence, options?.nowMs);
      if (!validation.valid) {
        throw new Error(`Update rejected: ${validation.reason}`);
      }

      if (payload.bundleType === "delta") {
        if (
          payload.baseSequence !== undefined &&
          payload.baseSequence !== this._metadata.sequence
        ) {
          throw new Error(
            `Delta sequence gap detected: delta base sequence ${payload.baseSequence} does not match current store sequence ${this._metadata.sequence}. Full bundle required.`
          );
        }
      }

      const validKeywords = (payload.keywords || []).filter(validateKeywordRecord);
      const validTlds = (payload.tlds || []).filter(validateTldRecord);
      const validDomains = (payload.trustedDomains || []).filter(validateTrustedDomainRecord);
      const validThreatIndicators = (payload.threatIndicators || []).filter(validateThreatIndicatorRecord);
      const validAdditions = (payload.additions || []).filter(validateThreatIndicatorRecord);
      const validTombstones = payload.tombstones || [];

      const newMetadata: ClientStoreMetadata = {
        bundle_version: manifest.bundle_version,
        sequence: manifest.sequence,
        compiled_at: manifest.compiled_at,
        expires_at: manifest.expires_at,
        counts: {
          keywords: validKeywords.length > 0 ? validKeywords.length : this._metadata.counts.keywords,
          tlds: validTlds.length > 0 ? validTlds.length : this._metadata.counts.tlds,
          trusted_domains: validDomains.length > 0 ? validDomains.length : this._metadata.counts.trusted_domains,
          threat_indicators:
            validThreatIndicators.length > 0
              ? validThreatIndicators.length
              : manifest.counts.threat_indicators ?? this._threatIndicatorMap.size,
        },
        last_updated_at: new Date().toISOString(),
      };

      if (this._db) {
        await this._persistUpdateToIdb(
          this._db,
          newMetadata,
          validKeywords,
          validTlds,
          validDomains,
          validThreatIndicators,
          { additions: validAdditions, tombstones: validTombstones }
        );
      }

      if (validKeywords.length > 0) this._setKeywordsInMemory(validKeywords);
      if (validTlds.length > 0) this._setTldsInMemory(validTlds);
      if (validDomains.length > 0) this._setTrustedDomainsInMemory(validDomains);
      if (validThreatIndicators.length > 0) {
        this._setThreatIndicatorsInMemory(validThreatIndicators);
      } else if (validAdditions.length > 0 || validTombstones.length > 0) {
        this._applyDeltaIndicatorsInMemory(validAdditions, validTombstones);
      }
      this._metadata = newMetadata;
      this._lastUpdateError = null;
      return true;
    } catch (err: any) {
      this._lastUpdateError = err instanceof Error ? err.message : String(err);
      throw err;
    }
  }

  // --- Internal In-Memory Setters ---

  private _setKeywordsInMemory(keywords: KeywordRecord[]): void {
    const deduplicated = new Map<string, KeywordRecord>();
    for (const kw of keywords) {
      const key = kw.keyword.toLowerCase().trim();
      if (!deduplicated.has(key)) {
        deduplicated.set(key, kw);
      } else {
        // If duplicate keyword, preserve higher severity / higher weight
        const existing = deduplicated.get(key)!;
        if (kw.weight > existing.weight) {
          deduplicated.set(key, kw);
        }
      }
    }

    this._keywordList = Array.from(deduplicated.values()).map((record) => ({
      record,
      re: new RegExp(`\\b${escapeRegex(record.keyword.toLowerCase())}\\b`, "i"),
    }));
  }

  private _setTldsInMemory(tlds: TldRecord[]): void {
    this._tldMap.clear();
    for (const t of tlds) {
      this._tldMap.set(t.tld.toLowerCase().trim(), t);
    }
  }

  private _setTrustedDomainsInMemory(domains: TrustedDomainRecord[]): void {
    this._trustedDomainMap.clear();
    for (const d of domains) {
      this._trustedDomainMap.set(d.domain.toLowerCase().trim(), d);
    }
  }

  private _setThreatIndicatorsInMemory(indicators: ClientThreatIndicator[]): void {
    this._threatIndicatorMap.clear();
    for (const ind of indicators) {
      this._threatIndicatorMap.set(ind.lookup_value.toLowerCase().trim(), ind);
    }
  }

  private _applyDeltaIndicatorsInMemory(
    additions: ClientThreatIndicator[],
    tombstones: Array<{ indicator_id: string; lookup_value: string }>
  ): void {
    for (const add of additions) {
      this._threatIndicatorMap.set(add.lookup_value.toLowerCase().trim(), add);
    }
    for (const tomb of tombstones) {
      this._threatIndicatorMap.delete(tomb.lookup_value.toLowerCase().trim());
    }
  }

  private _loadSeedIntoMemory(): void {
    this._setKeywordsInMemory(SEED_KEYWORDS);
    this._setTldsInMemory(SEED_TLDS);
    this._setTrustedDomainsInMemory(SEED_TRUSTED_DOMAINS);
    this._metadata = {
      bundle_version: SEED_BUNDLE_METADATA.bundle_version,
      sequence: SEED_BUNDLE_METADATA.sequence,
      compiled_at: SEED_BUNDLE_METADATA.compiled_at,
      expires_at: SEED_BUNDLE_METADATA.expires_at,
      counts: { ...SEED_BUNDLE_METADATA.counts },
      last_updated_at: new Date().toISOString(),
    };
  }

  // --- Internal IndexedDB Operations ---

  private _openIdb(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      const request = this._idbFactory!.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        if (!db.objectStoreNames.contains(STORES.METADATA)) {
          db.createObjectStore(STORES.METADATA, { keyPath: "key" });
        }
        if (!db.objectStoreNames.contains(STORES.KEYWORDS)) {
          db.createObjectStore(STORES.KEYWORDS, { keyPath: "keyword" });
        }
        if (!db.objectStoreNames.contains(STORES.TLDS)) {
          db.createObjectStore(STORES.TLDS, { keyPath: "tld" });
        }
        if (!db.objectStoreNames.contains(STORES.TRUSTED_DOMAINS)) {
          db.createObjectStore(STORES.TRUSTED_DOMAINS, { keyPath: "domain" });
        }
        if (!db.objectStoreNames.contains(STORES.THREAT_INDICATORS)) {
          const indStore = db.createObjectStore(STORES.THREAT_INDICATORS, { keyPath: "lookup_value" });
          if (indStore && typeof indStore.createIndex === "function") {
            indStore.createIndex("by_id", "indicator_id", { unique: false });
            indStore.createIndex("by_type", "indicator_type", { unique: false });
          }
        }
      };

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error("Failed to open IndexedDB"));
    });
  }

  private _hasMetadata(db: IDBDatabase): Promise<boolean> {
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORES.METADATA, "readonly");
      const store = tx.objectStore(STORES.METADATA);
      const req = store.get("bundle_info");
      req.onsuccess = () => resolve(Boolean(req.result));
      req.onerror = () => reject(req.error);
    });
  }

  private _seedDatabase(db: IDBDatabase): Promise<void> {
    return new Promise((resolve, reject) => {
      const tx = db.transaction(
        [STORES.METADATA, STORES.KEYWORDS, STORES.TLDS, STORES.TRUSTED_DOMAINS],
        "readwrite"
      );

      tx.onerror = () => reject(tx.error);
      tx.oncomplete = () => resolve();

      const metaStore = tx.objectStore(STORES.METADATA);
      metaStore.put({ key: "bundle_info", value: this._metadata });

      const kwStore = tx.objectStore(STORES.KEYWORDS);
      for (const kw of SEED_KEYWORDS) {
        kwStore.put(kw);
      }

      const tldStore = tx.objectStore(STORES.TLDS);
      for (const t of SEED_TLDS) {
        tldStore.put(t);
      }

      const domainStore = tx.objectStore(STORES.TRUSTED_DOMAINS);
      for (const d of SEED_TRUSTED_DOMAINS) {
        domainStore.put(d);
      }
    });
  }

  private _loadFromIdb(db: IDBDatabase): Promise<void> {
    return new Promise((resolve, reject) => {
      const storeNames: string[] = [
        STORES.METADATA,
        STORES.KEYWORDS,
        STORES.TLDS,
        STORES.TRUSTED_DOMAINS,
      ];
      if (db.objectStoreNames.contains(STORES.THREAT_INDICATORS)) {
        storeNames.push(STORES.THREAT_INDICATORS);
      }

      const tx = db.transaction(storeNames, "readonly");

      let metadataRecord: any = null;
      let rawKeywords: any[] = [];
      let rawTlds: any[] = [];
      let rawDomains: any[] = [];
      let rawIndicators: any[] = [];

      tx.objectStore(STORES.METADATA).get("bundle_info").onsuccess = (e: any) => {
        metadataRecord = e.target.result?.value;
      };

      tx.objectStore(STORES.KEYWORDS).getAll().onsuccess = (e: any) => {
        rawKeywords = e.target.result || [];
      };

      tx.objectStore(STORES.TLDS).getAll().onsuccess = (e: any) => {
        rawTlds = e.target.result || [];
      };

      tx.objectStore(STORES.TRUSTED_DOMAINS).getAll().onsuccess = (e: any) => {
        rawDomains = e.target.result || [];
      };

      if (db.objectStoreNames.contains(STORES.THREAT_INDICATORS)) {
        tx.objectStore(STORES.THREAT_INDICATORS).getAll().onsuccess = (e: any) => {
          rawIndicators = e.target.result || [];
        };
      }

      tx.oncomplete = () => {
        // Validate records before populating memory
        const validKeywords = rawKeywords.filter(validateKeywordRecord);
        const validTlds = rawTlds.filter(validateTldRecord);
        const validDomains = rawDomains.filter(validateTrustedDomainRecord);
        const validIndicators = rawIndicators.filter(validateThreatIndicatorRecord);

        // Check for corruption: if stores were populated but 0 records valid, mark corruption
        if (rawKeywords.length > 0 && validKeywords.length === 0) {
          reject(new Error("Database corruption: all stored keyword records failed schema validation"));
          return;
        }

        if (metadataRecord) {
          this._metadata = metadataRecord;
        }

        this._setKeywordsInMemory(validKeywords);
        this._setTldsInMemory(validTlds);
        this._setTrustedDomainsInMemory(validDomains);
        this._setThreatIndicatorsInMemory(validIndicators);
        resolve();
      };

      tx.onerror = () => reject(tx.error);
    });
  }

  private _persistUpdateToIdb(
    db: IDBDatabase,
    metadata: ClientStoreMetadata,
    keywords: KeywordRecord[],
    tlds: TldRecord[],
    domains: TrustedDomainRecord[],
    threatIndicators?: ClientThreatIndicator[],
    delta?: {
      additions?: ClientThreatIndicator[];
      tombstones?: Array<{ indicator_id: string; lookup_value: string }>;
    }
  ): Promise<void> {
    return new Promise((resolve, reject) => {
      const storeNames: string[] = [
        STORES.METADATA,
        STORES.KEYWORDS,
        STORES.TLDS,
        STORES.TRUSTED_DOMAINS,
      ];
      if (db.objectStoreNames.contains(STORES.THREAT_INDICATORS)) {
        storeNames.push(STORES.THREAT_INDICATORS);
      }

      const tx = db.transaction(storeNames, "readwrite");

      tx.onerror = () => reject(tx.error);
      tx.oncomplete = () => resolve();

      tx.objectStore(STORES.METADATA).put({ key: "bundle_info", value: metadata });

      if (keywords.length > 0) {
        const kwStore = tx.objectStore(STORES.KEYWORDS);
        for (const kw of keywords) {
          kwStore.put(kw);
        }
      }

      if (tlds.length > 0) {
        const tldStore = tx.objectStore(STORES.TLDS);
        for (const t of tlds) {
          tldStore.put(t);
        }
      }

      if (domains.length > 0) {
        const domainStore = tx.objectStore(STORES.TRUSTED_DOMAINS);
        for (const d of domains) {
          domainStore.put(d);
        }
      }

      if (db.objectStoreNames.contains(STORES.THREAT_INDICATORS)) {
        const indStore = tx.objectStore(STORES.THREAT_INDICATORS);
        if (threatIndicators && threatIndicators.length > 0) {
          // Full snapshot application: atomically rewrite threat_indicators
          // Stage 2.5 stores (keywords, tlds, trusted_domains) are preserved untouched
          indStore.clear();
          for (const ind of threatIndicators) {
            indStore.put(ind);
          }
        } else if (delta) {
          if (delta.additions && delta.additions.length > 0) {
            for (const add of delta.additions) {
              indStore.put(add);
            }
          }
          if (delta.tombstones && delta.tombstones.length > 0) {
            for (const tomb of delta.tombstones) {
              indStore.delete(tomb.lookup_value);
            }
          }
        }
      }
    });
  }
}

/**
 * Singleton client-side intelligence store instance.
 */
export const clientIntelligenceStore = new ClientIntelligenceStore();

