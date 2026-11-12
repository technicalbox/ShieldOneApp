import { Camera, CameraResultType, CameraSource } from "@capacitor/camera";
import { isNativePlatform } from "./platform";

/**
 * Captures an image directly using the native device camera.
 * Returns null if not running in a native platform or if user cancels.
 */
export async function capturePhotoFromCamera(): Promise<{ dataUrl: string; name: string } | null> {
  if (!isNativePlatform()) {
    return null;
  }

  try {
    const photo = await Camera.getPhoto({
      quality: 85,
      allowEditing: false,
      resultType: CameraResultType.DataUrl,
      source: CameraSource.Camera,
    });

    if (!photo.dataUrl) return null;

    return {
      dataUrl: photo.dataUrl,
      name: `camera-${Date.now()}.${photo.format || "jpeg"}`,
    };
  } catch (err: any) {
    const msg = err?.message || String(err);
    if (msg.includes("User cancelled") || msg.includes("cancelled")) {
      return null;
    }
    throw new Error(`Camera error: ${msg}`);
  }
}

