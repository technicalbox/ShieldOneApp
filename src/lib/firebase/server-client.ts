/**
 * Server-side Firebase client.
 *
 * Uses firebase/firestore (full, not /lite) because stream.ts needs
 * `runTransaction`.  Does NOT import firebase/auth or any browser-only APIs.
 *
 * Environment variables: On Vercel the VITE_ prefix is stripped from
 * server-side env vars, so we fall back to the un-prefixed names.
 */
import { initializeApp, getApps } from "firebase/app";
import {
  getFirestore,
  connectFirestoreEmulator,
} from "firebase/firestore/lite";

function env(key: string): string {
  // Vite injects VITE_* at build time via import.meta.env,
  // but on the Vercel server at runtime we only have process.env.
  return (
    (typeof process !== "undefined" && process.env?.[`VITE_${key}`]) ||
    (typeof process !== "undefined" && process.env?.[key]) ||
    ""
  );
}

const firebaseConfig = {
  apiKey: env("FIREBASE_API_KEY"),
  authDomain: env("FIREBASE_AUTH_DOMAIN"),
  projectId: env("FIREBASE_PROJECT_ID"),
  storageBucket: env("FIREBASE_STORAGE_BUCKET"),
  messagingSenderId: env("FIREBASE_MESSAGING_SENDER_ID"),
  appId: env("FIREBASE_APP_ID"),
};

// Avoid double-init when hot-reloading during dev
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0]!;

export const db = getFirestore(app);

// Emulators (dev only)
if (
  typeof process !== "undefined" &&
  (process.env?.["VITE_USE_EMULATORS"] === "true" || process.env?.["USE_EMULATORS"] === "true")
) {
  try {
    connectFirestoreEmulator(db, "localhost", 8080);
  } catch {
    // already connected
  }
}
