import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DB_PATH = path.join(__dirname, "local.db");

// Singleton connection
let db: Database.Database | null = null;

function getDb(): Database.Database {
  if (!db) {
    if (!fs.existsSync(DB_PATH)) {
      throw new Error("Local Intelligence Database not found. Did you run npm run compile-db?");
    }
    db = new Database(DB_PATH, { readonly: true });
  }
  return db;
}

export type KeywordMatch = {
  keyword: string;
  weight: number;
  category: string;
  severity: "low" | "medium" | "high" | "critical";
  language: string;
  source: string;
};

export type TldMatch = {
  tld: string;
  severity: "low" | "medium" | "high" | "critical";
  source: string;
  notes: string;
};

export type TrustedDomainMatch = {
  domain: string;
  category: string;
  confidence: number;
};

/**
 * Fast in-memory caching of keywords so we don't need to do a DB 
 * round-trip for every single scan.
 * We load them all into memory upon first use, as the dataset is small.
 */
let keywordCache: KeywordMatch[] | null = null;
let tldCache: Map<string, TldMatch> | null = null;
let trustedCache: Map<string, TrustedDomainMatch> | null = null;

function loadKeywords(): KeywordMatch[] {
  if (!keywordCache) {
    const database = getDb();
    const stmt = database.prepare("SELECT * FROM keywords");
    keywordCache = stmt.all() as KeywordMatch[];
  }
  return keywordCache;
}

function loadTlds(): Map<string, TldMatch> {
  if (!tldCache) {
    const database = getDb();
    const stmt = database.prepare("SELECT * FROM tlds");
    const rows = stmt.all() as TldMatch[];
    tldCache = new Map();
    for (const row of rows) {
      tldCache.set(row.tld, row);
    }
  }
  return tldCache;
}

/**
 * Scans a text for any known keywords from the Intelligence DB.
 */
export function findKeywordsInText(text: string): KeywordMatch[] {
  const keywords = loadKeywords();
  const lowerText = text.toLowerCase();
  
  const matches: KeywordMatch[] = [];
  
  for (const kw of keywords) {
    // Basic word boundary check for English, exact match for others
    // For a real production system, this could use Aho-Corasick or SQLite FTS.
    // For now, indexOf is sufficient given the small dataset.
    const keywordLower = kw.keyword.toLowerCase();
    
    // Only match whole words
    const regex = new RegExp(`\\b${keywordLower}\\b`, "i");
    if (regex.test(lowerText)) {
      matches.push(kw);
    }
  }
  
  return matches;
}

/**
 * Checks if a given TLD is considered suspicious.
 * @param tld The TLD including the dot (e.g. ".xyz")
 */
export function checkSuspiciousTld(tld: string): TldMatch | null {
  const tlds = loadTlds();
  return tlds.get(tld.toLowerCase()) || null;
}

function loadTrustedDomains(): Map<string, TrustedDomainMatch> {
  if (!trustedCache) {
    const database = getDb();
    const stmt = database.prepare("SELECT * FROM trusted_domains");
    const rows = stmt.all() as TrustedDomainMatch[];
    trustedCache = new Map();
    for (const row of rows) {
      trustedCache.set(row.domain.toLowerCase(), row);
    }
  }
  return trustedCache;
}

/**
 * Checks if a given hostname belongs to a known trusted domain.
 * Strictly rejects lookalikes, non-ASCII characters, and punycode "xn--".
 */
export function checkTrustedDomain(hostname: string): TrustedDomainMatch | null {
  const trusted = loadTrustedDomains();
  const lowerHost = hostname.toLowerCase().replace(/^www\./, "").split("/")[0].split(":")[0];
  
  // 1. Strictly reject Internationalized Domain Names (IDN) / punycode lookalikes
  if (/[^\x00-\x7F]/.test(lowerHost) || lowerHost.startsWith("xn--") || lowerHost.includes(".xn--")) {
    return null;
  }

  // Exact match
  if (trusted.has(lowerHost)) {
    return trusted.get(lowerHost)!;
  }
  
  // Check apex domain (e.g. en.wikipedia.org -> wikipedia.org)
  const parts = lowerHost.split(".");
  if (parts.length > 2) {
    // Avoid treating multi-part public suffixes (e.g. .gov.in, .co.uk) as individual organization apexes
    const publicSuffixes = ["gov.in", "nic.in", "co.uk", "ac.uk", "gov.uk", "com.au", "co.in"];
    const lastTwo = parts.slice(-2).join(".");
    if (publicSuffixes.includes(lastTwo)) {
      // Must match 3 parts (e.g. uidai.gov.in)
      const apex3 = parts.slice(-3).join(".");
      if (trusted.has(apex3)) {
        return trusted.get(apex3)!;
      }
      return null;
    }

    const apex = parts.slice(-2).join(".");
    if (trusted.has(apex)) {
      return trusted.get(apex)!;
    }
  }
  
  return null;
}
