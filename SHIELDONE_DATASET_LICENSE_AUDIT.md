# ShieldOne — Dataset License & Redistribution Audit
**Legal, Licensing & Commercial Compliance Audit**  
**Document Revision:** 1.0.0  
**Audit Date:** November 15, 2026

---

## 1. Compliance Mandate

ShieldOne is designed for distribution across web, cloud, and mobile application platforms (including Google Play Store and enterprise deployments). Consequently, every threat intelligence dataset and feed consumed by ShieldOne must be rigorously audited for:

1. **Commercial Use Authorization**: Can the data be used in a commercial product, SaaS backend, or distributed application?
2. **Attribution Requirements**: What notice or attribution must be published or preserved?
3. **Share-Alike / Copyleft Restrictions**: Does the license impose derivative redistribution conditions on ShieldOne?
4. **Third-Party API Resale Terms**: Does fair use apply, or is an enterprise subscription required for high-volume commercial queries?

---

## 2. Provider-by-Provider License Audit

### 2.1 abuse.ch Providers (URLhaus, ThreatFox, MalwareBazaar, Feodo Tracker, SSLBL)
- **Official License**: Creative Commons Zero 1.0 Universal (CC0 1.0)
- **Legal URL**: `https://creativecommons.org/publicdomain/zero/1.0/`
- **Commercial Use**: **PERMITTED** (Public domain dedication).
- **Attribution Required**: **NO** (Legally waived, but ShieldOne preserves provenance attribution to support the abuse.ch community).
- **Redistribution**: **PERMITTED**.
- **Commercial API Fair-Use Term**: abuse.ch provides the community API free of charge under fair-use principles. Heavy commercial redistribution or high-throughput API automation may require an enhanced abuse.ch commercial subscription from Spamhaus/abuse.ch.
- **Approval Status**: **APPROVED FOR COMMERCIAL DISTRIBUTION**.

### 2.2 PhishTank (Cisco Talos / OpenDNS)
- **Official License**: Creative Commons Attribution-ShareAlike 4.0 International (CC BY-SA 4.0)
- **Legal URL**: `https://creativecommons.org/licenses/by-sa/4.0/`
- **Commercial Use**: **PERMITTED** with attribution and share-alike terms for derivative database works.
- **Attribution Required**: **YES**. ShieldOne must display: *"PhishTank data courtesy of PhishTank / Cisco Talos."*
- **Redistribution**: **PERMITTED** under share-alike conditions.
- **Approval Status**: **APPROVED WITH ATTRIBUTION**.

### 2.3 OpenPhish Community Feed
- **Official License**: OpenPhish Terms of Use — Community Edition
- **Legal URL**: `https://openphish.com/terms.html`
- **Commercial Use**: **PROHIBITED** without paid commercial subscription.
- **Terms Summary**: The free `feed.txt` is licensed exclusively for non-commercial, academic, and personal cybersecurity research.
- **ShieldOne Architectural Enforcement (Safeguard 2)**:
  - The OpenPhish worker (`openphish-worker.ts`) is fully implemented and tested.
  - In `feed-service.ts`, OpenPhish is explicitly seeded with `enabled: false` and `health_status: "disabled"`.
  - The feed orchestrator skips OpenPhish runs unless an explicit commercial license flag (`OPENPHISH_COMMERCIAL_LICENSE_ACCEPTED=true`) is configured in the backend environment.
- **Approval Status**: **DISABLED BY DEFAULT — COMMERCIAL PERMISSION REQUIRED**.

### 2.4 CIRCL MISP OSINT Feed
- **Publisher**: Computer Incident Response Center Luxembourg (CIRCL)
- **License**: Open Source Intelligence (CC0 1.0 Public Domain)
- **Legal URL**: `https://www.circl.lu/doc/misp/feed-osint/`
- **Commercial Use**: **PERMITTED**.
- **Attribution Required**: Recommended, not legally mandated.
- **Approval Status**: **APPROVED FOR DEFENSIVE CYBERSECURITY USAGE**.

### 2.5 Botvrij.eu MISP OSINT Feed
- **Publisher**: Botvrij.eu project (in cooperation with Dutch NCSC-NL)
- **License**: Open Source Community OSINT (CC0 1.0)
- **Legal URL**: `https://www.botvrij.eu/data/feed-osint/`
- **Commercial Use**: **PERMITTED**.
- **Attribution Required**: Recommended.
- **Approval Status**: **APPROVED FOR DEFENSIVE CYBERSECURITY USAGE**.

### 2.6 Google Safe Browsing API v4 & Google Web Risk (Evaluated Only)
- **Publisher**: Google LLC
- **Terms of Service**:
  - Google Safe Browsing v4 is governed by the Google API Terms of Service, which restricts use in commercial enterprise security products without an enterprise agreement.
  - Google Cloud Web Risk is Google's commercially supported enterprise threat-reputation API. It requires a Google Cloud billing account and per-lookup pricing.
- **Architectural Decision**: Kept in `EVALUATED ONLY` status. ShieldOne's offline, privacy-first threat database operates independently without dependency on proprietary Google Safe Browsing lookups.
- **Approval Status**: **EVALUATED ONLY — NOT ACTIVE IN DEFAULT REGISTRY**.

---

## 3. Compliance Summary Table

| Source | License | Commercial Permitted | Attribution Required | Status in ShieldOne |
|---|---|:---:|:---:|---|
| **URLhaus** | CC0 1.0 Universal | Yes | No (voluntary) | Active / Enabled |
| **ThreatFox** | CC0 1.0 Universal | Yes | No (voluntary) | Active / Enabled |
| **PhishTank** | CC BY-SA 4.0 | Yes | Yes (attributed) | Active / Enabled |
| **OpenPhish** | Non-Commercial | **No** | Yes | **Disabled by Default** |
| **MalwareBazaar** | CC0 1.0 Universal | Yes | No (voluntary) | Active / Enabled |
| **Feodo Tracker** | CC0 1.0 Universal | Yes | No (voluntary) | Active / Enabled |
| **SSLBL** | CC0 1.0 Universal | Yes | No (voluntary) | Active / Enabled |
| **CIRCL MISP** | CC0 1.0 OSINT | Yes | No (voluntary) | Active / Enabled |
| **Botvrij MISP** | CC0 1.0 OSINT | Yes | No (voluntary) | Active / Enabled |
| **Google Safe Browsing** | Google API Terms | Restricted | Mandatory | Evaluated Only |
| **Google Web Risk** | Google Cloud Commercial | Paid SaaS | Mandatory | Evaluated Only |
