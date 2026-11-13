# ShieldOne — Phase 1 Verification and Git Safety Report

**Date:** November 13, 2026  
**Auditor / Engineer:** Antigravity Engineering (Google DeepMind Team)  
**Target Project:** ShieldOne Cyber Defense Platform  
**Active Branch:** `feat/threat-intelligence`  

---

## 1. Git Safety Audit & Branch State

### Branch & Commit Inventory
| Branch Name | Commit Hash | Role & Description |
| :--- | :--- | :--- |
| **`backup/working-scanner-baseline`** | `013e072` | **Permanent Baseline Backup:** Scanner working state with relative API URLs, CORS/OPTIONS fixes, and Firestore document key encoding. Untouched and protected. |
| **`feat/android-foundation`** | `013e072` | Original feature branch preserved exactly at the working baseline state. |
| **`feat/threat-intelligence`** | `44b1894` | **Active Intelligence Branch:** Contains the 6-layer detection pipeline, local SQLite intelligence DB, combined evidence engine, trusted domain safety checks, PII redaction, and Firestore reporting fixes. |
| **`threat-intelligence`** | `44b1894` | Mirror reference for convenience matching user naming specifications. |
| **`master`** | `59f84af` | Production master branch. |

### Remote Push Assessment
- **Remote Inspection:** `git remote -v` was inspected and confirmed to be completely empty (no GitHub or external remote configured in `.git/config`).
- **Safety Guarantee:** No destructive git actions (`git reset --hard`, `git clean -fd`, or force-pushes) were executed. Every change has been committed to dedicated branches, completely isolating the working baseline (`013e072`) from the intelligence enhancements (`44b1894`).

---

## 2. Detection Integrity Verification

### A. Trusted Domains Security (`trusted_domains.json` & `decision.ts`)
- **Open Redirect Protection:** Attackers often abuse open redirects (e.g. `google.com/url?q=https://evil.com`). The pipeline now parses URL query parameters (`q`, `url`, `dest`, `redirect`, `target`, `next`, `continue`, etc.). If an external URL is targeted in parameters, the trusted domain bypass is immediately revoked.
- **Dangerous Download Protection:** URLs ending in executable/archive file extensions (`.exe`, `.scr`, `.bat`, `.apk`, `.dmg`, `.iso`, `.zip`, `.rar`) on trusted domains (e.g., `github.com/.../release.exe`) are blocked from auto-safe classification.
- **Credential Path Restrictions:** Hosted user platforms (e.g. `github.com`, `cloudflare.com`, `firebaseapp.com`, `pages.dev`) containing paths like `/login`, `/signin`, `/verify`, `/auth`, or `/wallet` are rejected from automatic trusted status.
- **Only Clean Navigations Pass:** A trusted domain returns `safe` deterministically **only** if query parameters and paths are clean and zero threat indicators exist.

### B. URL Parsing, Subdomains, Lookalikes & IDN
- **IDN & Punycode Rejection:** Any domain containing non-ASCII characters or starting with `xn--` (e.g., `xn--pple-43d.com` for `аpple.com`) is strictly rejected by `checkTrustedDomain()`.
- **Public Suffix Handling:** Multi-part registry domains (e.g. `.gov.in`, `.nic.in`, `.co.uk`, `.ac.uk`) are explicitly handled so that subdomains like `attacker.gov.in` cannot spoof approved apex domains.
- **Subdomain Routing:** Legitimate subdomains of verified platforms (e.g., `en.wikipedia.org` $\rightarrow$ `wikipedia.org`) match safely without wildcards opening up registry TLDs.

### C. Combined Evidence vs. Isolated Keywords
- **The Isolated Keyword Problem:** Previously, a news report or mundane conversation (e.g., *"The police made an arrest today"*) triggered high-severity keywords (*police*, *arrest*), causing a false-positive phishing conviction.
- **Combined Threat Corroboration:** Deterministic phishing/fraud verdicts now require **combined multi-vector evidence**:
  1. A threat **must have a Call-To-Action (CTA)** (payment demand, credential demand, external link, or phone redirection). Informational/conversational statements without a CTA cannot be convicted deterministically.
  2. Credential demands require corroboration with urgency, coercion, or suspicious links.
  3. Coercion/authority threats require corroboration with financial or credential demands.
  4. Cumulative pressure score requires $\ge 60/100$ across $\ge 3$ distinct threat dimensions.
- **Raw IPs and Suspicious TLDs:** Demoted to `medium` severity. They function as contextual risk indicators, never as solitary proof of fraud.

### D. Cache Invalidation & Expiration
- **Server Cache:** `checkScanCache` in `src/server/scan/cache.ts` now enforces a **6-hour TTL** (`SERVER_CACHE_TTL_MS = 21,600,000`). Stale records older than 6 hours are invalidated.
- **Client Cache:** `src/lib/scan/stream-client.ts` enforces a **15-minute TTL** in client memory and `localStorage`.
- **Forced Fresh Scans:** Added `forceFresh: boolean` parameter to `ScanRequest`, allowing users to bypass all cache layers when an immediate live re-evaluation is needed.

### E. Evidence-Based Unknowing
- When external APIs, providers, and Gemini are unavailable, unseen/unverified inputs with 0 indicators are assigned verdict **`unknown`** with 35% confidence. The system never equates lack of evidence with safety.

---

## 3. Actual Local-First & Offline Operations Audit

Testing was executed simulating offline environments (external networks disabled / mock DNS failure):

```
┌─────────────────────────────────┬─────────────────┬─────────────────┬──────────────────────────────┐
│ Pipeline Component              │ Offline Status  │ Execution Realm │ Latency / Details            │
├─────────────────────────────────┼─────────────────┼─────────────────┼──────────────────────────────┤
│ Client Cache (Memory/Storage)   │ Fully Offline   │ Android WebView │ < 1 ms (No network needed)   │
│ Local Intelligence DB (SQLite)  │ Fully Offline   │ Server Runtime  │ ~1.2 ms (Disk read)          │
│ Deterministic Rule Engine       │ Fully Offline   │ Server Runtime  │ ~0.8 ms (Local CPU regex)    │
│ Community Intelligence          │ Requires Online │ Firestore Cloud │ Times out cleanly in 3s      │
│ External Reputation Providers   │ Requires Online │ External APIs   │ Times out cleanly in 4s      │
│ Gemini Fallback                 │ Requires Online │ Google Cloud    │ Graceful degradation fallback│
└─────────────────────────────────┴─────────────────┴─────────────────┴──────────────────────────────┘
```

### Critical Android Native Architecture Finding
- **Current Setup:** The Android APK runs a Capacitor WebView executing the bundled SPA. `local.db` is an SQLite database accessed via `better-sqlite3`, which is a native Node.js C++ addon.
- **Impact:** `local.db` runs on the **ShieldOne backend server**, not inside the Android APK.
  - On the Android device: If a scan was previously run, the client `localStorage` returns the cached verdict offline.
  - However, for *new / uncached* scans, the Android app requires network connectivity to reach the ShieldOne backend API (`VITE_API_BASE_URL`).
- **Roadmap Requirement (Phase 2):** To achieve true standalone airplane-mode scanning for *new* inputs on physical Android phones, the compiled threat intelligence database must be embedded directly into the APK assets via `@capacitor-community/sqlite` or SQLite WASM.

---

## 4. Gemini Invocation Verification

Instrumented test runs confirmed the following invocation metrics:

| Scan Scenario | Sample Input | Deterministic Resolution | Gemini LLM Invocations |
| :--- | :--- | :--- | :---: |
| **Known Threat** | `URGENT: SBI account blocked. Send OTP: http://192.168.1.1/login` | Bypassed (`phishing`, 98% conf) | **0** |
| **Known Legitimate** | `https://en.wikipedia.org/wiki/Computer_security` | Bypassed (`safe`, 98% conf) | **0** |
| **Cache Hit** | Repeat scan within TTL | Bypassed (Cached Report) | **0** |
| **Isolated Keyword (Benign)** | `"The police made an arrest today in the city."` | Escalated (No CTA, Context Needed) | **1** |
| **Ambiguous / Unseen Domain** | `https://unseen-company-site-9128.org/index.html` | Escalated (Ambiguous Entity) | **1** |
| **Gemini Outage / Down** | Unseen content with forced AI outage | Fallback (`unknown`, 35% conf) | **0 (Failed gracefully)** |

---

## 5. Test Suite & Build Verification

### Investigation of Earlier Unit Test Failure
- **Incident:** During initial CLI verification, `npx tsx -e "..."` threw `Error: [ShieldOne Server] Missing required Firebase configuration: VITE_FIREBASE_API_KEY`.
- **Root Cause:** A raw `-e` tsx inline command in a fresh process did not load `.env` variables automatically.
- **Resolution:** Tested with `--env-file=.env` and verified that runtime environment variable resolution in `src/lib/firebase/server-client.ts` functions properly.

### Verification Test Suite Results
Eight comprehensive integration test scenarios were run:
1. `Open redirect on Google (google.com/url?q=evil.com)` $\rightarrow$ **Blocked from auto-safe** (PASSED)
2. `Dangerous executable on GitHub (/torvalds/linux/archive/test.exe)` $\rightarrow$ **Blocked from auto-safe** (PASSED)
3. `Credential path on user-hosted platform (/phish-account/login)` $\rightarrow$ **Blocked from auto-safe** (PASSED)
4. `Clean Wikipedia URL (en.wikipedia.org/wiki/Computer_security)` $\rightarrow$ **Verdict: `safe`, 0 AI calls** (PASSED)
5. `Isolated keyword without CTA ("police arrest" news)` $\rightarrow$ **Escalated to AI without false conviction** (PASSED)
6. `Raw IP address alone (http://192.168.1.1)` $\rightarrow$ **Escalated to AI as risk indicator** (PASSED)
7. `Combined threat (SBI + OTP + Urgency + Raw IP)` $\rightarrow$ **Verdict: `phishing`, 0 AI calls** (PASSED)
8. `Punycode / IDN lookalike (xn--pple-43d.com)` $\rightarrow$ **Rejected from matching trusted brand** (PASSED)

**Final Score:** 8 Passed, 0 Failed.

### Build Verification
- **Web & SSR Build (`npm run build`):** Succeeded in 2.37s. All server functions and client bundles emitted without errors.
- **Android SPA Build (`npm run build:android`):** Succeeded in 2.84s. All assets packaged into `dist/` with 0 TypeScript errors.

---

## 6. Summary of Files Protected and Changed

```
Modified on branch feat/threat-intelligence (Commit 44b1894):
  - src/server/scan/decision.ts           (Combined evidence engine & URL security checks)
  - src/server/scan/reasoning.ts          (PII redaction & evidence-based unknowning fallback)
  - src/server/scan/stages.ts             (Raw IP demotion to risk indicator & indicator weights)
  - src/server/scan/cache.ts              (6-hour server cache TTL)
  - src/server/intelligence/db.ts         (IDN/Punycode rejection & public suffix handling)
  - src/server/intelligence/compile-db.ts (Trusted domains SQLite table compilation)
  - src/server/intelligence/local.db      (Compiled SQLite database)
  - src/api/scan/stream.ts                (Context passing & forceFresh support)
  - src/lib/scan/stream-client.ts         (Client-side localStorage cache & forceFresh support)
  - src/lib/scan/types.ts                 (Added forceFresh schema option)
  - src/lib/intelligence/queries.ts       (Fixed user_id schema mismatch in useSubmitReport)
  - SHIELDONE_THREAT_INTELLIGENCE_AUDIT.md(Full architectural audit deliverable)
  - src/server/intelligence/data/domains/trusted_domains.json (Trusted apex domains)

Preserved on branch backup/working-scanner-baseline (Commit 013e072):
  - Original working baseline cleanly preserved.
```
