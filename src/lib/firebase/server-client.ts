/**
 * Server-side Firebase client.
 *
 * Uses firebase/firestore/lite — lighter weight, no browser deps.
 * Does NOT import firebase/auth or any browser-only APIs.
 *
 * Validates configuration strictly and rejects execution if required
 * credentials are not present.
 */
import { initializeApp, getApps } from "firebase/app";
import { getFirestore } from "firebase/firestore/lite";

function getEnv(key: string): string | undefined {
  if (typeof process !== "undefined" && process.env?.[key]) {
    return process.env[key];
  }
  try {
    return (import.meta as any)?.env?.[key];
  } catch {
    return undefined;
  }
}

const firebaseConfig = {
  apiKey: getEnv("VITE_FIREBASE_API_KEY"),
  authDomain: getEnv("VITE_FIREBASE_AUTH_DOMAIN"),
  projectId: getEnv("VITE_FIREBASE_PROJECT_ID") || getEnv("FIREBASE_PROJECT_ID"),
  storageBucket: getEnv("VITE_FIREBASE_STORAGE_BUCKET"),
  messagingSenderId: getEnv("VITE_FIREBASE_MESSAGING_SENDER_ID"),
  appId: getEnv("VITE_FIREBASE_APP_ID"),
};

const requiredKeys = ["apiKey", "authDomain", "projectId"] as const;
const missingKeys = requiredKeys.filter((k) => !firebaseConfig[k]);

if (missingKeys.length > 0) {
  const envVarNames = missingKeys.map((k) => `VITE_FIREBASE_${k.replace(/[A-Z]/g, (l) => `_${l}`).toUpperCase()}`);
  throw new Error(`[ShieldOne Server] Missing required Firebase configuration: ${envVarNames.join(", ")}`);
}

// Avoid double-init when hot-reloading during dev
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0]!;

export const db = getFirestore(app);
