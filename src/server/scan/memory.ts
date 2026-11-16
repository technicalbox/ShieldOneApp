import { db } from "../../lib/firebase/server-client";
import { collection, addDoc } from "firebase/firestore/lite";

export async function queueThreatMemoryUpdate(scanData: any): Promise<void> {
  // Strictly URLs only: never queue or persist private messages or derived reports
  if (!scanData || scanData.inputType !== "url" || !scanData.url) {
    return;
  }
  try {
    const queueRef = collection(db, "scans_queue");
    // Strip private message bodies from persistent server memory queue
    const { inputText, ...safeScanData } = scanData || {};
    await addDoc(queueRef, {
      ...safeScanData,
      input_preview: safeScanData.inputType === "url" && safeScanData.url ? safeScanData.url : "[Private content — kept local on-device]",
      queued_at: new Date().toISOString(),
      status: "pending_verification"
    });
  } catch (error) {
    console.error("Failed to queue threat memory update:", error);
  }
}
