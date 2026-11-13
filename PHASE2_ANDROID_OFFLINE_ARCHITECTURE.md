# ShieldOne — Phase 2 Architecture: Android-Native Offline Intelligence

**Author / Architect:** Antigravity Engineering (Google DeepMind Team)  
**Date:** November 2026  
**Status:** Architectural Specification (Ready for Review & Approval)  
**Target Platform:** Android (Capacitor 8) & Cross-Platform Web  
**Pre-condition:** Code frozen. No modifications will be made until explicit user approval.

---

## Executive Summary

In Phase 1, ShieldOne's detection pipeline was realigned into a strict **6-layer detection waterfall**, ensuring deterministic threat intelligence and local rules take precedence over generative AI. However, our verification audit confirmed that while the client cache is stored on-device, the SQLite threat intelligence database (`local.db`) currently executes exclusively on the backend server runtime (`better-sqlite3`).

**Phase 2 Objective:** Move the threat intelligence database, deterministic rules, pattern pressure scoring, and URL security verification directly onto the physical Android device. This allows ShieldOne to scan new, unseen inputs on an Android smartphone in **airplane mode with zero internet connection**, while preserving the trust contract: **unseen content without known signatures is never assumed safe.**

---

## 1. Audit of Current Intelligence Architecture

### 1.1 Existing SQLite Database (`src/server/intelligence/local.db`)
- **Engine:** `better-sqlite3` (native C++ Node.js binding).
- **Tables & Schema:**
  ```sql
  CREATE TABLE keywords (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    keyword TEXT NOT NULL,
    weight INTEGER NOT NULL,
    category TEXT NOT NULL,
    severity TEXT NOT NULL, -- 'low' | 'medium' | 'high' | 'critical'
    language TEXT NOT NULL,
    source TEXT NOT NULL
  );
  CREATE INDEX idx_keywords_keyword ON keywords(keyword);
  CREATE INDEX idx_keywords_category ON keywords(category);

  CREATE TABLE tlds (
    tld TEXT PRIMARY KEY,
    severity TEXT NOT NULL,
    source TEXT NOT NULL,
    notes TEXT
  );

  CREATE TABLE trusted_domains (
    domain TEXT PRIMARY KEY,
    category TEXT NOT NULL,
    confidence INTEGER NOT NULL
  );
  ```
- **Size & Volume:** Current database binary is **45 KB**, containing 99 threat keyword patterns, 16 high-abuse TLDs, and 14 verified apex trusted platforms.
- **Compilation Tool:** `src/server/intelligence/data/compile-db.ts` parses raw JSON datasets into `local.db`.
- **Query Mechanism:** `src/server/intelligence/db.ts` pre-loads records into in-memory `Map` caches on first invocation for $< 1.2\text{ ms}$ lookup.

---

## 2. Evaluation of Android-Compatible Approaches

We evaluated three potential technical approaches for Capacitor 8 on Android:

### Option A: Native Capacitor SQLite Plugin (`@capacitor-community/sqlite`)
- **Mechanism:** Java/Kotlin bridge calling Android's native `android.database.sqlite.SQLiteDatabase`.
- **Pros:** Native Android performance; supports SQLCipher encryption; can copy pre-populated `.db` files from Android `assets/databases/`.
- **Cons:**
  - High risk of native Gradle build friction in low-resource environments.
  - Capacitor 8 compatibility requires exact plugin major version matching.
  - Bridge crossing introduces asynchronous promise overhead for every query.
  - Web fallback requires maintaining a dual code path (jeep-sqlite / sql.js).

### Option B: Official SQLite WASM with Origin Private File System (OPFS) / IndexedDB
- **Mechanism:** Official SQLite compiled to WebAssembly (`@sqlite.org/sqlite-wasm` or `sql.js`), running inside a dedicated Web Worker in the WebView.
- **Pros:**
  - **100% Identical Behavior:** Exact same runtime on Android WebView, Desktop Web, and iOS.
  - **Zero Native Build Risk:** No Gradle changes, no Java bridge, no APK compilation failures.
  - **Zero UI Stutter:** Worker thread execution guarantees the 3D Canvas / React UI never lags during regex/SQL queries.
  - **Atomic Updates:** Database blobs can be fetched and swapped via standard IndexedDB transactions.
- **Cons:**
  - Initial load requires downloading or unpacking the WASM binary (~1.2 MB) into memory once.

### Option C: Hybrid Dual-Tier Engine (Recommended)
- **Tier 1 (Instant In-Memory Bloom Filter & Trie):**
  - High-frequency lookups (99 keywords, 16 TLDs, trusted domains) are compiled into a compact JSON/typed-array structure bundled directly with the SPA.
  - Memory footprint: **< 150 KB**.
  - Query latency: **< 0.1 ms** (synchronous, zero bridge delay).
- **Tier 2 (SQLite WASM Worker for Deep IOCs & Feeds):**
  - For larger future intelligence datasets (10,000+ domain hashes, IP CIDRs, URL indicators), an SQLite WASM worker handles structured indexed queries.

---

## 3. Recommended Android Architecture

We recommend **Option C (Hybrid Architecture)**:

```
[ Inbound Scan on Android Phone ]
              │
              ▼
┌────────────────────────────────────────────────────────┐
│  STAGE 1: Device Memory / LocalStorage Scan Cache      │ ➔ HIT (<1ms): Return cached report
└────────────────────────────────────────────────────────┘
              │ MISS
              ▼
┌────────────────────────────────────────────────────────┐
│  STAGE 2: Client-Native Deterministic Engine           │
│           (Runs in Web Worker on Android Device)       │
│  - URL Security Check (Redirects, Extensions, IDN)     │ ➔ Verified Safe Domain: "safe"
│  - In-Memory Trie & High-Risk TLD Matcher              │
│  - SQLite WASM Threat Indicator Matcher                │
│  - Combined Evidence & Call-To-Action Correlation      │ ➔ Correlated Threat: "phishing"
└────────────────────────────────────────────────────────┘
              │ AMBIGUOUS / UNRESOLVED
              ▼
┌────────────────────────────────────────────────────────┐
│  STAGE 3: Connectivity Evaluator                       │
└────────────────────────────────────────────────────────┘
         │                               │
         ▼ (ONLINE)                      ▼ (OFFLINE / AIRPLANE MODE)
┌────────────────────────────────┐ ┌────────────────────────────────┐
│ Escalate to Cloud Waterfall:   │ │ Graceful Offline Degradation:  │
│ 4. Community Threat Memory     │ │ Return "unknown" (35% conf)    │
│ 5. VirusTotal Reputation       │ │ Limitations: Offline mode,     │
│ 6. Gemini AI (PII Sanitized)   │ │ independent check recommended  │
└────────────────────────────────┘ └────────────────────────────────┘
```

---

## 4. Local Database Synchronization & Integrity Design

### 4.1 Initial Bundling
- The precompiled intelligence bundle (`threat_intel_v1.db` and `intel_manifest.json`) is placed in `src/public/assets/intelligence/`.
- On first launch, the app verifies the SHA-256 checksum against the manifest and initializes the local IndexedDB storage.

### 4.2 Versioned Metadata Schema
Every intelligence bundle carries immutable metadata:
```json
{
  "bundle_version": "2026.11.13.01",
  "schema_version": 2,
  "compiled_at": "2026-11-13T22:00:00Z",
  "expires_at": "2026-11-27T22:00:00Z",
  "indicator_count": {
    "keywords": 99,
    "tlds": 16,
    "trusted_domains": 14,
    "malicious_hashes": 0
  },
  "checksum_sha256": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
}
```

### 4.3 Atomic Updates and Rollback Strategy
1. **Background Polling:** When connected to Wi-Fi, a background task queries `GET /api/intelligence/version`.
2. **Delta Staging:** If a newer version exists, the client downloads the delta package to an isolated staging key (`staging_threat_intel`).
3. **Cryptographic Verification:** The SHA-256 hash of the downloaded payload is computed and compared against the server's signed manifest.
4. **Atomic Swap:** A single IndexedDB transaction swaps the active database reference to the staged bundle.
5. **Rollback Protection:** If database initialization or verification fails on the new bundle, the transaction rolls back immediately to the previous verified snapshot.

### 4.4 Stale Intelligence Handling
- Indicators have an expiration window (default: 14 days).
- If the device remains offline and the database age exceeds 14 days:
  - Scans continue to run locally.
  - The report appends an explicit advisory limitation:
    > *"Warning: Device threat intelligence was last updated 16 days ago. New attack patterns may not be catalogued. Verify unlisted links through official channels."*

---

## 5. On-Device Deterministic Rule Scope

The following rules will execute **100% on the Android device**:

| Rule Category | Implementation on Device | Complexity |
| :--- | :--- | :---: |
| **URL Security Inspection** | URL parsing, open redirect detection (`?q=`, `?dest=`), file extension audit (`.exe`, `.apk`), user-hosted credential path checks | $O(1)$ |
| **IDN / Lookalike Check** | Regex and character set matching for non-ASCII homoglyphs and punycode (`xn--`) | $O(N)$ |
| **Aho-Corasick Keyword Scan** | Fast multi-pattern search for 99+ banking, OTP, fear, authority, and lottery keywords | $O(N + M)$ |
| **Suspicious TLD Audit** | Apex domain extraction and hash set lookup against 16 high-abuse TLDs | $O(1)$ |
| **Combined Evidence Engine** | Correlating Call-To-Action (CTA) with credential/payment demands and urgency | $O(1)$ |
| **PII Sanitizer** | Masking emails, phone numbers, OTPs, and credit card numbers before any transmission | $O(N)$ |

---

## 6. Offline Decision Matrix

| Device State | Input Classification | Local Indicators | Verdict | Confidence | Gemini Invocation |
| :--- | :--- | :--- | :---: | :---: | :---: |
| **Offline** | Known Threat | Correlated high-risk indicators | `phishing` / `fraud` | 95%–98% | **0 (Zero)** |
| **Offline** | Known Legitimate | Clean trusted domain, 0 indicators | `safe` | 98% | **0 (Zero)** |
| **Offline** | Ambiguous URL | Suspicious TLD or isolated keyword | `suspicious` | 50% | **0 (Zero)** |
| **Offline** | Unseen Entity | 0 indicators matched | `unknown` | 35% | **0 (Zero)** |
| **Offline** | Outdated Intel | Any match | Appends stale warning | Same | **0 (Zero)** |
| **Online** | Ambiguous Entity | Unresolved | Resolved via AI | AI score | **1 (Last Resort)** |

---

## 7. Data Privacy & Zero-Exfiltration Guarantee

ShieldOne enforces a strict **Zero-Exfiltration Privacy Contract**:
1. **Raw Content Isolation:** SMS text, WhatsApp messages, and pasted emails are processed in device RAM only. They are **never** logged to disk or sent over network sockets.
2. **Client-Side PII Scrubbing:** If an ambiguous input requires online escalation, `sanitizePii()` executes on the phone *before* network transmission, redacting all contact and financial details.
3. **No Unsolicited Android Daemons:** ShieldOne runs strictly when the user initiates a scan (or via Android Share Sheet). It does not maintain background SMS interceptor daemons.

---

## 8. Performance and Storage Estimates

> *Note: The following metrics are engineering estimates based on benchmark prototypes and current bundle measurements.*

| Metric | Estimated Value | Context / Notes |
| :--- | :--- | :--- |
| **Initial Bundle Size Overhead** | **~250 KB – 1.4 MB** | ~150 KB for Tier 1 JSON indexes; ~1.2 MB if SQLite WASM binary is included |
| **RAM Consumption (Worker)** | **~6 MB – 14 MB** | Ephemeral memory allocated to Web Worker during active scanning |
| **Query Latency (Tier 1)** | **< 1 ms** | Synchronous Trie / Map lookups on mobile CPU |
| **Query Latency (Tier 2 WASM)**| **< 4 ms** | In-memory SQLite WASM query |
| **Scan Throughput** | **> 120 scans/sec** | More than sufficient for interactive user scanning |
| **Update Patch Size (Weekly)** | **< 45 KB** | Compressed delta JSON containing new indicator hashes |

---

## 9. Implementation Roadmap (Post-Approval)

- **Stage 2.1 — Portable Rule & Indicator Extraction:**
  - Decouple `stages.ts`, `decision.ts`, and `sanitizePii()` from Node.js dependencies so they can run in both browser/WebView and Node.js environments.
- **Stage 2.2 — Client Intelligence Store:**
  - Create `src/lib/intelligence/client-store.ts` implementing the in-memory Trie and IndexedDB persistence.
- **Stage 2.3 — Web Worker Pipeline:**
  - Wrap the deterministic scanner in a Web Worker (`scanner.worker.ts`) to ensure 60 FPS UI performance during complex scans.
- **Stage 2.4 — Offline Connectivity Switch:**
  - Update `stream-client.ts` to query client intelligence first; fallback gracefully to `unknown` when offline instead of throwing network errors.
- **Stage 2.5 — Incremental Update Worker:**
  - Implement version check and atomic bundle swapping.

---

## 10. Exact Files to be Modified in Implementation

1. `src/lib/scan/stream-client.ts` — Route scan requests to client-side engine when offline.
2. `src/lib/intelligence/client-store.ts` *(New)* — Client-side intelligence database and cache manager.
3. `src/workers/scanner.worker.ts` *(New)* — Background Web Worker executing deterministic detection.
4. `src/server/intelligence/data/compile-db.ts` — Output client-compatible JSON/binary seed bundles in `public/assets/`.
5. `src/lib/scan/types.ts` — Add offline status and database freshness metadata to `ScanReport`.
6. `vite.config.android.ts` — Configure worker chunking and static asset inclusion for the Android SPA.

---

## 11. GitHub Repository & Remote Protection Note

As noted by the user:
- A full, portable repository backup has been created at `/home/adil/ShieldOne_backup.bundle` (4.4 MB), capturing all branches (`backup/working-scanner-baseline`, `feat/threat-intelligence`, `master`).
- To push to GitHub, a remote repository URL is required:
  ```bash
  git remote add origin https://github.com/<your-username>/<your-repo>.git
  git push -u origin feat/threat-intelligence
  git push -u origin backup/working-scanner-baseline
  ```

---

*This specification is submitted for review. No code modifications will be executed until approved.*

