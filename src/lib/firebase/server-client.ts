/**
 * Server-side Firebase client.
 *
 * Uses firebase/firestore/lite — lighter weight, no browser deps.
 * Does NOT import firebase/auth or any browser-only APIs.
 *
 * Uses import.meta.env.VITE_* which Vite inlines at build time,
 * so values are available in both dev and Vercel production.
 *
 * Safe fallbacks prevent a fatal crash when env vars are unset (e.g. on
 * the first cold-start before .env is configured). Firestore calls will
 * still fail at runtime but will be caught by the per-stage try/catch.
 */
import { initializeApp, getApps } from "firebase/app";
import { getFirestore } from "firebase/firestore/lite";

const _defaultProjectId = "shieldone-app";
const _defaultApiKey = "AIzaSyShieldOnePlaceholderApiKey00000";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || _defaultApiKey,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || `${_defaultProjectId}.firebaseapp.com`,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || _defaultProjectId,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || `${_defaultProjectId}.appspot.com`,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "100000000000",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:100000000000:web:abcdef1234567890abcdef",
};

// Avoid double-init when hot-reloading during dev
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0]!;

export const db = getFirestore(app);
