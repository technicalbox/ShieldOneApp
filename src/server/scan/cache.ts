import { db } from "../../lib/firebase/server-client";
import { doc, getDoc, setDoc } from "firebase/firestore/lite";
import crypto from "crypto";

export function generateHash(input: string): string {
  return crypto.createHash("sha256").update(input).digest("hex");
}

export async function checkScanCache(hash: string): Promise<any | null> {
  try {
    const cacheRef = doc(db, "scans_cache", hash);
    const snap = await getDoc(cacheRef);
    if (snap.exists()) {
      const data = snap.data();
      
      // Asynchronously update last_accessed timestamp (fire-and-forget)
      setDoc(cacheRef, { last_accessed: new Date().toISOString() }, { merge: true }).catch(() => {});
      
      return data.report;
    }
    return null;
  } catch (error) {
    console.error("Cache read failed:", error);
    return null; // Fail open
  }
}

export async function saveScanCache(hash: string, report: any): Promise<void> {
  try {
    const cacheRef = doc(db, "scans_cache", hash);
    await setDoc(cacheRef, {
      report,
      created_at: new Date().toISOString(),
      last_accessed: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Cache write failed:", error);
  }
}
