import { isNativePlatform } from "@/lib/platform/platform";

export type ExtractedEntities = {
  urls: string[];
  phones: string[];
  upiIds: string[];
  amounts: string[];
  ifscCodes: string[];
};

export type OcrExtractionResult = {
  text: string;
  method: "mlkit" | "tesseract" | "none";
  confidence: number;
  entities: ExtractedEntities;
  error?: string;
};

// Common Indian UPI handles (PSP banks and apps)
const UPI_HANDLES = new Set([
  "okhdfcbank",
  "okaxis",
  "oksbi",
  "okicici",
  "paytm",
  "ybl",
  "ibl",
  "axl",
  "apl",
  "upi",
  "fbl",
  "barodampay",
  "federal",
  "pingpay",
  "icici",
  "sbi",
  "kotak",
  "indus",
  "aubank",
  "pnb",
  "allbank",
  "rbl",
  "jupiteraxis",
  "slice",
  "timecosmos",
  "airtel",
  "freecharge",
  "postbank",
]);

/**
 * Extracts phone numbers, URLs, UPI IDs, amounts, and IFSC codes from raw OCR or message text.
 */
export function extractEntitiesFromText(text: string): ExtractedEntities {
  if (!text) {
    return { urls: [], phones: [], upiIds: [], amounts: [], ifscCodes: [] };
  }

  // 1. URLs (http/https, www., and common suspicious/standard domain links)
  const urlRegex = /\b((?:https?:\/\/|www\.)[^\s<>"']+|[a-zA-Z0-9-]+\.(?:xyz|top|club|live|online|site|info|tk|ml|ga|cf|gq|ly|in|com|net|org|co|gov|edu)(?:\/[^\s<>"']*)?)/gi;
  const rawUrls = text.match(urlRegex) || [];
  const urls = Array.from(new Set(rawUrls.map((u) => u.trim()))).slice(0, 10);

  // 2. Indian Mobile Numbers (+91 or 10-digit starting with 6, 7, 8, or 9)
  const phoneRegex = /(?:\+91[\s-]?)?[6-9]\d{9}\b/g;
  const rawPhones = text.match(phoneRegex) || [];
  const phones = Array.from(
    new Set(rawPhones.map((p) => p.replace(/^\+91[\s-]*/, "").replace(/[\s-]/g, "")))
  ).slice(0, 10);

  // 3. UPI IDs (e.g., merchant@okhdfcbank, user@paytm, 9876543210@ybl)
  // Excludes standard email domains (.com, .org, .net, .edu, .gov)
  const potentialUpiRegex = /\b[a-zA-Z0-9.\-_]{2,64}@([a-zA-Z0-9]{2,32})\b/g;
  const upiIds: string[] = [];
  let upiMatch: RegExpExecArray | null;
  while ((upiMatch = potentialUpiRegex.exec(text)) !== null) {
    const full = upiMatch[0].toLowerCase();
    const handle = upiMatch[1].toLowerCase();
    const isEmailDomain = /^(com|org|net|edu|gov|io|co|in|mil)$/i.test(handle);
    if (UPI_HANDLES.has(handle) || (!isEmailDomain && !handle.includes("."))) {
      upiIds.push(full);
    }
  }

  // 4. Currency amounts (₹, Rs., INR)
  const amountRegex = /(?:₹|rs\.?|inr)\s*([\d,]+(?:\.\d{1,2})?)/gi;
  const amounts: string[] = [];
  let amtMatch: RegExpExecArray | null;
  while ((amtMatch = amountRegex.exec(text)) !== null) {
    amounts.push(amtMatch[1].trim());
  }

  // 5. IFSC Codes (4 letters, 0, 6 alphanumerics)
  const ifscRegex = /\b[A-Z]{4}0[A-Z0-9]{6}\b/g;
  const rawIfsc = text.match(ifscRegex) || [];
  const ifscCodes = Array.from(new Set(rawIfsc)).slice(0, 5);

  return {
    urls,
    phones,
    upiIds: Array.from(new Set(upiIds)).slice(0, 10),
    amounts,
    ifscCodes,
  };
}

/**
 * Recognizes text from an image using Native Google ML Kit (on Android)
 * with graceful in-browser fallback to Tesseract.js.
 */
export async function extractTextFromImage(options: {
  imagePath?: string;
  imageDataUrl?: string;
  imageBlob?: Blob | File;
  onProgress?: (progressPercent: number, status: string) => void;
}): Promise<OcrExtractionResult> {
  const { imagePath, imageDataUrl, imageBlob, onProgress } = options;

  // 1. Native Path (Google ML Kit Text Recognition on Android/iOS)
  if (isNativePlatform() && imagePath) {
    try {
      onProgress?.(30, "Analyzing with Google ML Kit...");
      const { TextRecognition } = await import("@capacitor-mlkit/text-recognition");
      const result = await TextRecognition.processImage({
        path: imagePath,
      });

      const text = (result.text || "").trim();
      onProgress?.(100, "Text extraction complete");
      return {
        text,
        method: "mlkit",
        confidence: 95,
        entities: extractEntitiesFromText(text),
      };
    } catch (err: any) {
      console.warn("[OCR] Native ML Kit recognition failed, attempting fallback:", err);
    }
  }

  // 2. Client-side / Web fallback using Tesseract.js
  const source = imageDataUrl || imageBlob || imagePath;
  if (source) {
    try {
      onProgress?.(20, "Loading OCR engine...");
      const Tesseract = await import("tesseract.js");

      onProgress?.(40, "Reading screenshot text...");
      const result = await Tesseract.recognize(source, "eng", {
        logger: (m) => {
          if (m.status === "recognizing text" && typeof m.progress === "number") {
            onProgress?.(Math.round(40 + m.progress * 55), "Recognizing text...");
          }
        },
      });

      const text = (result.data?.text || "").trim();
      const confidence = Math.round(result.data?.confidence || 75);
      onProgress?.(100, "Text extraction complete");

      return {
        text,
        method: "tesseract",
        confidence,
        entities: extractEntitiesFromText(text),
      };
    } catch (err: any) {
      console.error("[OCR] Tesseract extraction failed:", err);
      return {
        text: "",
        method: "none",
        confidence: 0,
        entities: { urls: [], phones: [], upiIds: [], amounts: [], ifscCodes: [] },
        error: err?.message || "Failed to extract text from image",
      };
    }
  }

  return {
    text: "",
    method: "none",
    confidence: 0,
    entities: { urls: [], phones: [], upiIds: [], amounts: [], ifscCodes: [] },
    error: "No image source provided for OCR",
  };
}
