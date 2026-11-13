import Database from "better-sqlite3";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DB_PATH = path.join(__dirname, "..", "local.db");

// Load the JSON datasets
const datasets = {
  urgency: JSON.parse(fs.readFileSync(path.join(__dirname, "keywords", "urgency.json"), "utf8")),
  greed: JSON.parse(fs.readFileSync(path.join(__dirname, "keywords", "greed.json"), "utf8")),
  fear: JSON.parse(fs.readFileSync(path.join(__dirname, "keywords", "fear.json"), "utf8")),
  authority: JSON.parse(fs.readFileSync(path.join(__dirname, "keywords", "authority.json"), "utf8")),
  phishing: JSON.parse(fs.readFileSync(path.join(__dirname, "keywords", "phishing.json"), "utf8")),
  banking: JSON.parse(fs.readFileSync(path.join(__dirname, "keywords", "banking.json"), "utf8")),
  suspicious_tlds: JSON.parse(fs.readFileSync(path.join(__dirname, "domains", "suspicious_tlds.json"), "utf8")),
  trusted_domains: JSON.parse(fs.readFileSync(path.join(__dirname, "domains", "trusted_domains.json"), "utf8")),
};

console.log(`Compiling Local Intelligence Database into ${DB_PATH}...`);

// Ensure old DB is removed
if (fs.existsSync(DB_PATH)) {
  fs.unlinkSync(DB_PATH);
}

const db = new Database(DB_PATH);

// Enable WAL mode for better performance
db.pragma("journal_mode = WAL");

// --- 1. Keywords Table ---
db.exec(`
  CREATE TABLE keywords (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    keyword TEXT NOT NULL,
    weight INTEGER NOT NULL,
    category TEXT NOT NULL,
    severity TEXT NOT NULL,
    language TEXT NOT NULL,
    source TEXT NOT NULL
  );
  
  CREATE INDEX idx_keywords_keyword ON keywords(keyword);
  CREATE INDEX idx_keywords_category ON keywords(category);
`);

const insertKeyword = db.prepare(`
  INSERT INTO keywords (keyword, weight, category, severity, language, source)
  VALUES (@keyword, @weight, @category, @severity, @language, @source)
`);

const allKeywords = [
  ...datasets.urgency,
  ...datasets.greed,
  ...datasets.fear,
  ...datasets.authority,
  ...datasets.phishing,
  ...datasets.banking,
];

let kwCount = 0;
const insertManyKeywords = db.transaction((keywords) => {
  for (const kw of keywords) {
    insertKeyword.run(kw);
    kwCount++;
  }
});
insertManyKeywords(allKeywords);
console.log(`Inserted ${kwCount} keywords.`);


// --- 2. TLDs Table ---
db.exec(`
  CREATE TABLE tlds (
    tld TEXT PRIMARY KEY,
    severity TEXT NOT NULL,
    source TEXT NOT NULL,
    notes TEXT
  );
`);

const insertTld = db.prepare(`
  INSERT INTO tlds (tld, severity, source, notes)
  VALUES (@tld, @severity, @source, @notes)
`);

let tldCount = 0;
const insertManyTlds = db.transaction((tlds) => {
  for (const tld of tlds) {
    insertTld.run(tld);
    tldCount++;
  }
});
insertManyTlds(datasets.suspicious_tlds);
console.log(`Inserted ${tldCount} TLDs.`);

// --- 3. Trusted Domains Table ---
db.exec(`
  CREATE TABLE trusted_domains (
    domain TEXT PRIMARY KEY,
    category TEXT NOT NULL,
    confidence INTEGER NOT NULL
  );
`);

const insertTrustedDomain = db.prepare(`
  INSERT INTO trusted_domains (domain, category, confidence)
  VALUES (@domain, @category, @confidence)
`);

let tdCount = 0;
const insertManyTrusted = db.transaction((domains) => {
  for (const d of domains) {
    insertTrustedDomain.run(d);
    tdCount++;
  }
});
insertManyTrusted(datasets.trusted_domains);
console.log(`Inserted ${tdCount} trusted domains.`);

// Close the DB
db.close();
console.log("Database compilation successful.");
