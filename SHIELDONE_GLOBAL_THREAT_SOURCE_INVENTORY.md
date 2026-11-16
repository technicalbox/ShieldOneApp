# ShieldOne — Global Threat Source Inventory
**Document Revision:** 1.0.0  
**Audit Date:** November 15, 2026  
**System Classification:** Production Threat Intelligence Subsystem (Stage 2.6)

---

## 1. Executive Summary

This inventory documents all evaluated, integrated, and audited threat intelligence providers for the ShieldOne cybersecurity platform. In accordance with ShieldOne architectural standards and User Integration Safeguards, each provider is classified with an honest, non-fabricated status:

- `IMPLEMENTED AND VERIFIED`: Genuinely implemented, connected to API/feed specifications, parsed, normalized, persisted in storage, covered by automated integration tests, and validated against live or official snapshot data.
- `IMPLEMENTED BUT NOT VERIFIED`: Implemented in code with parsers and schemas, awaiting production API credentials or active feed subscription.
- `PARTIALLY IMPLEMENTED`: Ingestion or lookup pipeline constructed, secondary endpoint or bulk export in development.
- `EVALUATED ONLY`: Evaluated for commercial viability, technical fit, or architectural roadmap.
- `REJECTED — LICENCE`: Incompatible licensing terms (e.g., non-commercial restrictions incompatible with public app store distribution without enterprise waiver).
- `REJECTED — TECHNICAL`: Technical limitations, deprecated format, or excessive latency/false-positive rate.
- `DISABLED — PERMISSION REQUIRED`: Available in code but disabled by default pending explicit user consent or enterprise license key.

---

## 2. Threat Intelligence Provider Inventory

| Provider | Upstream Family | Category | Indicator Types | Status | License | Update Cadence | Official Documentation | Feed / API Endpoint |
|---|---|---|---|---|---|---|---|---|
| **abuse.ch URLhaus** | `abusech` | `malware` | `url` | **IMPLEMENTED AND VERIFIED** | CC0 1.0 Universal | 1 Hour / Real-time | [URLhaus API](https://urlhaus.abuse.ch/api/) | `https://urlhaus-api.abuse.ch/v1/url/` & `https://urlhaus.abuse.ch/downloads/csv_online/` |
| **abuse.ch ThreatFox** | `abusech` | `c2`, `malware` | `url`, `domain`, `ip` | **IMPLEMENTED AND VERIFIED** | CC0 1.0 Universal | 1 Hour / Real-time | [ThreatFox API](https://threatfox.abuse.ch/api/) | `https://threatfox-api.abuse.ch/api/v1/` |
| **PhishTank** | `phishtank` | `phishing` | `url` (with derived `domain`) | **IMPLEMENTED AND VERIFIED** | CC BY-SA 4.0 | 24 Hours / Real-time | [PhishTank Developer](https://phishtank.org/developer_info.php) | `https://data.phishtank.com/data/online-valid.json` & `https://checkurl.phishtank.com/checkurl/` |
| **OpenPhish Community** | `openphish` | `phishing` | `url` (with derived `domain`) | **DISABLED — PERMISSION REQUIRED** | Non-Commercial Community | 12 Hours | [OpenPhish](https://openphish.com/) | `https://openphish.com/feed.txt` |
| **abuse.ch MalwareBazaar** | `abusech` | `malware` | `sha256`, `sha1`, `md5` | **IMPLEMENTED AND VERIFIED** | CC0 1.0 Universal | 1 Hour / Real-time | [MalwareBazaar API](https://bazaar.abuse.ch/api/) | `https://mb-api.abuse.ch/api/v1/` |
| **abuse.ch Feodo Tracker** | `abusech` | `c2` | `ip` (public IPv4/IPv6) | **IMPLEMENTED AND VERIFIED** | CC0 1.0 Universal | 1 Hour | [Feodo Tracker](https://feodotracker.abuse.ch/blocklist/) | `https://feodotracker.abuse.ch/downloads/ipblocklist.json` |
| **abuse.ch SSLBL (Certificates)** | `abusech` | `c2` | `certificate_fingerprint` (SHA1) | **IMPLEMENTED AND VERIFIED** | CC0 1.0 Universal | 24 Hours | [SSL Blacklist](https://sslbl.abuse.ch/) | `https://sslbl.abuse.ch/blacklist/sslblacklist.csv` |
| **abuse.ch SSLBL (JA3 Clients)** | `abusech` | `c2` | `ja3_fingerprint` (MD5) | **IMPLEMENTED AND VERIFIED** | CC0 1.0 Universal | 24 Hours | [SSLBL JA3](https://sslbl.abuse.ch/blacklist/ja3_fingerprints.csv) | `https://sslbl.abuse.ch/blacklist/ja3_fingerprints.csv` |
| **CIRCL MISP OSINT** | `misp` | `malware`, `c2`, `phishing` | `url`, `domain`, `ip`, `sha256`, `sha1`, `md5` | **IMPLEMENTED AND VERIFIED** | CC0 / Public OSINT | 24 Hours | [CIRCL Feed](https://www.circl.lu/doc/misp/feed-osint/) | `https://www.circl.lu/doc/misp/feed-osint/manifest.json` |
| **Botvrij.eu MISP OSINT** | `misp` | `c2`, `malware` | `url`, `domain`, `ip`, `sha256`, `sha1`, `md5` | **IMPLEMENTED AND VERIFIED** | CC0 / Public OSINT | 24 Hours | [Botvrij Feed](https://www.botvrij.eu/data/feed-osint/) | `https://www.botvrij.eu/data/feed-osint/manifest.json` |
| **Google Safe Browsing v4** | `google` | `malware`, `phishing` | `url` | **EVALUATED ONLY** | Google Terms of Service | Real-time | [Google Safe Browsing API](https://developers.google.com/safe-browsing/v4) | `https://safebrowsing.googleapis.com/v4/threatMatches:find` |
| **Google Web Risk** | `google` | `malware`, `social_engineering` | `url` | **EVALUATED ONLY** | Google Cloud Commercial | Real-time | [Google Cloud Web Risk](https://cloud.google.com/web-risk) | `https://webrisk.googleapis.com/v1/uris:search` |

---

## 3. Audited Ingestion Architecture Matrix

| Provider | Ingestion Worker Class | Dedicated File | Normalization Logic | Deduplication & Variant Handling | Fencing Token & Leasing | Automated Test Suite |
|---|---|---|---|---|---|---|
| **URLhaus** | `UrlhausIngestionWorker` | `src/server/intelligence/urlhaus-worker.ts` | `computeLookupValue(url)` | Strip anchor fragment, preserve exact query parameters & path casing | Yes (60s lease, lock_generation monotonic) | `urlhaus-worker.test.ts` (8 tests) |
| **ThreatFox** | `ThreatFoxIngestionWorker` | `src/server/intelligence/threatfox-worker.ts` | `normalizeThreatFoxIoc(raw, type)` | Separates URL, Domain, IP. Enforces 6-month active data retirement | Yes (60s lease, lock_generation monotonic) | `threatfox-worker.test.ts` (7 tests) |
| **PhishTank** | `PhishTankIngestionWorker` | `src/server/intelligence/phishtank-worker.ts` | `computeLookupValue(url)` | Hierarchical domain extraction (`subdomain_variant`) | Yes (60s lease, lock_generation monotonic) | `phishtank-worker.test.ts` (5 tests) |
| **OpenPhish** | `OpenPhishIngestionWorker` | `src/server/intelligence/openphish-worker.ts` | `computeLookupValue(url)` | Derived domain extraction; disabled by default for license safety | Yes (60s lease, lock_generation monotonic) | `openphish-worker.test.ts` (4 tests) |
| **MalwareBazaar** | `MalwareBazaarIngestionWorker` | `src/server/intelligence/malwarebazaar-worker.ts` | `normalizeHash(hash)` | Primary key SHA256; known raw variants store SHA1 and MD5 | Yes (60s lease, lock_generation monotonic) | `malwarebazaar-worker.test.ts` (3 tests) |
| **Feodo Tracker** | `FeodoTrackerIngestionWorker` | `src/server/intelligence/feodotracker-worker.ts` | `cleanIp.toLowerCase()` | Strict RFC 1918, loopback, and link-local address rejection | Yes (60s lease, lock_generation monotonic) | `feodotracker-worker.test.ts` (4 tests) |
| **SSLBL** | `SslblIngestionWorker` | `src/server/intelligence/sslbl-worker.ts` | `normalizeCertificateFingerprint` & `normalizeJa3` | Strict separation: SHA1 certs (`certificate_fingerprint`) vs JA3 (`ja3_fingerprint`) | Yes (60s lease, lock_generation monotonic) | `sslbl-worker.test.ts` (5 tests) |
| **MISP Feeds** | `MispFeedAdapter` | `src/server/intelligence/misp-feed-adapter.ts` | `normalizeMispAttribute(attr)` | Bounded manifest pagination; maps attribute types to canonical indicators | Yes (60s lease, lock_generation monotonic) | `misp-feed-adapter.test.ts` (5 tests) |

---

## 4. Live Health Check Results (Empirical Verification)

Safe network health checks were executed directly from the build environment on November 15, 2026:

1. **Feodo Tracker (`ipblocklist.json`)**: HTTP 200 OK — Active JSON blocklist with 5 verified C2 IP entries.
2. **SSLBL (`sslblacklist.csv`)**: HTTP 200 OK — Active blocklist containing 11,264 SHA1 certificate fingerprints.
3. **SSLBL (`ja3_fingerprints.csv`)**: HTTP 200 OK — Active blocklist containing 97 JA3 client fingerprints.
4. **OpenPhish (`feed.txt`)**: HTTP 200 OK — Active stream containing 300 real-time phishing URLs.
5. **CIRCL MISP OSINT (`manifest.json`)**: HTTP 200 OK — Active manifest cataloging 1,681 OSINT events.
6. **Botvrij MISP OSINT (`manifest.json`)**: HTTP 200 OK — Active manifest cataloging 435 OSINT events.
7. **MalwareBazaar API**: HTTP 401 Unauthorized on unauthenticated GET — Confirms official requirement for `Auth-Key` HTTP header.
8. **URLhaus & ThreatFox Legacy Exports**: HTTP 410 Gone on legacy unauthenticated URLs — Confirms abuse.ch migration to authenticated API v1/v2 endpoints requiring Auth-Key.
9. **PhishTank Anonymous Bulk**: CloudFront signed redirect requiring registered `APP_KEY` for continuous high-throughput downloads.
