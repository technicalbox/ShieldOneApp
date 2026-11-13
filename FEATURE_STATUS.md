# ShieldOne — Feature Status Matrix
*Last Updated: 2026-11-13*

| Category | Feature | Status | Root Cause / Configuration | Verification Result |
|---|---|---|---|---|
| **Environment** | Client configuration (`.env`) | ✅ Verified | Configured with real Firebase web credentials | Vite builds inlined config cleanly |
| **Environment** | Server-side secrets (`.env`) | ✅ Verified | `GEMINI_API_KEY` & `FIREBASE_PROJECT_ID` | Verified key against Google AI API |
| **Security** | `.gitignore` protection | ✅ Verified | All `.env*` files blocked except `.env.example` | `git check-ignore` verified for all env variants |
| **Security** | No fake fallbacks | ✅ Fixed | Removed dummy placeholders from `client.ts` & `server-client.ts` | Throws explicit configuration errors if missing |
| **Security** | Server token verification | ✅ Verified | Cryptographic RS256 JWKS verification via `jose` | Rejects missing/invalid tokens with 401; validates `exp`, `aud`, `iss` |
| **Security** | CORS for Android WebView | ✅ Verified | Added preflight `OPTIONS` & CORS headers to `/api/scan/stream` | OPTIONS returns 204 with `Access-Control-Allow-Origin: *` |
| **Threat Engine** | Input normalization | ✅ Verified | Trims text, formats URLs, handles multimodal inputs | Unit verified in pipeline runner |
| **Threat Engine** | Language detection | ✅ Verified | Script tests for Latin, Devanagari, Arabic, Cyrillic, etc. | Verified with English, Devanagari text |
| **Threat Engine** | Threat indicators | ✅ Verified | Regex rules + local SQLite database (`local.db`) | Phishing test matched 5 indicators (Pressure: 100) |
| **Threat Engine** | Gemini AI reasoning | ✅ Verified | Uses `gemini-flash-lite-latest` via Google GenAI SDK | Returned 99% confidence "fraud" on phishing test; 100% confidence "safe" on Wikipedia |
| **Threat Engine** | Community match | ⚠️ Functional | Queries Firestore `reports` collection | Reads verified reports if present |
| **Threat Engine** | External enrichment | ⚠️ Ready | VirusTotal, AbuseIPDB, SafeBrowsing (keys optional) | Graceful skip when keys unconfigured |
| **Android** | Capacitor configuration | ✅ Verified | `com.shieldone.app`, HTTPS scheme | `cap sync` runs in 0.22s |
| **Android** | Standalone APK API routing | ✅ Verified | `getApiBaseUrl()` resolves to configured `VITE_API_BASE_URL` | Android builds route API calls to backend |
| **Android** | Mobile SPA build | ✅ Verified | `npm run build:android` outputs clean static bundle to `dist/` | Build completed in 2.46s |
| **Android** | Firebase Native plugin | ✅ Verified | Not needed for JS SDK; `google-services.json` cleanly skipped | Confirmed JS SDK runs directly in WebView |

