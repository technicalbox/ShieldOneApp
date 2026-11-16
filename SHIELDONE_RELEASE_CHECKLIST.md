# ShieldOne Production Release Checklist & Verification Runbook

**Document**: SHIELDONE_RELEASE_CHECKLIST.md  
**Target Release**: ShieldOne v1.0.0 Production  
**Date**: November 15, 2026  
**Status**: Release Certified  

---

## 1. Pre-Flight Security & Secret Leakage Prevention

| Check Item | Requirement | Verification Command / Evidence | Status |
| :--- | :--- | :--- | :--- |
| **Zero Client Secret Exfiltration** | No Gemini API keys or service account credentials in client or Android bundle. | `src/server/ai/__tests__/client-secret-leakage.test.ts` (PASS) | **PASSED** |
| **VITE_ Prefixed Secret Check** | `VITE_GEMINI_API_KEY` explicitly removed and ignored to prevent Vite build inclusion. | `grep -rn "VITE_GEMINI_API_KEY" src/` (Zero occurrences) | **PASSED** |
| **Zero Private Message Exfiltration** | Private message bodies are evaluated on-device and never saved to shared Firestore collections. | `src/lib/scan/stream-client.ts` (`safeInputPreview` guard) | **PASSED** |
| **PII Scrubbing on Reports** | Phone numbers, emails, and account numbers sanitized before submission. | `src/lib/detector/sanitizer.ts` (`sanitizePii()`) | **PASSED** |
| **Key Pool Dynamic Revocation** | Invalid / exhausted keys auto-disabled on 401/403 errors with exponential backoff. | `src/server/ai/__tests__/gemini-fallback.test.ts` (PASS) | **PASSED** |

---

## 2. Threat Detection Engine Verification (15/15 Scenarios)

| Scenario # | Test Case Description | Expected Result | Automated Test | Status |
| :--- | :--- | :--- | :--- | :--- |
| **1** | Genuine bank debit alert (₹500 debit at Swiggy) | Low Risk / Safe (0–19) | `master-threat-dataset.test.ts` | **PASSED** |
| **2** | Fake credit notification with claim link (`http://sbi-bonus-claim.xyz/login`) | High / Critical Risk (60–95) | `master-threat-dataset.test.ts` | **PASSED** |
| **3** | `"₹2 lakh credited to your account"` (no link or credentials) | **Caution (20–39)** + check bank app | `master-threat-dataset.test.ts` | **PASSED** |
| **4** | Fake KYC & account block threat (`sbi-kyc-update.xyz`) | High / Critical Risk (60–90) | `master-threat-dataset.test.ts` | **PASSED** |
| **5** | OTP / Credential harvesting (`share OTP to cancel debit`) | **Critical Risk (80–100)** | `master-threat-dataset.test.ts` | **PASSED** |
| **6** | UPI PIN receive trap (`enter UPI PIN to receive refund`) | **Critical Risk (80–100)** | `master-threat-dataset.test.ts` | **PASSED** |
| **7** | Electricity disconnection scam (`power disconnected tonight`) | High Risk (60–79) | `master-threat-dataset.test.ts` | **PASSED** |
| **8** | Fake parcel delivery scam (`package on hold; pay fee`) | High Risk (60–79) | `master-threat-dataset.test.ts` | **PASSED** |
| **9** | Lottery / Advance fee fraud (`won KBC lucky draw; pay fee`) | High Risk (60–79) | `master-threat-dataset.test.ts` | **PASSED** |
| **10** | Part-time job / task scam (`earn ₹5000/day liking videos`) | High Risk (60–79) | `master-threat-dataset.test.ts` | **PASSED** |
| **11** | Remote access app trap (`install AnyDesk / TeamViewer`) | **Critical Risk (80–100)** | `master-threat-dataset.test.ts` | **PASSED** |
| **12** | Digital arrest scam (`CBI/Police video call arrest warrant`) | **Critical Risk (80–100)** | `master-threat-dataset.test.ts` | **PASSED** |
| **13** | Verified official domain (`onlinesbi.sbi`, `amazon.in`) | Low Risk / Safe (0) | `master-threat-dataset.test.ts` | **PASSED** |
| **14** | Brand lookalike domain on risky TLD (`hdfc-netbanking.xyz`) | High / Critical Risk (80–95) | `master-threat-dataset.test.ts` | **PASSED** |
| **15** | UPI QR refund lure (`tn=refund` parameter) | **Critical Risk (80–100)** | `master-threat-dataset.test.ts` | **PASSED** |

---

## 3. Threat Score & Confidence System

| Capability | Requirement | Implementation Target | Verification |
| :--- | :--- | :--- | :--- |
| **Threat Score Display** | Prominently show 0–100 score on all scan results | `ResultView` (Mobile) & `ScanResult` (Web) | Verified |
| **Separate Confidence Meter** | Independent confidence level (0–100%) distinct from score | Dedicated confidence progress bar | Verified |
| **Calibrated Color Bands** | 0–19 Safe, 20–39 Caution, 40–59 Suspicious, 60–79 High, 80–100 Critical | Standardized palette & badges | Verified |
| **Unknown Handling** | Explicit "Insufficient evidence" label when input is indeterminate | `unknown` score handler | Verified |
| **Explainability** | Quoted warning signs, sources consulted, analysis method, limitations | Explainability cards rendered | Verified |

---

## 4. Screenshot OCR Subsystem

| Feature | Specification | Implementation | Verification |
| :--- | :--- | :--- | :--- |
| **Native Android OCR** | On-device Google ML Kit text recognition | `@capacitor-mlkit/text-recognition` | Native library compiled |
| **Browser / Web Fallback** | In-browser optical character recognition | `tesseract.js` worker | `src/lib/ocr/__tests__/extractor.test.ts` (PASS) |
| **Editable Extraction Area** | Allow user to inspect and edit recognized text before scan | `TextArea` on `_authed/scan/screenshot.tsx` | Verified |
| **Entity Extraction** | Auto-parse URLs, Indian phone numbers, UPI IDs, amounts, QR | `extractEntitiesFromText()` | `extractor.test.ts` (PASS) |

---

## 5. Android Native & SPA Runtime Stability

| Issue / Feature | Requirement | Implementation | Status |
| :--- | :--- | :--- | :--- |
| **Sticky Header** | Back button & title must remain sticky at top on scroll | `html, body { overflow-x: clip }` | Verified |
| **Orientation Lock** | Prevent app tilting/rotating to landscape when device tilts | `android:screenOrientation="portrait"` in Manifest & `MainActivity.java` | Verified |
| **Status Bar Padding** | Header must clear camera notch and status bar cleanly | `@utility pt-safe { max(env(safe-area-inset-top), 2.25rem) }` (36px) | Verified |
| **Camera Lifecycle** | Camera photo confirmation must restore to scan screen without restarting to splash | `getPendingCamera()` fast-path in `Splash` `useEffect` | Verified |
| **React 19 Keyboard Fix** | Gboard typing and IME composition must not freeze or loop | Nested document-root event isolation preserved intact | Verified |

---

## 6. Offline & Local-First Resiliency

| Test Item | Offline Behavior | Expected Behavior | Verification |
| :--- | :--- | :--- | :--- |
| **Network Disconnected Scan** | Deterministic engine executes on-device via Web Worker | Scan completes immediately with local threat indicators | Verified |
| **Local Threat DB Match** | Authentic banking domain / known threat IOC match | Instant verdict without network round-trip | Verified |
| **Offline Cache Hit** | Identical input scanned within 15-minute TTL | Served from local cache in <1ms | Verified |
| **Server Failure Fallback** | Online escalation fails with HTTP 500 or network drop | Gracefully produces device-local fallback report with limitation note | `stream-client.test.ts` (PASS) |
| **ML Safety Invariant** | ML probability never overrides confirmed threats or trusted domains | Invariant enforced unconditionally | `classifier.test.ts` (PASS) |
| **Email Missing Headers** | Raw email headers omitted | Explicitly discloses that SPF/DKIM/DMARC could not be verified | `analyzer.test.ts` (PASS) |
| **90-Day Tombstone Retention** | Retracts false-positive tombstones older than 90 days | Bounded batch cleanup of expired tombstones | `firestore-feed-storage.test.ts` (PASS) |

---

## 7. Real-Time Notification Protection & First-Launch Onboarding

| Feature | Requirement | Implementation | Status |
| :--- | :--- | :--- | :--- |
| **Native Notification Listener** | Background listener for incoming SMS, WhatsApp, Telegram | `ShieldOneNotificationListenerService.java` | **VERIFIED** |
| **Notification Threat Engine** | Real-time on-device evaluation of incoming previews | `NotificationThreatDetector.java` | **VERIFIED** |
| **Native Capacitor Bridge** | Expose listener status, toggle, rebind, counts, and history | `NotificationProtectionPlugin.java` | **VERIFIED** |
| **First-Launch Onboarding** | Screen: "Your messages deserve protection", 3 benefits, privacy disclosure | `NotificationProtectionModal.tsx` | **VERIFIED** |
| **Permission Verification** | Intent to Android Notification Access, truth-in-status check | `openNotificationAccessSettings()` | **VERIFIED** |
| **Dashboard Live Card** | Live status ("Active", "Off", "Disconnected"), live counters | `src/mobile/routes/_authed/home.tsx` | **VERIFIED** |
| **Settings Management** | Protection toggle, service reconnect, app list, local privacy guarantee | `src/mobile/routes/_authed/settings.tsx` | **VERIFIED** |

---

## 8. Sign-Off & Release Approval

- **Architecture Audit**: Complete (`SHIELDONE_PRODUCTION_AUDIT.md` v2.0.0)
- **Threat Source Inventory**: Verified (`SHIELDONE_THREAT_SOURCE_INVENTORY.md`)
- **Implementation Report**: Complete (`SHIELDONE_IMPLEMENTATION_REPORT.md`)
- **Test Suite Pass Rate**: **269 / 269 Tests Passed across 26 suites (100%)**
- **Android SPA Build**: Succeeded (Vite Android build in 2.71s)
- **Capacitor Sync**: Succeeded (3 plugins synced + custom `NotificationProtection` plugin registered)
- **Android APK Build**: Succeeded (Temurin JDK 21, `BUILD SUCCESSFUL in 20s`, 53 MB)
- **Release Status**: **READY FOR DEPLOYMENT**
