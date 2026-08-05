import { db } from "../../lib/firebase/server-client";
import { collection, addDoc } from "firebase/firestore/lite";

export async function queueThreatMemoryUpdate(scanData: any): Promise<void> {
  try {
    const queueRef = collection(db, "scans_queue");
    await addDoc(queueRef, {
      ...scanData,
      queued_at: new Date().toISOString(),
      status: "pending_verification"
    });
  } catch (error) {
    console.error("Failed to queue threat memory update:", error);
  }
}
