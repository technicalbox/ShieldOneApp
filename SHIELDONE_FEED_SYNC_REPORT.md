# ShieldOne — Feed Synchronization & Scheduler Report
**Automated Feed Ingestion, Scheduler Cadence & Resilience Operations**  
**Document Revision:** 1.0.0  
**Audit Date:** November 15, 2026

---

## 1. Synchronization Architecture

ShieldOne automates threat intelligence ingestion through a coordinated synchronization architecture:

```
                  ┌──────────────────────────────┐
                  │     FeedSyncScheduler        │
                  │  (src/.../sync-scheduler.ts) │
                  └──────────────┬───────────────┘
                                 │
           ┌─────────────────────┼─────────────────────┐
           ▼                     ▼                     ▼
   [Hourly Cadence]      [12-Hour Cadence]     [24-Hour Cadence]
   • URLhaus             • OpenPhish           • PhishTank
   • ThreatFox             (disabled default)  • SSLBL
   • MalwareBazaar                             • CIRCL MISP
   • Feodo Tracker                             • Botvrij MISP
```

---

## 2. Ingestion Cadence & Failure Backoff Matrix

| Feed ID | Update Interval | Ingestion Target | Backoff Strategy | Health Threshold | Default Active State |
|---|---|---|---|---|:---:|
| `urlhaus` | 1 Hour | Malware URLs | Exponential ($2^n$ capped at 8h) | 3 failures $\to$ degraded | Enabled |
| `threatfox` | 1 Hour | Malware / C2 IOCs | Exponential ($2^n$ capped at 8h) | 3 failures $\to$ degraded | Enabled |
| `phishtank` | 24 Hours | Phishing URLs | Exponential ($2^n$ capped at 8d) | 2 failures $\to$ degraded | Enabled |
| `openphish` | 12 Hours | Phishing URLs | Exponential ($2^n$ capped at 4d) | Disabled by default | Disabled |
| `malwarebazaar` | 1 Hour | File Hashes (SHA256) | Exponential ($2^n$ capped at 8h) | 3 failures $\to$ degraded | Enabled |
| `feodotracker` | 1 Hour | C2 Botnet IPs | Exponential ($2^n$ capped at 8h) | 3 failures $\to$ degraded | Enabled |
| `sslbl` | 24 Hours | Malicious SSL / JA3 | Exponential ($2^n$ capped at 8d) | 2 failures $\to$ degraded | Enabled |
| `misp_circl` | 24 Hours | OSINT Events | Exponential ($2^n$ capped at 8d) | 2 failures $\to$ degraded | Enabled |
| `misp_botvrij` | 24 Hours | OSINT Events | Exponential ($2^n$ capped at 8d) | 2 failures $\to$ degraded | Enabled |

---

## 3. Mathematical Resilience Formula

### 3.1 Distributed Lease Fencing
To guarantee that split-brain network partitions or slow GC pauses cannot corrupt the database with stale writes:
1. Every worker acquires an exclusive lease in `feed_locks/{feed_id}` with lease duration = 60,000 ms.
2. The lease contains a monotonically increasing `lock_generation` counter.
3. Every write transaction (staging, checkpointing, materializing, promoting) evaluates:
   $$\text{workerGeneration} == \text{currentLock.lock\_generation} \quad \text{AND} \quad \text{nowMs} < \text{currentLock.expires\_at\_ms}$$
4. If a newer generation exists, all writes from the stale worker are rejected immediately.

### 3.2 Exponential Failure Backoff
When an upstream provider experiences downtime, network timeouts, or rate limits:
$$\text{delayMs} = \min(8, 2^{\text{consecutiveFailures}}) \times \text{intervalHours} \times 3600 \times 1000$$
$$\text{nextRunAt} = \text{nowMs} + \text{delayMs}$$

On any successful promotion, `consecutiveFailures` is reset to 0 and `backoffMultiplier` resets to 1.

### 3.3 HTTP Caching & Conditional GET
`safeFetchFeed` supports:
- `If-None-Match: <last_etag>`
- `If-Modified-Since: <last_modified_header>`
- On HTTP 304 Not Modified, snapshot download is skipped and existing active snapshot remains authoritative without consuming unnecessary bandwidth or database write units.

---

## 4. Secret Isolation & Zero-Leaked Credentials

1. **Environment Variables**:
   - `ABUSECH_AUTH_KEY`: Free authentication key for URLhaus, ThreatFox, MalwareBazaar exports.
   - `PHISHTANK_APP_KEY`: Registered application key for high-speed PhishTank JSON downloads.
2. **Bundle Security**:
   - Neither of these keys is exposed in `VITE_*` public variables.
   - Neither of these keys is present in `android/app/src/main/assets/` or `dist/`.
   - Verified by build inspection: client APK bundle contains zero threat feed API secrets.
