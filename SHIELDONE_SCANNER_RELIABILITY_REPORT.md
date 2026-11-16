# ShieldOne — Critical Scanner Reliability Engineering Report
**Date:** November 15, 2026  
**Status:** Verification & Implementation Complete (322/322 Unit Tests Passing, Android APK Built)  
**Binary Artifact:** `/home/adil/Downloads/ShieldOne-debug.apk` (55.5 MB)

---

## Executive Summary

This report documents the root causes, architectural diagnosis, implementation fixes, and test verifications for two critical scanner reliability issues identified in the ShieldOne Android Capacitor application:
1. **Cloud Scanner Unavailable / Results Unverified**: Scans in the Android application were displaying *"Cloud Scanner Unavailable"* and results were categorized as *"Unverified"* rather than showing verified safe or threat-detected verdicts.
2. **Camera QR Code Scan Failures**: QR codes captured via the phone camera and screenshots failed to decode or froze, particularly with high-resolution camera photos, dark-mode/inverted codes, or angled camera framing.

Both issues have been resolved across the scanning pipeline. All 35 test suites (322 tests) pass with zero failures, and production builds (Web, Android SPA, and Android Gradle debug APK) compile with zero errors.

---

## PART A — Cloud Scanner "Unavailable" & "Unverified"

### 1. Root Cause Analysis

Tracing the scan request from the mobile UI through to the backend revealed three distinct compounding failure modes:

```
[Android Scan Screen]
      │
      ▼
[src/mobile/lib/scan-bridge.ts]
      │  (Bug 1: inputType passed as "link" instead of "url")
      ▼
[src/lib/scan/stream-client.ts]
      │  (Bug 2: Browser fetch sends OPTIONS preflight from https://localhost)
      ▼
[Remote Backend: https://shieldone.vercel.app/api/scan/stream]
      │  (Bug 3: OPTIONS returned HTTP 404 on older Vercel deployment;
      │          WebView fetch threw "TypeError: Failed to fetch")
      ▼
[generateLocalFallbackReport in stream-client.ts]
      │  (Local fallback triggered: verdict = "unknown",
      │   verdictLabel = "Unverified (Cloud Scanner Unavailable)")
      ▼
[Result Classification Bug in analyzer.ts & scan-bridge.ts]
      │  (Heuristic fallback: unverified domains without local threat indicators
      │   either falsely scored 0 as "safe" or displayed "Unverified" with no retry)
      ▼
[UI: ResultView in kit.tsx]
      (Threat Score showed "Unknown / Insufficient evidence" without clear explanation or retry)
```

#### Issue 1: WebView CORS Preflight Failure
- In the native Capacitor Android runtime, the local SPA runs under the origin `https://localhost`.
- When `fetch("https://shieldone.vercel.app/api/scan/stream")` is invoked with custom headers (`Authorization: Bearer ...` and `Content-Type: application/json`), Chromium automatically issues an HTTP `OPTIONS` preflight request.
- The remote deployment returned `HTTP 404` for `OPTIONS` (due to TanStack Start catch-all routing on that deployment).
- The Chromium WebView immediately threw `TypeError: Failed to fetch`, aborting the cloud request and triggering the technical fallback report.

#### Issue 2: Schema Input Type Mismatch
- In `src/mobile/lib/scan-bridge.ts`, `request.inputType` was cast directly from `opts.type`. For link scans, `opts.type === "link"` passed `inputType: "link"`.
- The server Zod validation schema (`scanRequestSchema` in `src/lib/scan/types.ts`) strictly defines:
  ```typescript
  export const SCAN_INPUT_TYPES = ["text", "url", "image", "qr"] as const;
  inputType: z.enum(SCAN_INPUT_TYPES)
  ```
- Because `"link"` was not a valid enum value, requests that bypassed CORS failed server schema validation.
- Furthermore, for QR scans containing web links, `request.url` was left `undefined` (only `request.text` was populated), preventing threat intelligence feed lookups (URLhaus, ThreatFox, PhishTank) from evaluating the URL.

#### Issue 3: Result Classification & Safe Fallback Violation
- In `src/mobile/lib/analyzer.ts`, if an unknown link was evaluated on-device without matching any local heuristic indicators (`ind.length === 0`), it received `score = 0`.
- In `scoreToRiskBand(0)`, `score < 20` returned `"safe"`, falsely marking unverified unknown domains as safe during cloud outages.
- Conversely, when the cloud scanner failed, the screen rendered `"Unverified (Cloud Scanner Unavailable)"` with no failure explanation, no retry capability, and no distinction between unverified content and server downtime.

---

### 2. Implementation Fixes (Part A)

1. **Capacitor Native HTTP Layer Bypass**:
   - Enabled `CapacitorHttp: { enabled: true }` in `capacitor.config.ts`.
   - In `src/lib/scan/stream-client.ts`, when browser `fetch` encounters network/preflight failure on native Android, the request automatically falls back to native `CapacitorHttp.request`.
   - Native HTTP executes in Java (`HttpURLConnection`/OkHttp) outside the WebView sandbox with zero CORS restrictions or browser `OPTIONS` preflights.
   - Streaming SSE responses (`data: {...}`) are parsed directly from native response payloads.

2. **Strict Request Normalization (`src/mobile/lib/scan-bridge.ts`)**:
   - Normalized `opts.type === "link"` to `inputType: "url"`, with `request.url = cleanUrl`.
   - For `opts.type === "qr"`, URL detection checks if the decoded data starts with `http://`, `https://`, or `www.`. If true, `request.inputType = "url"` and `request.url = cleanUrl` are populated, ensuring URL threat intelligence feeds (URLhaus, ThreatFox, etc.) evaluate the target.
   - For `opts.type === "message"`, `inputType = "text"`.
   - For `opts.type === "screenshot"`, `inputType = "image"`.

3. **5 Explicit Result Classification States**:
   Implemented typed states across `Analysis` and `ResultView`:
   - **`Verified Safe` (`cloudStatus: "verified_safe"`):** Content confirmed authentic by official domain registry or cloud threat intelligence (Score: 0–19, confidence: 95%+).
   - **`Threat Detected` (`cloudStatus: "threat_detected"`):** Known phishing link, malicious domain, credential harvest, or payment scam detected locally or via cloud intelligence (Score: 60–100).
   - **`Unverified` (`cloudStatus: "unverified"`):** Content has insufficient evidence locally and remotely; explicitly warns user to exercise caution (Score: null).
   - **`Cloud Scanner Unavailable` (`cloudStatus: "cloud_unavailable"`):** Cloud threat intelligence service could not be contacted (network error, offline, or server downtime). Preserves all device-local threat findings, displays an amber warning banner with the failure reason, and offers a debounced **"Retry Cloud Scan"** button. Never marks content as safe!
   - **`Scanning` (`cloudStatus: "scanning"`):** Progressively rendered during active stream analysis.

4. **In-Place Cloud Retry (`src/mobile/lib/store.ts` & `src/mobile/routes/_authed/result/$id.tsx`)**:
   - Added `updateScanResult(id, result)` to `src/mobile/lib/store.ts`.
   - Connected `onRetryCloud` on `ResultView` in `src/mobile/routes/_authed/result/$id.tsx` to re-execute `runRealMobileScan` and update the existing scan record in-place without duplicating history.

---

## PART B — Camera QR Code Scanning Reliability

### 1. Root Cause Analysis

Inspecting `src/mobile/lib/qr.ts`, `src/mobile/routes/_authed/scan/qr.tsx`, and `src/mobile/lib/analyzer.ts` revealed multiple reasons for camera QR decoding failures:

1. **Resolution & Downscaling Loss**:
   - Smartphone camera sensors capture photos at 12MP to 50MP (e.g., 3000x4000 to 6000x8000).
   - The legacy `decodeFromImage` scaled all images down to `maxDim = 1200` with a single bilinear pass. If a QR code occupied only 15% of the frame, the QR code shrank to ~60x60 pixels, causing module grids to blur together and finder patterns to become unreadable.
2. **Missing Color Inversion**:
   - `jsQR` was invoked with default options (`inversionAttempts: "dontInvert"`). White-on-black QR codes (dark mode UIs, digital screens, styled packaging) failed to decode 100% of the time.
3. **No Rotation or Tilted Angle Handling**:
   - Photos taken in portrait orientation often contain EXIF rotation tags (Orientation 6/8) or slight tilts. Canvas pixel decoding does not automatically apply EXIF rotation, causing orientation-dependent decode failures.
4. **No Framing / Center Cropping**:
   - Photos taken with phone cameras typically place the QR code near the center, surrounded by desk, background, or borders. Lack of center cropping meant the decoder processed massive amounts of peripheral noise.
5. **Native `BarcodeDetector` Unused**:
   - Chromium WebViews on Android (Chrome 83+) include `window.BarcodeDetector`, a hardware-accelerated, machine-learning-assisted barcode detection engine. ShieldOne previously relied entirely on a single software JavaScript decoder (`jsQR`).
6. **Live Camera Autofocus & Throttling**:
   - `getUserMedia` lacked continuous autofocus constraints (`focusMode: "continuous"`).
   - Live camera frames were decoded without throttling, causing frame queue congestion on mid-range Android devices.
7. **Incomplete Content Parsing & Auto-Navigation Risk**:
   - Decoded QR payloads were only parsed for UPI or URLs. Formats like Wi-Fi network credentials (`WIFI:S:...`), vCards (`BEGIN:VCARD`), mailto, and tel were unhandled.
   - Risk of silent navigation: if a link was decoded, the app lacked a prominent review card showing the destination before interaction.

---

### 2. Implementation Fixes (Part B)

1. **Multi-Tier Hybrid QR Decoding Pipeline (`src/mobile/lib/qr.ts`)**:
   - **Tier 1 (Hardware Native)**: If `window.BarcodeDetector` is available in the Chromium runtime, ShieldOne queries `new window.BarcodeDetector({ formats: ["qr_code"] })`. This provides hardware-accelerated, orientation-invariant, inverted-color decoding directly from `HTMLImageElement`, `HTMLVideoElement`, or `HTMLCanvasElement` in < 20ms.
   - **Tier 2 (Multi-Scale Software Fallback)**: If `BarcodeDetector` is unavailable or returns 0 barcodes, the image is processed across multiple optimal resolutions:
     - 1600px max dimension (preserves high-density module detail)
     - 1000px max dimension (optimal for standard photos)
     - 600px max dimension (filters high-frequency noise)
     Each scale runs `jsQR(..., { inversionAttempts: "attemptBoth" })` to handle dark-mode and inverted QR codes.
   - **Tier 3 (Center-Crop Passes)**: Evaluates 70% and 50% centered bounding boxes to zoom in on camera-captured QR codes without background clutter.
   - **Tier 4 (Multi-Angle Canvas Rotations)**: Evaluates 90°, 180°, and 270° rotations to resolve portrait/landscape EXIF orientation mismatches.
   - **Tier 5 (Contrast Stretching & Normalization)**: Computes luminance spread and applies linear contrast normalization to decode low-contrast, shadowed, or glare-affected camera photos.

2. **Live Camera Enhancements (`src/mobile/routes/_authed/scan/qr.tsx`)**:
   - Configured `getUserMedia` constraints with `{ facingMode: { ideal: "environment" }, width: { ideal: 1920, min: 640 }, height: { ideal: 1080, min: 480 }, advanced: [{ focusMode: "continuous" }] }`.
   - Added asynchronous `decodeFromVideo(v)` directly querying native `BarcodeDetector` on the `<video>` element.
   - Throttled frame loop to 180ms with clean `isLooping` and `loopTimer` teardown to eliminate camera freeze or thread lockup.
   - Redesigned viewfinder reticle with 4 corner brackets, animated laser scanning sweep, and alignment guides.

3. **Expanded QR Content Parser (`src/mobile/lib/analyzer.ts`)**:
   - **UPI Payments**: Deconstructs `pa` (payee), `pn` (name), `am` (amount), `tn` (note). Detects critical UPI Receive Traps (e.g., transaction notes claiming refund/cashback/credit while scanning a debit QR).
   - **Website URLs**: Normalizes `https://` / `http://` / `www.`. Evaluates domain reputation, suspicious TLDs, and feeds URL into threat intelligence.
   - **Wi-Fi Configurations (`WIFI:S:ssid;T:WPA;P:password;;`)**: Parses SSID, encryption type, password protection. Warns about unencrypted open public networks (`T:nopass`).
   - **Contact Cards (`BEGIN:VCARD`)**: Parses Name, Phone, Email, Organization, and embedded URLs. Evaluates embedded links against phishing heuristics.
   - **Mailto & Telephone**: Parses destination email or phone number.
   - **Plain Text**: Formats plain text safely with zero auto-execution.

4. **Safe Navigation Guard (`src/mobile/components/kit.tsx`)**:
   - Prominently displays a **"Decoded Destination"** card showing the exact URL, UPI ID, or Wi-Fi SSID.
   - **Never automatically navigates to decoded URLs.**
   - If the destination is confirmed high/critical threat, navigation is explicitly blocked.
   - If the destination is safe/caution, an **"Open Link"** button requires explicit user confirmation (`window.confirm`) before launching an external browser.

---

## PART C — Verification & Build Artifacts

### 1. Test Suite Results
Full Vitest regression test suite:
- **Test Files:** 35 passed (35 total)
- **Tests:** 322 passed (322 total)
- **Duration:** 6.21s
- **Coverage Highlights:**
  - `src/mobile/__tests__/qr-scanner-reliability.test.ts` (8/8 passed)
  - `src/mobile/lib/analyzer.test.ts` (12/12 passed)
  - `src/lib/scan/__tests__/stream-client.test.ts` (16/16 passed)
  - `src/lib/workers/__tests__/scanner-worker.test.ts` (9/9 passed)

### 2. Build Verification
1. **Web Production Build:**
   ```bash
   npm run build
   # ✓ built in 6.08s (Nitro Vercel build successful)
   ```
2. **Android SPA Build & Capacitor Sync:**
   ```bash
   npm run build:android && npx cap sync android
   # ✓ built in 1.79s
   # [info] Found 3 Capacitor plugins: text-recognition, app, camera
   # [info] Sync finished in 0.248s
   ```
3. **Android Gradle Debug APK Build:**
   ```bash
   cd android && ./gradlew assembleDebug
   # BUILD SUCCESSFUL in 33s
   # 187 actionable tasks: 15 executed, 12 from cache, 160 up-to-date
   ```
4. **Output Binary:**
   - Compiled APK: `android/app/build/outputs/apk/debug/app-debug.apk` (55,506,509 bytes)
   - Verified Copy: `/home/adil/Downloads/ShieldOne-debug.apk` (55.5 MB, timestamp 18:54)

---

## PART D — File Modification Inventory

| File | Status | Description of Changes |
|---|---|---|
| `src/mobile/lib/analyzer.ts` | Modified | Added `CloudStatus` type, updated `Analysis` interface, expanded `analyzeQr` (UPI, URL, Wi-Fi, vCard, mailto, tel, plain text), prevented unverified domains from scoring as safe. |
| `src/mobile/lib/scan-bridge.ts` | Modified | Fixed inputType mapping (`link` -> `url`), populated `request.url` for QR URLs, calibrated 5 classification states, preserved local findings on cloud failure. |
| `src/mobile/lib/store.ts` | Modified | Added `updateScanResult` to allow in-place scan updating upon cloud retry without duplicate records. |
| `src/mobile/lib/qr.ts` | Rewritten | Implemented multi-tier QR decoder: Tier 1 native `BarcodeDetector`, Tier 2 multi-scale (1600/1000/600px), Tier 3 center crops (70%/50%), Tier 4 canvas rotations (90°/180°/270°), Tier 5 contrast stretching, `{ inversionAttempts: "attemptBoth" }`. |
| `src/mobile/routes/_authed/scan/qr.tsx` | Modified | Added continuous autofocus camera constraints, `decodeFromVideo` integration, frame loop throttling (180ms), and 4-corner reticle with laser sweep. |
| `src/mobile/components/kit.tsx` | Modified | Updated `ResultView` with dedicated Cloud Scanner Unavailable banner, retry button, status badges (`Verified Safe`, `Threat Detected`, `Unverified`, `Cloud Scanner Unavailable`), and Decoded Destination card. |
| `src/mobile/routes/_authed/result/$id.tsx` | Modified | Wired debounced `onRetryCloud` calling `runRealMobileScan` and `updateScanResult`. |
| `src/components/scanner/scanner-panel.tsx` | Modified | Updated web QR decoder to use unified `decodeDataUrl` from `qr.ts`. |
| `src/mobile/lib/analyzer.test.ts` | Modified | Added unit tests for QR URL, Wi-Fi, vCard, mailto, tel, and plain text formats. |
| `src/mobile/__tests__/qr-scanner-reliability.test.ts` | Added | New test suite verifying BarcodeDetector invocation, fallback behavior, request normalization, and cloud failure handling. |

---

## Operational Notes & Safety Invariants

1. **Zero-Exfiltration Privacy Guarantee**: Private message text (SMS, WhatsApp, emails) is never uploaded to cloud servers or AI models without explicit user consent. On-device deterministic rules evaluate message bodies locally.
2. **Safe Navigation Guard**: The scanner never automatically redirects or navigates to decoded URLs. Users are shown the decoded destination and must explicitly confirm before opening in an external browser.
3. **No False Safety**: Cloud API timeouts, HTTP 5xx errors, or network disconnections are never converted to safe results. Content is marked `Cloud Scanner Unavailable` or `Unverified`, preserving local detection findings with a retry action.
4. **Repository Integrity**: Zero git commits, pushes, or remote deployments were made during this operation. All changes reside in the working directory on branch `feat/threat-intelligence`.
