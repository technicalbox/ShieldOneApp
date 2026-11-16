import { App as CapApp } from "@capacitor/app";
import { isNativePlatform } from "./platform";

export type RestoredPhoto = {
  dataUrl: string;
  name: string;
};

const PENDING_KEY = "shieldone.pending_camera";
const MAX_PENDING_AGE_MS = 5 * 60 * 1000; // 5 minutes

let restoredPhoto: RestoredPhoto | null = null;
const listeners = new Set<(photo: RestoredPhoto) => void>();
let initialized = false;

export function markPendingCamera(route: string): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(
      PENDING_KEY,
      JSON.stringify({
        route,
        timestamp: Date.now(),
      })
    );
  } catch {
    /* ignore storage errors */
  }
}

export function clearPendingCamera(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(PENDING_KEY);
  } catch {
    /* ignore storage errors */
  }
}

export function getPendingCamera(): { route: string; timestamp: number } | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(PENDING_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.route === "string" && typeof parsed.timestamp === "number") {
      if (Date.now() - parsed.timestamp < MAX_PENDING_AGE_MS) {
        return parsed;
      }
      clearPendingCamera();
    }
  } catch {
    clearPendingCamera();
  }
  return null;
}

export function consumeRestoredPhoto(): RestoredPhoto | null {
  const photo = restoredPhoto;
  restoredPhoto = null;
  return photo;
}

export function onRestoredPhoto(callback: (photo: RestoredPhoto) => void): () => void {
  listeners.add(callback);
  return () => {
    listeners.delete(callback);
  };
}

export function initCameraRecovery(): void {
  if (initialized || !isNativePlatform()) return;
  initialized = true;

  CapApp.addListener("appRestoredResult", (result: any) => {
    const pluginId = String(result?.pluginId || "").toLowerCase();
    const methodName = String(result?.methodName || "").toLowerCase();
    if (pluginId !== "camera" || (methodName !== "getphoto" && methodName !== "takephoto")) {
      return;
    }

    if (result.success && result.data) {
      const data = result.data;
      const dataUrl =
        data.dataUrl ||
        (data.base64String ? `data:image/${data.format || "jpeg"};base64,${data.base64String}` : "") ||
        data.webPath ||
        data.path ||
        "";

      if (dataUrl) {
        const photo: RestoredPhoto = {
          dataUrl,
          name: `camera-${Date.now()}.${data.format || "jpeg"}`,
        };
        restoredPhoto = photo;
        clearPendingCamera();

        // Notify active subscribers immediately
        listeners.forEach((fn) => {
          try {
            fn(photo);
          } catch (err) {
            console.error("[CameraRecovery] Listener error:", err);
          }
        });
        return;
      }
    }

    // Cancellation or permission failure
    clearPendingCamera();
  });
}
