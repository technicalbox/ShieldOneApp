# ShieldOne — Stage 2.6: Threat Feed Manager Architecture (v2.1.4 Final Specification)

**Document Version:** 2.1.4  
**Target Branch:** `feat/threat-intelligence`  
**Latest Baseline Commit:** `19e2f2a`  
**Status:** Pre-Implementation Architectural Specification (Final Complete Revision)

---

## Executive Summary & Core Architectural Invariants

Stage 2.6 establishes a centralized, automated **Threat Feed Manager** that periodically ingests verified public threat intelligence feeds into immutable snapshot staging namespaces, validates their integrity, materializes them into versioned records with an atomic active-pointer promotion pattern, normalizes indicators without altering raw representations or query order, tracks multi-source lineage to prevent false corroboration, isolates vulnerability intelligence from attack IOCs, and compiles cryptographically signed Ed25519 intelligence bundles for offline-first protection across Android (Capacitor WebView) and Web environments.

### Mandatory System Invariants:
1. **Zero-PII Isolation:** The Threat Feed Manager operates exclusively on public threat intelligence data and domain infrastructure. **Private user SMS, WhatsApp messages, emails, contact names, and scan inputs NEVER enter the ingestion pipeline, persistent database, or compiled bundles.**
2. **Strict Legal Compliance:** Only sources with verified worldwide redistribution rights and confirmed API usage permissions are distributed in client bundles. Restricted community feeds (OpenPhish Community, Spamhaus DROP commercial redistribution) are **strictly excluded from client bundles**. URLhaus and ThreatFox are marked **CONDITIONAL** pending verification of their Community API fair-use terms versus enhanced commercial subscriptions for ShieldOne's distribution model.
3. **Atomic Materialization via Versioned Pointers:** Ingestion writes raw records into an isolated snapshot staging collection (`feed_snapshots/{snapshot_id}/staged_records/`). Large snapshots are materialized into `threat_indicators` stamped with `snapshot_id`. **The bundle compiler and runtime queries read exclusively from indicators matching the active snapshot pointer (`active_snapshot_id`)**, which updates in a single atomic transaction only after 100% of the snapshot's records are materialized and validated. Incomplete or crashing runs never expose partial data.
4. **Fencing Generations as Authoritative Invariant:** Fencing generations (`lock_generation: number`) are verified inside **every staging write batch and the final promotion transaction**. Stale workers whose leases have expired can never write or overwrite newer snapshots, regardless of local clock drift or process pauses.
5. **Serverless-Native Persistence:** The production system does **not** rely on writable local SQLite files on ephemeral serverless execution environments (Vercel). Persistent state is hosted in a managed, ACID-compliant cloud store (Firebase Firestore) with subcollections avoiding unbounded document arrays.
6. **Exact Indicator Preservation:** URL query parameters, casing, and duplicate parameters are **never blindly stripped or reordered**. Raw indicators and their individual source attributions remain distinct records to preserve forensic evidence and prevent false positives on cloud platforms.
7. **No Blind Trust / Lineage-Aware Corroboration:** Downstream mirrors sharing the same upstream origin do not count as independent corroboration. For the initial release, feed intelligence produces `suspicious` or `high-risk` classifications, **never automatic device-wide blocking**.
8. **Resilient Failure Handling:** A network drop, 4xx/5xx error, or zero-byte response is **never interpreted as a clean feed** and never deletes pre-existing threat records.
9. **Tombstone & Incremental Correctness:** Indicator revocations are published as signed tombstones with controlled review procedures. Incremental (delta) bundles enforce base-sequence verification, falling back cleanly to full snapshots if updates are missed.
10. **Client Store Schema Prerequisite:** Stage 2.5 stores `keywords`, `tlds`, and `trusted_domains`. Stage 2.6 explicitly requires an IndexedDB database version upgrade in `ClientIntelligenceStore` (v1 $\rightarrow$ v2) to introduce the `threat_indicators` store before feed IOCs can be persisted.

---

## 1. Git Repository & Remote Backup Status

- **Current Active Branch:** `feat/threat-intelligence`
- **Active Working Commit:** `19e2f2a` — `feat(offline): implement Stage 2.5 authenticated intelligence updates and cryptographic verification`
- **Preserved Baseline:** `backup/working-scanner-baseline` is safely preserved locally and remotely at commit `013e072`.
- **Ahead of Remote:** Local `feat/threat-intelligence` is ahead of `origin/feat/threat-intelligence` by 6 commits:
  1. `af36e4b` — Stage 2.1: Portable deterministic detection engine
  2. `8f23204` — Stage 2.2: Client-side intelligence store (IndexedDB + in-memory Maps)
  3. `12dbb9f` — Stage 2.3: Web Worker isolation for responsive scanning
  4. `bda71af` — Stage 2.4: Production scanner integration & offline fallback
  5. `94a11aa` — Stage 2.4: Privacy correction (zero exfiltration of private message bodies)
  6. `19e2f2a` — Stage 2.5: Authenticated updates & Web Crypto Ed25519 verification
- **Working Tree State:** The working tree contains uncommitted architectural documentation (`SHIELDONE_STAGE_2_6_ARCHITECTURE.md`). Application source code in `src/` is 100% clean and unmodified.

### Remote Synchronization Instructions:
Before beginning Stage 2.6 implementation, execute the following commands in your interactive terminal to push the feature branch and verify exact remote parity:

```bash
git status -sb
git log -1 --oneline
git push origin feat/threat-intelligence
git fetch origin
git rev-parse HEAD
git rev-parse origin/feat/threat-intelligence
```
*Verification condition:* The output hashes for `HEAD` and `origin/feat/threat-intelligence` must match identically (`19e2f2a4fb8f5044aa6c8f9064c924bc98bf81db`).

---

## 2. Threat Feed Licensing & Redistribution Rights Matrix

Every candidate source has been audited against its official license, terms of service, API conditions, and redistribution policies:

```
┌───────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│                                          THREAT FEED LICENSING & REDISTRIBUTION MATRIX                                                │
├──────────────┬──────────────────┬─────────────────┬────────────────────┬────────────────────┬──────────────┬─────────────┬────────────┤
│ Feed ID      │ Source & URL     │ Dataset License │ API / Service      │ Redistribution     │ Attribution  │ Rate Limits │ Production │
│              │                  │                 │ Access Terms       │ Rights             │ Required?    │             │ Status     │
├──────────────┼──────────────────┼─────────────────┼────────────────────┼────────────────────┼──────────────┼─────────────┼────────────┤
│ urlhaus      │ abuse.ch URLhaus │ CC0 1.0         │ Community API free │ Underlying data    │ Strongly     │ 1 req/sec   │ CONDITION- │
│              │ urlhaus.abuse.ch │ Universal       │ under fair use;    │ CC0; API use in    │ requested to │ (bulk CSV   │ AL: Verify │
│              │                  │ (Public Domain) │ commercial/for-    │ commercial bundles │ abuse.ch     │ hourly)     │ API terms  │
│              │                  │                 │ profit use may     │ requires terms     │              │             │ for app    │
│              │                  │                 │ require enhanced   │ confirmation       │              │             │ bundling   │
│              │                  │                 │ subscription       │                    │              │             │            │
├──────────────┼──────────────────┼─────────────────┼────────────────────┼────────────────────┼──────────────┼─────────────┼────────────┤
│ threatfox    │ abuse.ch         │ CC0 1.0         │ Community API free │ Underlying data    │ Strongly     │ 1 req/sec   │ CONDITION- │
│              │ ThreatFox        │ Universal       │ under fair use;    │ CC0; API use in    │ requested to │ (bulk JSON  │ AL: Verify │
│              │ threatfox.abuse  │ (Public Domain) │ commercial/for-    │ commercial bundles │ abuse.ch     │ 2 hours)    │ API terms  │
│              │                  │                 │ profit use may     │ requires terms     │              │             │ for app    │
│              │                  │                 │ require enhanced   │ confirmation       │              │             │ bundling   │
│              │                  │                 │ subscription       │                    │              │             │            │
├──────────────┼──────────────────┼─────────────────┼────────────────────┼────────────────────┼──────────────┼─────────────┼────────────┤
│ cisa-kev     │ CISA KEV Catalog │ U.S. Gov Work   │ Public government  │ Explicitly allowed │ Attribution  │ Max 1 req/hr│ APPROVED   │
│              │ cisa.gov         │ 17 U.S.C. § 105 │ feed               │ worldwide (Public  │ to CISA      │             │ AS VULN-   │
│              │                  │                 │                    │ Domain)            │              │             │ INTEL ONLY │
├──────────────┼──────────────────┼─────────────────┼────────────────────┼────────────────────┼──────────────┼─────────────┼────────────┤
│ openphish-   │ OpenPhish        │ OpenPhish       │ Community feed     │ STRICTLY           │ Attribution  │ Max 1 req/  │ EXCLUDED / │
│ community    │ Community Feed   │ Community       │ free for internal  │ PROHIBITED         │ required     │ 12 hrs      │ PROHIBITED │
│              │ openphish.com    │ License         │ evaluation only    │ without commercial │              │             │            │
│              │                  │                 │                    │ license agreement  │              │             │            │
├──────────────┼──────────────────┼─────────────────┼────────────────────┼────────────────────┼──────────────┼─────────────┼────────────┤
│ phishtank    │ Cisco /          │ PhishTank API   │ Developer API free │ RESTRICTED /       │ Mandatory:   │ Max 1 req/  │ SERVER-    │
│              │ PhishTank        │ Developer       │ with registered    │ CONDITIONAL:       │ "Data        │ 6 hrs; HTTP │ SIDE ONLY  │
│              │ phishtank.com    │ Agreement       │ app_key            │ Requires written   │ provided by  │ 509 penalty │ (NO BUNDLE │
│              │                  │                 │                    │ clearance for app  │ PhishTank"   │ if exceeded │ REDIST.)   │
│              │                  │                 │                    │ redistribution     │              │             │            │
├──────────────┼──────────────────┼─────────────────┼────────────────────┼────────────────────┼──────────────┼─────────────┼────────────┤
│ spamhaus-    │ The Spamhaus     │ Spamhaus DROP   │ Advisory list free │ CONDITIONAL /      │ Mandatory    │ Hourly      │ EXCLUDED   │
│ drop         │ Project DROP     │ Fair-Use Policy │ for BGP routing &  │ UNCONFIRMED:       │ attribution  │             │ PENDING    │
│              │ spamhaus.org     │ (Non-Profit)    │ network operators  │ Consumer app       │ & timestamps │             │ LEGAL      │
│              │                  │                 │                    │ distribution       │ to Spamhaus  │             │ CONFIRMA-  │
│              │                  │                 │                    │ requires legal     │ Project      │             │ TION       │
│              │                  │                 │                    │ confirmation       │              │             │            │
├──────────────┼──────────────────┼─────────────────┼────────────────────┼────────────────────┼──────────────┼─────────────┼────────────┤
│ community-   │ ShieldOne First- │ Proprietary /   │ ShieldOne internal │ Full ownership &   │ Native       │ Internal    │ APPROVED   │
│ verified     │ Party Reports    │ Community       │ application        │ redistribution     │ ShieldOne    │ Firestore   │ FOR CLIENT │
│              │ (Firestore)      │ Guidelines      │ backend            │ rights             │ Credit       │             │ BUNDLES    │
└──────────────┴──────────────────┴─────────────────┴────────────────────┴────────────────────┴──────────────┴─────────────┴───────┘
```

### Detailed Licensing Analysis:
1. **abuse.ch (URLhaus & ThreatFox):**
   - **Dataset Rights:** The underlying indicators are published under Creative Commons Zero (CC0 1.0 Universal) Public Domain Dedication.
   - **API / Service Access Conditions:** The official abuse.ch Community API terms explicitly state that community API endpoints are provided under fair-use principles, and that commercial or for-profit use may require an enhanced/commercial API subscription or corporate agreement.
   - **Specification:** The ingestion worker must distinguish between free fair-use community access and commercial redistribution. Both feeds are marked `CONDITIONAL`. Before production deployment of client bundles containing these feeds, formal confirmation must be documented that ShieldOne's ingestion pattern (periodic bulk CSV/JSON download) complies with abuse.ch fair-use guidelines or whether an enhanced API key is required.
2. **The Spamhaus Project DROP (Don't Route Or Peer):**
   - The Spamhaus Project (a non-profit organization in Geneva) provides DROP and EDROP free of charge to the network operations community under its official DROP Fair-Use Policy. The fair-use policy permits free use and redistribution provided the data is unadulterated and Spamhaus copyright, timestamps, and attribution are preserved.
   - However, Spamhaus Technology Ltd (the commercial entity) sells commercial intelligence products. Whether distributing DROP IP CIDRs inside an end-user mobile/web application bundle falls strictly under the non-profit DROP fair-use terms or touches commercial software distribution requires explicit legal confirmation.
   - **Specification:** Spamhaus DROP is **excluded from production client bundles for the initial release**. If future legal confirmation validates that ShieldOne's distribution complies with the DROP Fair-Use Policy, DROP data will be ingested preserving exact timestamps, copyright notices, and mandatory attribution.
3. **PhishTank Developer Terms:**
   - Cisco / PhishTank permits defensive security queries via developer API keys (`app_key`).
   - Standalone redistribution of raw data feeds inside downloadable application bundles is restricted without written agreement.
   - **Specification:** Permitted **only for on-demand server-side lookup enrichment**; strictly excluded from downloadable offline bundles.
4. **OpenPhish Community Terms:**
   - Section 3 of OpenPhish's Community License prohibits sub-licensing, redistributing, or publishing derived data feeds to third parties or end users.
   - **Specification:** Completely excluded from production ingestion.

---

## 3. Vulnerability Intelligence vs Threat IOC Model (CISA KEV)

CISA KEV (Known Exploited Vulnerabilities) is **vulnerability intelligence**, not an indicator of compromise (IOC) for malicious URLs, domains, or IPs. A server or software product affected by an identified CVE is not automatically a malicious actor.

### 3.1 Separate Vulnerability Record Model
```typescript
export interface VulnerabilityRecord {
  cve_id: string; // e.g. "CVE-2023-34362"
  vendor_project: string; // e.g. "Progress"
  product: string; // e.g. "MOVEit Transfer"
  vulnerability_name: string;
  date_added: string; // ISO timestamp
  short_description: string;
  required_action: string;
  due_date: string;
  known_ransomware_campaign_use: boolean;
  notes?: string;
}
```

### 3.2 Role in Detection (Contextual Enrichment, Never Auto-Blocking):
- **Never declares a website malicious:** Matching a server header or domain technology to a CISA KEV entry does **not** generate a phishing, malware, or scam blocking verdict.
- **Enrichment in Technical Reports:** If a scan involves an enterprise domain or server inspection, KEV data enriches the explainability report with known actively exploited vulnerabilities on that software stack.
- **Phishing Text Correlation:** If a message claims an "Urgent patch required for CVE-XXXX", the detector verifies whether the referenced CVE is genuine and actively exploited, or being used as a social engineering pretext.

---

## 4. URL Normalization, Matching Tiers & IDNA Policy

### 4.1 Preservation of Exact Semantics
- Web frameworks, API endpoints, and signed URLs rely on **exact query parameter ordering**. Sorting query parameters breaks URLs with cryptographic signatures (e.g. AWS S3 presigned URLs, Google Cloud signed links, HMAC tokens) and alters behavior on services where parameter order is semantically meaningful.
- In credential harvesting attacks, the query string often holds the victim identifier or campaign payload (e.g. `?target=john.doe@example.com&campaign=bank42`). Collapsing or reordering them destroys forensic evidence and attribution.
- Duplicate parameters (e.g. `?tag=1&tag=2` or `?redirect=a&redirect=b`) are semantically significant in HTTP parameter pollution attacks and must **never be discarded**.
- **Preservation of Reserved Characters & Case:** Path case (e.g. `/Login` vs `/login`), repeated slashes (`//admin//`), and reserved percent-encoded characters (`%2F`, `%20`, `%3F`, `%23`) must be preserved verbatim in `raw_value`.
- **No Automatic Removal of Tracking Tokens:** Removing `utm_*`, `gclid`, or `fbclid` from canonical values is not universally safe, as some phishing campaigns utilize these exact parameters to route traffic to specific landing pages.

### 4.2 Three-Tier Representation Model
```
[Raw Indicator from Threat Feed]
  e.g.: "https://forms.example.com/Login.php?client=bank&ref=scam&client=dup#frag"
        │
        ├─► 1. `raw_value` (Exact Immutable String):
        │      "https://forms.example.com/Login.php?client=bank&ref=scam&client=dup#frag"
        │      Preserves: Exact query order, duplicate parameters, casing, and anchor.
        │
        ├─► 2. `lookup_value` (Conservative Matching Key):
        │      - Scheme and host lowercased: "forms.example.com"
        │      - Path casing preserved: "/Login.php"
        │      - Trailing fragment stripped: "#frag" removed
        │      - ALL QUERY PARAMETERS, DUPLICATES, AND ORDER PRESERVED EXACTLY:
        │        "?client=bank&ref=scam&client=dup"
        │      lookup_value: "https://forms.example.com/Login.php?client=bank&ref=scam&client=dup"
        │      lookup_hash: sha256("url:" + lookup_value)
        │
        └─► 3. `derived_variants` (Optional Matching Candidates with Recorded Derivation):
               - [Variant A] `path_variant`: "forms.example.com/Login.php" (derivation: "strip_query")
               - [Variant B] `stripped_analytics`: URL without analytics (derivation: "strip_known_utm")
               *CRITICAL:* Derived variants are auxiliary matching hints only. A derived variant
               can NEVER overwrite the original indicator or silently broaden a URL block
               to an entire host or apex domain.
```

### 4.3 IDNA Policy (Unicode & Punycode Handling)
- **Standard & Mapping Mode:** IDNA2008 (RFC 5891 / RFC 5892) implemented via standard UTS #46 mapping library (`tr46`) configured with `{ useSTD3ASCIIRules: true, transitional: false, checkHyphens: true, checkBidi: true, checkJoiners: true }`.
- **Representation:** Both Unicode (`раypal.com` with Cyrillic 'а') and Punycode (`xn--pypal-4ve.com`) are recorded as distinct source representations.
- **Confusable Character Analysis:** Uses **Unicode UTS #39 (Unicode Security Mechanisms - Confusable Detection)** implemented in `src/lib/detector/confusables.ts` compiling official Unicode Consortium `confusables.txt` into a deterministic lookup table. Transforms labels to prototype skeletons: `toSkeleton(domain)`.
- **Homoglyph Evaluation:** The system does **not** assume every Unicode/Punycode pair is a confirmed malicious homoglyph. International organizations legitimately use IDN. A domain is flagged as a suspicious lookalike only when UTS #39 analysis detects mixed scripts or confusable mappings targeting a high-reputation brand/apex domain. Confusable detection alone **NEVER establishes maliciousness**; it serves as a visual inspection/warning flag, not an automatic block.
- **Cross-Runtime Parity:** Must produce identical results across Node.js 20+ (server), Chromium / Android Capacitor 8 WebView (client), and Web Worker runtimes.

---

## 5. Snapshot Staging, Ingestion & Firestore Concurrency

To ensure incomplete snapshots never pollute the database or bundle generation, and to adhere to Vercel serverless constraints:

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                   SNAPSHOT STAGING & PROMOTION WORKFLOW                     │
├─────────────────────────────────────────────────────────────────────────────┤
│ 1. Download & Compute Immutable Snapshot ID:                                │
│    - Compute `snapshot_id = sha256(feed_payload_stream)`.                  │
│    - Save payload stream to temporary staging store.                        │
│                                                                             │
│ 2. Isolated Staging Ingestion:                                              │
│    - Process batches of <= 200 indicators.                                  │
│    - Write records exclusively into snapshot-specific staging namespace:    │
│      `feed_snapshots/{snapshot_id}/staged_records/{source_record_id}`.      │
│    - In every staging batch, verify `lock_generation` fencing token.        │
│    - Record staging metrics: total_parsed, malformed_lines, skipped_records.│
│                                                                             │
│ 3. Integrity & Validation Gate:                                             │
│    - Verify total parsed records match expected stream boundaries.          │
│    - Ensure malformed record rate < 5%.                                     │
│    - If verification fails: mark snapshot "FAILED", discard staging data,    │
│      and preserve previous active snapshot untouched.                       │
│                                                                             │
│ 4. Multi-Batch Materialization (Versioned Records):                         │
│    - Materialize records into `threat_indicators` stamped with `snapshot_id`│
│      in bounded batches of <= 200 documents, checking fencing generations.  │
│                                                                             │
│ 5. Atomic Promotion (Active-Pointer Pattern):                               │
│    - Execute single atomic Firestore transaction updating:                  │
│      `feed_registry/{feed_id}.active_snapshot_id = snapshot_id`.            │
│    - BUNDLE COMPILERS & RUNTIME QUERIES READ EXCLUSIVELY FROM INDICATORS    │
│      MATCHING THE ACTIVE POINTER (`snapshot_id == active_snapshot_id`).     │
│    - Incomplete or crashing ingestion runs never expose partial data.       │
│    - Obsolete snapshot records are pruned asynchronously after grace period.│
└─────────────────────────────────────────────────────────────────────────────┘
```

### 5.1 Three-Tier Identity Model
To preserve distinct raw inputs, feed observations, and deduplicated lookup keys without collisions:
1. **Source Record Identity (`source_record_id`):**
   - The exact raw record reported by an upstream feed.
   - Deterministic ID: `sha256(feed_id + ":" + snapshot_id + ":" + raw_indicator_string)`
   - Stored in staging: `feed_snapshots/{snapshot_id}/staged_records/{source_record_id}`.
2. **Observation Identity (`observation_id`):**
   - Represents a discrete sighting event by a specific feed at a specific time.
   - Deterministic ID: `sha256(feed_id + ":" + indicator_id + ":" + snapshot_id)`
   - Stored in: `indicator_observations/{observation_id}`.
   - Links `feed_id`, `upstream_family`, `observed_at`, and `verification_status`.
3. **Normalized Indicator Identity (`indicator_id`):**
   - The canonical threat entity used for detection and client bundles.
   - Deterministic ID: `sha256(indicator_type + ":" + lookup_value)`
   - Stored in: `threat_indicators/{indicator_id}_{snapshot_id}` (or indexed by `snapshot_id`).
   - Contains `lookup_value`, `indicator_type`, current active status, aggregate scoring, and an array of `known_raw_variants: Array<{ raw_value: string, first_seen: string, feed_id: string }>`. Multiple distinct raw URLs normalizing to the same `lookup_value` retain their individual provenance.

### 5.2 Firestore Transactions, Fencing Generations & Lease Validation
1. **Firestore `runTransaction` vs `WriteBatch`:**
   - Ingestion batch commits require reading the current lock state, verifying fencing tokens, and validating lease timestamps before writing. Therefore, batch commits use **Firestore Transactions (`db.runTransaction`)**, not blind `WriteBatch` calls.
   - Batch Ceiling: Bounded to **$\le 200$ indicators (max 400 document writes)** per transaction, provisionally subject to transaction-size and latency testing.
2. **Fencing Generations as Authoritative Invariant:**
   - Distributed lock document `feed_locks/{feed_id}` contains a monotonically increasing `lock_generation: number` (fencing token).
   - When a worker acquires the lease, it assigns `lock_generation = prev_generation + 1`.
   - **Inside EVERY staging batch transaction and the final promotion transaction**, the worker reads `feed_locks/{feed_id}` and asserts `lockDoc.data().lock_generation === worker.lock_generation`.
   - If another worker has acquired or stolen the lock, the generation has incremented, causing the transaction precondition to fail and rejecting the write.
3. **Lease Expiry Checking (Honest Assumptions):**
   - *Technical Reality:* Firestore `serverTimestamp()` is a write-only sentinel and cannot be read as a real-time clock inside client transaction read callbacks.
   - *Mechanism:* The worker reads `lockDoc.data().expires_at_ms` and compares it against local worker time `Date.now()`.
   - *Clock-Skew Bound:* Local time comparison serves strictly as an opportunistic early abort optimization. Fencing generations provide the actual mathematical safety guarantee. Even under catastrophic clock drift or thread pauses, fencing generations ensure that no stale worker can commit writes after lease expiration.
4. **Transaction Retries & Idempotency:**
   - Firestore transactions automatically retry on document contention.
   - **Strict Rule:** Transaction callbacks must contain **zero external network calls, zero file I/O, and zero non-idempotent side effects**.
   - Document IDs are computed deterministically prior to the transaction: `indicator_id = sha256(type + ":" + lookup_value)`, ensuring retried transactions produce identical state without duplicates.

---

## 6. Feed Classification, Lineage & Measured Reliability

### 6.1 Preserving Original Scope (Malware vs Phishing)
- **URLhaus and ThreatFox Scope:** Both feeds explicitly state in their official documentation and submission guidelines that their data targets **malware distribution, payloads, and botnet C2**. They explicitly exclude phishing and generic spam.
- **Strict Invariant:** Ingested indicators from URLhaus or ThreatFox must **never be classified as phishing or scams** without independent corroborating evidence. They are classified strictly as `malware` or `c2`.

### 6.2 Lineage Tracking (Preventing False Corroboration)
- Both URLhaus and ThreatFox originate from abuse.ch. They share the same upstream family (`abusech`).
- **Strict Invariant:** ThreatFox and URLhaus **do not count as independent corroborating sources** by default. Corroboration credit requires corroboration from distinct upstream families (e.g. `abusech` + `shieldone_community`).

### 6.3 Measured Reliability Score ($R_{source}$) & Review Methodology
- $R_{source}$ is **not an arbitrary subjective score**. It is a measured precision metric:
  $$R_{source} = \frac{\text{True Positives}}{\text{True Positives} + \text{Confirmed False Positives}}$$
- **Minimum Sample Requirement:** A feed must have at least $N_{min} = 100$ independently audited indicators spanning at least **30 distinct days** and **20 distinct autonomous systems (ASNs)** before a calculated precision score $R_{source}$ is deemed statistically valid.
- **Insufficient-Sample State:** If $N < 100$, the feed is classified as `PROBATIONARY / INSUFFICIENT_SAMPLE`, capping its reliability score at a conservative baseline ($R_{baseline} = 0.50$). This prevents small-sample bias (e.g. 2 true positives = 100%) from assigning high confidence.
- **Independent False-Positive Review Validation:** False-positive candidate records require confirmation by **at least 2 independent reviewers** (or 1 administrator + verified DNS/WHOIS legal entity proof). Destinations are cross-referenced against Top 10K / Tranco / Cisco Umbrella legitimate apex registries to verify legitimate organizational ownership and zero malicious activity.

---

## 7. Indicator Lifecycle, Expiration & Controlled Reinstatement

### 7.1 Source-Specific Expiration (TTL)
- **Active Phishing URLs:** 7 days initial TTL. Extended by max 7 days only if fresh verification confirms it remains online. Max lifetime: 14 days.
- **Malware Distribution URLs:** 14 days initial TTL. Max lifetime: 30 days.
- **Botnet C2 Domains:** 30 days initial TTL. Max lifetime: 60 days.
- **Compromised IP Addresses:** 7 days initial TTL. Max lifetime: 14 days.

### 7.2 Strict Active Verification Requirement
- An indicator's `expires_at` timestamp is **extended ONLY when an explicit successful verification result is recorded**:
  - `verification_status: "online" | "accessible"`
  - `verified_at`: ISO timestamp of the actual active probe
  - `verification_source`: scanner or feed probe that validated the live endpoint
- Stale feed refreshes, historical republishing, HTTP 304 Not Modified, or repeat observations that lack a fresh verification probe must **never** extend an indicator's expiration timestamp.

### 7.3 Controlled Tombstone Reinstatement Procedure
- Revoked false-positive indicators are protected by a **90-day cooldown period** in `revocation_tombstones`. Stale feed re-introductions during the cooldown are dropped automatically.
- **Controlled Reinstatement:** If a previously benign domain is legitimately compromised months later:
  1. An administrator can execute an authenticated override in `admin.tsx`, OR
  2. An automated review requires independent corroboration across $\ge 2$ distinct upstream families with fresh, verified active malware payloads.
  3. The tombstone is marked with `reinstated_at` and a complete audit trail record.

---

## 8. Delta Protocol, Version Negotiation & Client Fallback

### 8.1 Inspection of Stage 2.5 Codebase
1. **`src/lib/detector/manifest.ts`:**
   - `createCanonicalManifestString` builds a strict pipe-delimited string of 8 fields (`v`, `b`, `seq`, `compiled`, `expires`, `sha256`, `size`, `key`).
   - Modifying fields inside `manifest_version: 1` invalidates Ed25519 signatures on existing Stage 2.5 clients.
2. **`src/lib/intelligence/client-store.ts`:**
   - Stores currently managed in IndexedDB: `keywords`, `tlds`, `trusted_domains`, `metadata`.
   - **There is currently NO `threat_indicators` store in IndexedDB!**
   - Stage 2.6 requires an IndexedDB schema migration (v1 $\rightarrow$ v2) in `client-store.ts` before threat feed IOCs can be persisted.

### 8.2 Version-Negotiated Client Fallback Contract
```
┌─────────────────────────────────────────────────────────────────────────────┐
│                          CLIENT FALLBACK MATRIX                             │
├──────────────────────────────┬──────────────────────────────────────────────┤
│ Scenario                     │ Exact Client Behavior                        │
├──────────────────────────────┼──────────────────────────────────────────────┤
│ Client Requests Updates      │ Client sends headers:                        │
│                              │ `x-shieldone-sequence: <seq>`,               │
│                              │ `x-shieldone-manifest-version: 1`.           │
├──────────────────────────────┼──────────────────────────────────────────────┤
│ Server Has Delta Available   │ Server evaluates client version header:      │
│                              │ - If client supports v2 deltas: send delta.  │
│                              │ - If client requests v1: return full v1 snapshot│
├──────────────────────────────┼──────────────────────────────────────────────┤
│ Unsupported Manifest Version │ Client rejects manifest via                  │
│ (v2 delta sent to v1 client) │ `validateManifestMetadata` and issues        │
│                              │ fallback request to `/api/intelligence/      │
│                              │ bundle?mode=full&format=v1`.                 │
├──────────────────────────────┼──────────────────────────────────────────────┤
│ Missing Delta Base Sequence  │ Client rejects delta and issues fallback     │
│ or Sequence Gap (>1)         │ request for full snapshot.                   │
├──────────────────────────────┼──────────────────────────────────────────────┤
│ Signature or SHA-256 Failure │ Atomic transaction aborts. Local database    │
│                              │ preserved untouched. Records error.          │
├──────────────────────────────┼──────────────────────────────────────────────┤
│ Full Snapshot Application    │ Atomically replaces `threat_indicators`.     │
│                              │ NEVER overwrites or wipes unrelated Stage 2.5│
│                              │ stores (`keywords`, `tlds`, `trusted_domains`)│
└──────────────────────────────┴──────────────────────────────────────────────┘
```

---

## 9. Security, SSRF Defense & Resource Protections

1. **SSRF Defense:**
   - Ingestion worker restricts requests to hardcoded whitelist domains (`urlhaus.abuse.ch`, `threatfox.abuse.ch`).
   - Pre-fetch DNS resolution check: Resolves hostname and verifies the IP is a public routable address. Rejects private, loopback, link-local, and cloud metadata IPs (`127.0.0.0/8`, `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`, `169.254.169.254`, `::1`, `fc00::/7`).
   - Disables automatic HTTP redirects; redirects require re-validation against the same SSRF/DNS filter.
2. **Resource & Parser Ceilings:**
   - 30 MB max response body size limit.
   - Stream processing with a 128 MB maximum memory ceiling.
   - 30s connection timeout; 60s execution timeout.
3. **Workflow Hardening:**
   - Least privilege: `permissions: { contents: read, id-token: write }`.
   - Signing private key (`SHIELDONE_SIGNING_KEY_HEX`) injected strictly in-memory during compilation step, never written to disk or logs.
   - Published bundles use content-addressed immutable filenames (`bundle-<sequence>-<sha256>.bin`).

---

## 10. Cost Projections & Billing Thresholds

*Note: All figures are projected engineering estimates based on stated assumptions, not contractual quotas or pricing guarantees.*

### 10.1 Workload Calculation Arithmetic
- **Feeds:** 2 active feeds (URLhaus and ThreatFox).
- **Total Ingestion Runs:** 2 feeds $\times$ 12 runs/day (every 2 hours) = **24 total runs/day** (12 runs per feed).
- **Unchanged Runs (HTTP 304):** ~75% of runs detect no upstream changes = **18 unchanged runs/day** (9 per feed) $\rightarrow$ 0 indicator writes.
- **Modified Runs (HTTP 200 with new data):** **6 modified runs/day total** (3 modified runs per feed).
- **Itemized Writes per Modified Run:**
  - Staging writes: 150 changed indicators $\times$ 1 write = 150 writes.
  - Materialization writes: 150 indicators $\times$ 1 write = 150 writes.
  - Observation records: 150 records $\times$ 1 write = 150 writes.
  - Checkpoint and snapshot metadata writes: ~20 writes.
  - *Total per modified run:* $\approx 470\text{ writes}$.
- **Daily Ingestion Writes:** $6 \text{ modified runs} \times 470 \text{ writes} \approx 2,820 \text{ writes/day}$.
- **Contention, Retries & Index Overhead:** Adding ~10% transaction retry overhead and index updates brings projected daily writes to **$\approx 3,500\text{ to }5,000\text{ writes/day}$** during active campaign updates (well within Firestore’s 20,000 free daily write quota).
- **Storage Calculation:**
  - Active indicators: ~25,000 active indicators $\times$ 1 KB per document $\approx 25\text{ MB}$.
  - Observations: Retained for 90 days. $\approx 100\text{ MB}$ total document storage (within 1 GiB free tier).

```
┌─────────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│                                       INFRASTRUCTURE COST & QUOTA MODEL                                     │
├──────────────────────┬───────────────────────────────┬───────────────────────────────┬──────────────────────┤
│ Service              │ Free Monthly Tier             │ Estimated Monthly Usage       │ Risk & Mitigation    │
├──────────────────────┼───────────────────────────────┼───────────────────────────────┼──────────────────────┤
│ GitHub Actions       │ 2,000 runner minutes/mo       │ 2 feeds every 2h:             │ Overages: $0.008/min │
│ (Private Repo)       │                               │ 12 runs/day × 2.5 min =       │ Mitigation: 3h cron  │
│                      │                               │ ~900 min/mo (45% of quota)    │ if minutes exceed 80%│
├──────────────────────┼───────────────────────────────┼───────────────────────────────┼──────────────────────┤
│ Firebase Firestore   │ - 20,000 writes/day           │ Ingestion: 3,500-5,000 writes │ Overages: $0.18/100K │
│                      │ - 50,000 reads/day            │ Reads: ~2,500 reads/day       │ Mitigation: HTTP 304 │
│                      │ - 1 GiB stored data           │ Storage: ~125 MB total docs   │ caching skips writes │
├──────────────────────┼───────────────────────────────┼───────────────────────────────┼──────────────────────┤
│ Firebase Storage &   │ - 5 GB stored                 │ Bundles: ~50 MB stored        │ Overages: $0.12/GB   │
│ Bandwidth (CDN)      │ - 1 GB/day egress (30 GB/mo)  │ Full bundle: ~2 MB            │ Mitigation: Deltas   │
│                      │                               │ 1,000 users × 50 KB delta =   │ reduce egress by 97%;│
│                      │                               │ 50 MB/day (5% of quota)       │ 304 caching for idle │
├──────────────────────┼───────────────────────────────┼───────────────────────────────┼──────────────────────┤
│ Vercel Serverless    │ - 100,000 invocations/mo      │ Manifest checks: ~30,000/mo   │ Overages: Pro tier   │
│                      │ - 10-15s execution timeout    │ Execution: <50ms per check    │ Ingestion runs on    │
│                      │                               │                               │ GitHub Actions       │
└──────────────────────┴───────────────────────────────┴───────────────────────────────┴──────────────────────┘
```

---

## 11. Testing Requirements & Acceptance Gates

Stage 2.6 requires passing the following mandatory test suites before deployment:
1. **Snapshot Staging & Materialized Promotion:** Incomplete or aborted snapshot ingestion preserves previous active snapshot. Active pointer updates only after 100% validation. Queries read only from promoted pointer.
2. **Duplicate Ingestion:** Re-running the same feed payload produces 0 duplicate records across source records, observations, and indicators.
3. **Interrupted Batch Recovery:** Simulating worker crash midway through a snapshot resumes cleanly from checkpoint without data corruption.
4. **Fencing Verification in Every Batch:** Writes carrying an outdated `lock_generation` fail transaction preconditions, both in staging batches and promotion.
5. **Expired Worker Takeover:** Verifies that a worker aborts if lease is expired (`Date.now() >= expires_at_ms`), even if no newer generation was acquired yet.
6. **Snapshot Change Detection:** Changing the remote ETag mid-job safely resets the checkpoint to line 0 of the new snapshot.
7. **Conservative URL Normalization:** Case, repeated slashes, reserved percent-encoded characters, and duplicate query parameter order are preserved verbatim in `lookup_value`.
8. **UTS #39 Confusable Detection Tests:**
   - Invalid labels (e.g. $>63$ chars, leading/trailing hyphens, consecutive hyphens in positions 3-4 not starting with `xn--`).
   - Unicode / Punycode reciprocal mapping using `tr46`.
   - Mixed scripts within a single label (e.g. Latin mixed with Cyrillic).
   - Confusable character mapping targeting protected brand targets.
   - Legitimate non-confusable single-script IDN domains (e.g. genuine Hindi, Japanese, or Arabic domains).
9. **Feed Scope Enforcement:** Verifies URLhaus and ThreatFox indicators are classified strictly as `malware` or `c2`, never phishing.
10. **Controlled Tombstone Override:** Verifies 90-day cooldown enforcement and administrative audit trail on reinstatement.
11. **Delta Protocol & Version Negotiation:** Verifies fallback endpoint requests full v1 snapshot when client requests v1 format.
12. **Signature & Hash Verification Failures:** Corrupted manifest signatures or tampered payload hashes preserve existing databases.
13. **Store Isolation:** Applying a full or delta bundle preserves existing Stage 2.5 `keywords`, `tlds`, and `trusted_domains` stores untouched.

---

## 12. Phased Implementation Sequence (8 Incremental Steps)

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                   STAGE 2.6 INCREMENTAL IMPLEMENTATION SEQUENCE             │
├──────────┬─────────────────────────────┬────────────────────────────────────┤
│ Step     │ Work Area                   │ Approval Gate                      │
├──────────┼─────────────────────────────┼────────────────────────────────────┤
│ Step 2.6.1│ Firestore schema, models,   │ Review & test schema models,       │
│          │ indexes, and security rules │ locks, staging namespaces, & rules.│
├──────────┼─────────────────────────────┼────────────────────────────────────┤
│ Step 2.6.2│ Feed registry & safe        │ Test URLhaus stream staging, SSRF  │
│          │ ingestion for URLhaus (1st) │ defense, and bounded transactions. │
├──────────┼─────────────────────────────┼────────────────────────────────────┤
│ Step 2.6.3│ ThreatFox ingestion &       │ Test JSON parsing, malware scope,  │
│          │ lineage-aware normalization │ and exact parameter preservation.  │
├──────────┼─────────────────────────────┼────────────────────────────────────┤
│ Step 2.6.4│ Correlation, lifecycle,     │ Test multi-family scoring, TTL     │
│          │ expiry & tombstones         │ verification probes, & tombstones. │
├──────────┼─────────────────────────────┼────────────────────────────────────┤
│ Step 2.6.5│ Full signed bundle compiler │ Test Ed25519 signing and canonical │
│          │                             │ manifest generation before deltas. │
├──────────┼─────────────────────────────┼────────────────────────────────────┤
│ Step 2.6.6│ IndexedDB v2 migration &    │ Test schema migration in client-   │
│          │ offline persistence         │ store preserving existing stores.  │
├──────────┼─────────────────────────────┼────────────────────────────────────┤
│ Step 2.6.7│ Distribution API, admin     │ Test HTTP 304, v1/v2 negotiation,  │
│          │ dashboard & delta protocol  │ and admin health dashboard.        │
├──────────┼─────────────────────────────┼────────────────────────────────────┤
│ Step 2.6.8│ End-to-end integration &    │ Android SPA and Web build checks,  │
│          │ device verification         │ zero regression verification.      │
└──────────┴─────────────────────────────┴────────────────────────────────────┘
```

---

*End of Stage 2.6 Architecture v2.1.4. Application source code remains completely unmodified. Awaiting push verification and approval before Step 2.6.1.*
