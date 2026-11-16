import jsQR from "jsqr";

declare global {
  interface Window {
    BarcodeDetector?: {
      new (options?: { formats: string[] }): {
        detect(source: ImageBitmapSource): Promise<Array<{ rawValue: string; format: string }>>;
      };
      getSupportedFormats?(): Promise<string[]>;
    };
  }
}

/**
 * Native BarcodeDetector (Tier 1).
 * Available in Chrome 83+ and Android Chromium WebViews.
 * Provides hardware-accelerated, orientation-invariant QR decoding.
 */
async function detectWithNativeBarcodeDetector(source: ImageBitmapSource): Promise<string | null> {
  const DetectorClass =
    (typeof window !== "undefined" && (window as any).BarcodeDetector) ||
    (typeof globalThis !== "undefined" && (globalThis as any).BarcodeDetector);

  if (!DetectorClass) {
    return null;
  }
  try {
    const detector = new DetectorClass({ formats: ["qr_code"] });
    const barcodes = await detector.detect(source);
    if (barcodes && barcodes.length > 0 && barcodes[0].rawValue) {
      return barcodes[0].rawValue.trim();
    }
  } catch {
    // Unsupported format or context error; fallback to software pipeline
  }
  return null;
}

/**
 * Center-crop helper to extract centered QR codes from camera photos.
 */
function tryCenterCrop(
  img: CanvasImageSource,
  sourceW: number,
  sourceH: number,
  cropRatio: number
): string | null {
  const cropW = Math.round(sourceW * cropRatio);
  const cropH = Math.round(sourceH * cropRatio);
  const startX = Math.round((sourceW - cropW) / 2);
  const startY = Math.round((sourceH - cropH) / 2);

  const canvas = document.createElement("canvas");
  const targetMax = 1000;
  const scale = Math.min(1, targetMax / Math.max(cropW, cropH));
  canvas.width = Math.max(1, Math.round(cropW * scale));
  canvas.height = Math.max(1, Math.round(cropH * scale));

  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;

  ctx.drawImage(img, startX, startY, cropW, cropH, 0, 0, canvas.width, canvas.height);
  const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const res = jsQR(imgData.data, imgData.width, imgData.height, { inversionAttempts: "attemptBoth" });
  return res?.data ?? null;
}

/**
 * Rotation helper to handle camera photos taken in landscape or tilted portrait.
 */
function tryRotations(c: HTMLCanvasElement): string | null {
  const angles = [90, 180, 270];
  for (const angle of angles) {
    const rotCanvas = document.createElement("canvas");
    const isSideways = angle === 90 || angle === 270;
    rotCanvas.width = isSideways ? c.height : c.width;
    rotCanvas.height = isSideways ? c.width : c.height;

    const ctx = rotCanvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) continue;

    ctx.translate(rotCanvas.width / 2, rotCanvas.height / 2);
    ctx.rotate((angle * Math.PI) / 180);
    ctx.drawImage(c, -c.width / 2, -c.height / 2);

    const imgData = ctx.getImageData(0, 0, rotCanvas.width, rotCanvas.height);
    const res = jsQR(imgData.data, imgData.width, imgData.height, { inversionAttempts: "attemptBoth" });
    if (res?.data) return res.data;
  }
  return null;
}

/**
 * Contrast enhancement helper for photos with glare, shadows, or low ambient light.
 */
function tryContrastEnhanced(c: HTMLCanvasElement): string | null {
  const ctx = c.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  const imgData = ctx.getImageData(0, 0, c.width, c.height);
  const data = new Uint8ClampedArray(imgData.data);

  let minL = 255;
  let maxL = 0;
  for (let i = 0; i < data.length; i += 4) {
    const lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    if (lum < minL) minL = lum;
    if (lum > maxL) maxL = lum;
  }

  if (maxL - minL < 180 && maxL > minL) {
    const range = maxL - minL;
    for (let i = 0; i < data.length; i += 4) {
      const lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
      const stretched = Math.min(255, Math.max(0, Math.round(((lum - minL) / range) * 255)));
      data[i] = stretched;
      data[i + 1] = stretched;
      data[i + 2] = stretched;
    }
    const res = jsQR(data, imgData.width, imgData.height, { inversionAttempts: "attemptBoth" });
    if (res?.data) return res.data;
  }
  return null;
}

/**
 * Synchronous canvas decoder using jsQR with color inversion and center-crop fallbacks.
 */
export function decodeFromCanvas(c: HTMLCanvasElement): string | null {
  const ctx = c.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;

  // Direct pass with both normal and inverted colors
  const imgData = ctx.getImageData(0, 0, c.width, c.height);
  const direct = jsQR(imgData.data, imgData.width, imgData.height, { inversionAttempts: "attemptBoth" });
  if (direct?.data) return direct.data;

  // Center crop (70%)
  const crop = tryCenterCrop(c, c.width, c.height, 0.7);
  if (crop) return crop;

  // Contrast stretch
  const enhanced = tryContrastEnhanced(c);
  if (enhanced) return enhanced;

  return null;
}

/**
 * Decodes QR from a live HTMLVideoElement with native BarcodeDetector acceleration.
 */
export async function decodeFromVideo(v: HTMLVideoElement): Promise<string | null> {
  if (v.readyState < 2) return null;

  // Tier 1: Hardware-accelerated native detector directly on video frame
  const native = await detectWithNativeBarcodeDetector(v);
  if (native) return native;

  // Tier 2: Canvas snapshot fallback
  const c = document.createElement("canvas");
  c.width = v.videoWidth || 640;
  c.height = v.videoHeight || 480;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;

  ctx.drawImage(v, 0, 0, c.width, c.height);
  return decodeFromCanvas(c);
}

/**
 * Complete multi-tier QR decoder for camera photos and image files.
 * Tier 1: Native BarcodeDetector (Chrome 83+)
 * Tier 2: Multi-scale downscaling (1600px, 1000px, 600px)
 * Tier 3: Center-crop passes (70% and 50%)
 * Tier 4: Canvas rotations (90°, 180°, 270°)
 * Tier 5: Contrast stretching / adaptive thresholding
 */
export async function decodeFromImage(img: HTMLImageElement): Promise<string | null> {
  // Tier 1: Native BarcodeDetector on full-res image element
  const nativeDirect = await detectWithNativeBarcodeDetector(img);
  if (nativeDirect) return nativeDirect;

  const naturalW = img.naturalWidth || img.width || 300;
  const naturalH = img.naturalHeight || img.height || 300;

  // Tier 2: Multi-scale processing
  const scales = [1600, 1000, 600];
  let primaryCanvas: HTMLCanvasElement | null = null;

  for (const maxDim of scales) {
    const scale = Math.min(1, maxDim / Math.max(naturalW, naturalH));
    const c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(naturalW * scale));
    c.height = Math.max(1, Math.round(naturalH * scale));
    const ctx = c.getContext("2d", { willReadFrequently: true });
    if (!ctx) continue;

    ctx.drawImage(img, 0, 0, c.width, c.height);
    if (!primaryCanvas) primaryCanvas = c;

    // Check scaled canvas with native detector
    const scaledNative = await detectWithNativeBarcodeDetector(c);
    if (scaledNative) return scaledNative;

    // Check with jsQR (both normal and inverted)
    const imgData = ctx.getImageData(0, 0, c.width, c.height);
    const res = jsQR(imgData.data, imgData.width, imgData.height, { inversionAttempts: "attemptBoth" });
    if (res?.data) return res.data;
  }

  // Tier 3: Center-crop passes (70% and 50% box) for camera photos
  for (const ratio of [0.7, 0.5]) {
    const cropRes = tryCenterCrop(img, naturalW, naturalH, ratio);
    if (cropRes) return cropRes;
  }

  if (primaryCanvas) {
    // Tier 4: Canvas rotations (90°, 180°, 270°)
    const rotRes = tryRotations(primaryCanvas);
    if (rotRes) return rotRes;

    // Tier 5: Contrast enhancement
    const contrastRes = tryContrastEnhanced(primaryCanvas);
    if (contrastRes) return contrastRes;
  }

  return null;
}

export async function decodeDataUrl(dataUrl: string): Promise<string | null> {
  try {
    const img = new Image();
    await new Promise<void>((res, rej) => {
      img.onload = () => res();
      img.onerror = () => rej(new Error("Failed to load image from dataUrl"));
      img.src = dataUrl;
    });
    return await decodeFromImage(img);
  } catch {
    return null;
  }
}

export async function decodeFile(file: File): Promise<string | null> {
  let url = "";
  try {
    url = URL.createObjectURL(file);
    const img = new Image();
    await new Promise<void>((res, rej) => {
      img.onload = () => res();
      img.onerror = () => rej(new Error("Failed to load image from file"));
      img.src = url;
    });
    return await decodeFromImage(img);
  } catch {
    return null;
  } finally {
    if (url) {
      URL.revokeObjectURL(url);
    }
  }
}
