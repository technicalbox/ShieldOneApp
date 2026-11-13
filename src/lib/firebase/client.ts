import { initializeApp, getApps } from "firebase/app";
import { getAuth, connectAuthEmulator, setPersistence, browserLocalPersistence } from "firebase/auth";
import { getFirestore, connectFirestoreEmulator } from "firebase/firestore";
import { getStorage, connectStorageEmulator } from "firebase/storage";
import { getFunctions, connectFunctionsEmulator } from "firebase/functions";

// Explicit configuration validation - no fake or silent fallbacks
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const requiredKeys = ["apiKey", "authDomain", "projectId", "storageBucket", "appId"] as const;
const missingKeys = requiredKeys.filter((k) => !firebaseConfig[k]);

if (missingKeys.length > 0) {
  const envVarNames = missingKeys.map((k) => `VITE_FIREBASE_${k.replace(/[A-Z]/g, (l) => `_${l}`).toUpperCase()}`);
  const errorMsg = `[ShieldOne] Critical Configuration Error: Missing required Firebase environment variables: ${envVarNames.join(", ")}. Please configure them in your .env file or hosting environment.`;
  console.error(errorMsg);
  if (typeof window !== "undefined") {
    throw new Error(errorMsg);
  }
}

// Avoid double-init (SSR + client hydration)
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0]!;

// ---------- AppCheck (browser only) ----------
if (typeof window !== "undefined" && import.meta.env.VITE_RECAPTCHA_SITE_KEY) {
  import("firebase/app-check").then(({ initializeAppCheck, ReCaptchaV3Provider }) => {
    try {
      initializeAppCheck(app, {
        provider: new ReCaptchaV3Provider(import.meta.env.VITE_RECAPTCHA_SITE_KEY),
        isTokenAutoRefreshEnabled: true,
      });
    } catch (e) {
      console.warn("AppCheck init skipped:", e);
    }
  }).catch(() => {});
}

// ---------- Services ----------
export const auth = getAuth(app);

// CRITICAL: setPersistence uses localStorage — only available in the browser.
// Wrapped in try/catch to protect WebView sandboxes.
if (typeof window !== "undefined") {
  try {
    setPersistence(auth, browserLocalPersistence).catch((err) => {
      console.warn("Firebase persistence could not be set:", err);
    });
  } catch (err) {
    console.warn("Firebase setPersistence error:", err);
  }
}

export const db = getFirestore(app);
export const storage = getStorage(app);
export const functions = getFunctions(app);

// ---------- Emulators (dev only, browser only) ----------
if (typeof window !== "undefined" && import.meta.env.VITE_USE_EMULATORS === "true") {
  connectAuthEmulator(auth, "http://localhost:9099");
  connectFirestoreEmulator(db, "localhost", 8080);
  connectFunctionsEmulator(functions, "localhost", 5001);
  connectStorageEmulator(storage, "localhost", 9199);
}
