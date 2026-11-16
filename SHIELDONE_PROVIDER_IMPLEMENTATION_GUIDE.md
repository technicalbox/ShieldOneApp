# ShieldOne — Provider Implementation Guide
**Technical Specification & Integration Manual**  
**Document Revision:** 1.0.0  
**Target:** Engineering, DevOps & Threat Operations

---

## 1. Overview & Architectural Principles

ShieldOne aggregates threat intelligence from multiple global providers into a single, canonical indicator schema. All network requests use SSRF-safe HTTP clients (`safeFetchFeed`) with DNS resolution filtering, payload streaming caps (30 MB max), and distributed fencing lease management.

API credentials reside **exclusively on the backend** (`.env` or Cloud Secrets Manager). No third-party provider API keys are ever bundled into Android client APKs or frontend web assets.

---

## 2. Provider Specifications

### 2.1 abuse.ch URLhaus
- **Purpose**: Malware payload distribution URL intelligence.
- **Official Documentation**: `https://urlhaus.abuse.ch/api/`
- **Authentication**: `Auth-Key: <ABUSECH_AUTH_KEY>` (obtainable free at `https://auth.abuse.ch/`).
- **Endpoints**:
  - Bulk Export: `https://urlhaus-api.abuse.ch/v2/files/exports/{AUTH_KEY}/recent.csv`
  - URL Lookup API: `POST https://urlhaus-api.abuse.ch/v1/url/` (payload: `url=<ENCODED_URL>`)
  - Recent URLs API: `POST https://urlhaus-api.abuse.ch/v1/urls/recent/`
- **Implementation File**: `src/server/intelligence/urlhaus-worker.ts`
- **Parser**: `parseUrlhausCsvLine(line: string)`
- **Normalization**: `computeLookupValue(url)` preserves exact query keys, values, and path casing while lowercasing protocol and hostname.
- **Sync Cadence**: Hourly (database dumps generated every 5 minutes by abuse.ch).
- **TTL**: 14 days for malware URLs.

### 2.2 abuse.ch ThreatFox
- **Purpose**: Malware-associated IOCs (C2 IPs, domains, botnet endpoints, malware delivery URLs).
- **Official Documentation**: `https://threatfox.abuse.ch/api/`
- **Authentication**: `Auth-Key: <ABUSECH_AUTH_KEY>`.
- **Endpoints**:
  - Bulk Recent Export: `https://threatfox-api.abuse.ch/v2/files/exports/{AUTH_KEY}/recent.csv`
  - IOC Search API: `POST https://threatfox-api.abuse.ch/api/v1/`
    ```json
    {
      "query": "search_ioc",
      "search_term": "185.220.101.5",
      "exact_match": true
    }
    ```
- **Implementation File**: `src/server/intelligence/threatfox-worker.ts`
- **Parser**: `parseThreatFoxPayload(text: string)` handles both CSV and JSON formats.
- **Expiration Policy (May 2025 Policy)**: IOCs older than 6 months are flagged as expired to eliminate stale cloud IP false positives.
- **Sync Cadence**: Hourly.
- **TTL**: 14 days active retention window.

### 2.3 PhishTank
- **Purpose**: Verified phishing URLs and target impersonation telemetry.
- **Official Documentation**: `https://phishtank.org/developer_info.php`
- **Authentication**: `PHISHTANK_APP_KEY` environment variable.
- **Endpoints**:
  - Bulk Dump: `https://data.phishtank.com/data/{APP_KEY}/online-valid.json`
  - Real-time Lookup API: `POST https://checkurl.phishtank.com/checkurl/`
    ```
    url=https://example.com/login&format=json&app_key=YOUR_KEY
    ```
- **Implementation File**: `src/server/intelligence/phishtank-worker.ts`
- **Parser**: `parsePhishTankRecord(raw: any)` parses `phish_id`, `url`, `target`, `verified`, `online`.
- **Derived Variants**: Automatically extracts hostname as `subdomain_variant` for domain-level defense.
- **Sync Cadence**: 24 Hours.
- **TTL**: 7 days (phishing websites are typically taken down within 48-72 hours).

### 2.4 OpenPhish Community Feed
- **Purpose**: Real-time phishing URL intelligence stream.
- **Official Website**: `https://openphish.com/`
- **Feed Endpoint**: `https://openphish.com/feed.txt`
- **Licensing Constraint (Safeguard 2)**: Non-commercial only. Disabled by default in ShieldOne production feed registry (`enabled: false`, `health_status: "disabled"`).
- **Implementation File**: `src/server/intelligence/openphish-worker.ts`
- **Parser**: `parseOpenPhishPayload(text: string)` validates protocol (`http://` or `https://`).
- **Sync Cadence**: 12 Hours.
- **TTL**: 12 Hours (matches OpenPhish rotation cycle).

### 2.5 abuse.ch MalwareBazaar
- **Purpose**: Malware file hashes (SHA256, SHA1, MD5) and malware family signatures.
- **Official Documentation**: `https://bazaar.abuse.ch/api/`
- **Authentication**: `Auth-Key: <ABUSECH_AUTH_KEY>`.
- **Endpoints**:
  - Recent Samples: `POST https://mb-api.abuse.ch/api/v1/` (`query=get_recent&selector=100`)
  - File Hash Lookup: `POST https://mb-api.abuse.ch/api/v1/` (`query=get_info&hash=<HASH>`)
- **Implementation File**: `src/server/intelligence/malwarebazaar-worker.ts`
- **Parser**: `parseMalwareBazaarEntry(entry: any)` normalizes SHA256 as primary key and records SHA1/MD5 in `known_raw_variants`.
- **Sync Cadence**: Hourly.
- **TTL**: 90 days (cryptographic hashes remain permanently malicious).

### 2.6 abuse.ch Feodo Tracker
- **Purpose**: Active C2 botnet IP blocklist (Dridex, Emotet, QakBot, TrickBot).
- **Official Documentation**: `https://feodotracker.abuse.ch/blocklist/`
- **Authentication**: None required for public download endpoints.
- **Endpoints**:
  - JSON Blocklist: `https://feodotracker.abuse.ch/downloads/ipblocklist.json`
  - Text Blocklist: `https://feodotracker.abuse.ch/downloads/ipblocklist.txt`
- **Implementation File**: `src/server/intelligence/feodotracker-worker.ts`
- **Security Guard**: `isPrivateIp(ip)` strictly filters out RFC 1918 (10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16), loopback (127.0.0.0/8), and link-local (169.254.0.0/16) addresses.
- **Sync Cadence**: Hourly.
- **TTL**: 14 days.

### 2.7 abuse.ch SSLBL
- **Purpose**: Malicious SSL/TLS certificate SHA1 fingerprints and TLS client JA3 fingerprints.
- **Official Documentation**: `https://sslbl.abuse.ch/`
- **Authentication**: None required for public download endpoints.
- **Endpoints**:
  - Certificate SHA1: `https://sslbl.abuse.ch/blacklist/sslblacklist.csv`
  - TLS Client JA3: `https://sslbl.abuse.ch/blacklist/ja3_fingerprints.csv`
- **Implementation File**: `src/server/intelligence/sslbl-worker.ts`
- **Strict Format Separation (Safeguard 4)**:
  - SHA1 certificate fingerprints (`certificate_fingerprint`): 40-character hex.
  - JA3 client fingerprints (`ja3_fingerprint`): 32-character MD5 hex.
- **Sync Cadence**: 24 Hours.
- **TTL**: 90 days.

### 2.8 MISP OSINT Feeds (CIRCL & Botvrij)
- **Purpose**: Open Source Intelligence event catalogs (URLs, domains, IPs, file hashes).
- **Official Documentations**:
  - CIRCL: `https://www.circl.lu/doc/misp/feed-osint/`
  - Botvrij: `https://www.botvrij.eu/data/feed-osint/`
- **Feed Structure**:
  - `manifest.json`: Lists event UUIDs, metadata, and timestamps.
  - `{UUID}.json`: Full MISP event containing `Attribute[]` array.
- **Implementation File**: `src/server/intelligence/misp-feed-adapter.ts`
- **Attribute Mapping**:
  - `url` -> `IndicatorType: "url"`
  - `domain`, `hostname` -> `IndicatorType: "domain"`
  - `ip-dst`, `ip-src` -> `IndicatorType: "ip"` (with `isPrivateIp` filtering)
  - `sha256`, `sha1`, `md5` -> Normalized file hash indicator types
- **Sync Cadence**: 24 Hours.
- **TTL**: 30 days.

---

## 3. Ingestion Lifecycle & Validation Gate

All workers execute an ACID-compliant, 7-stage pipeline:

```
[1. Lease Acquisition] (60s lease with monotonic fencing token)
         │
         ▼
[2. SSRF-Safe Download] (safeFetchFeed with IP & Hostname allowlist)
         │
         ▼
[3. Snapshot Staging] (SHA-256 payload snapshot, isolated namespace)
         │
         ▼
[4. Bounded Batch Stage] (Batches of <= 200 records per transaction)
         │
         ▼
[5. Validation Gate] (Malformed record rate must be < 5%)
         │
         ▼
[6. Materialization] (Versioned threat_indicators with snapshot_id)
         │
         ▼
[7. Atomic Pointer Promotion] (Single active_snapshot_id update in feed_registry)
```
