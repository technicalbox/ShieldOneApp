import { Camera, CameraResultType, CameraSource } from "@capacitor/camera";
import { isNativePlatform } from "./platform";
import { markPendingCamera, clearPendingCamera } from "./camera-recovery";

/**
 * Captures an image directly using the native device camera.
 * Returns null if not running in a native platform or if user cancels.
 */
export async function capturePhotoFromCamera(): Promise<{ dataUrl: string; name: string } | null> {
  if (!isNativePlatform()) {
    return null;
  }

  const currentPath = typeof window !== "undefined" ? window.location.pathname : "/scan/screenshot";
  markPendingCamera(currentPath);

  try {
    const photo = await Camera.getPhoto({
      quality: 85,
      allowEditing: false,
      resultType: CameraResultType.DataUrl,
      source: CameraSource.Camera,
    });

    clearPendingCamera();

    if (!photo.dataUrl) return null;

    return {
      dataUrl: photo.dataUrl,
      path: photo.path,
      name: `camera-${Date.now()}.${photo.format || "jpeg"}`,
    };
  } catch (err: any) {
    clearPendingCamera();
    const msg = err?.message || String(err);
    if (msg.includes("User cancelled") || msg.includes("cancelled")) {
      return null;
    }
    throw new Error(`Camera error: ${msg}`);
  }
}

