import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DB_PATH = path.join(__dirname, "data", "local.db");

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

/**
 * Fast in-memory caching of keywords so we don't need to do a DB 
 * round-trip for every single scan.
 * We load them all into memory upon first use, as the dataset is small.
 */
let keywordCache: KeywordMatch[] | null = null;
let tldCache: Map<string, TldMatch> | null = null;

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
