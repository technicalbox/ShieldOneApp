import { initializeApp, getApps, cert } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { getAuth } from "firebase-admin/auth";
import { getStorage } from "firebase-admin/storage";

if (!getApps().length) {
  try {
    // If running on Vercel with a specific service account key
    if (process.env.FIREBASE_SERVICE_ACCOUNT_KEY) {
      const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY);
      initializeApp({
        credential: cert(serviceAccount),
      });
    } else {
      // Fallback to default credentials (e.g. local emulators or Google Cloud)
      initializeApp();
    }
  } catch (e) {
    console.warn("Failed to initialize Firebase Admin with service account, falling back to default.", e);
    initializeApp();
  }
}

export const db = getFirestore();
export const auth = getAuth();
export const storage = getStorage();
