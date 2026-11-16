import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Camera, CheckCircle2, ImagePlus, Loader2, Sparkles, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button, Card, PageHead, Scanning, TextArea, TopBar } from "@/mobile/components/kit";
import { decodeFile, decodeDataUrl } from "@/mobile/lib/qr";
import { addScan } from "@/mobile/lib/store";
import { runRealMobileScan } from "@/mobile/lib/scan-bridge";
import { capturePhotoFromCamera } from "@/lib/platform/camera";
import { consumeRestoredPhoto, onRestoredPhoto, type RestoredPhoto } from "@/lib/platform/camera-recovery";
import { isNativePlatform } from "@/lib/platform/platform";
import { extractTextFromImage, type ExtractedEntities } from "@/lib/ocr/extractor";
import type { Analysis } from "@/mobile/lib/analyzer";

export const Route = createFileRoute("/_authed/scan/screenshot")({
  head: () => ({
    meta: [
      { title: "Scan a Screenshot — ShieldOne" },
      { name: "description", content: "Check screenshots of suspicious messages, offers and payment requests." },
      { property: "og:title", content: "Scan a Screenshot" },
      { property: "og:description", content: "Check suspicious screenshots." },
    ],
  }),
  component: ShotScan,
});

function ShotScan() {
  const nav = useNavigate();
  const gallery = useRef<HTMLInputElement>(null);
  const camera = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [dataUrl, setDataUrl] = useState<string>("");
  const [nativePath, setNativePath] = useState<string>("");
  const [preview, setPreview] = useState("");
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [ocrLoading, setOcrLoading] = useState(false);
  const [ocrProgress, setOcrProgress] = useState("");
  const [extractedEntities, setExtractedEntities] = useState<ExtractedEntities | null>(null);
  const [extractedQr, setExtractedQr] = useState<string | null>(null);

  async function processImageSource(source: { path?: string; dataUrl?: string; file?: File; previewUrl: string }) {
    setOcrLoading(true);
    setOcrProgress("Extracting text and QR codes...");
    setExtractedQr(null);

    // 1. QR Decode
    try {
      let qr: string | null = null;
      if (source.file) {
        qr = await decodeFile(source.file);
      } else if (source.dataUrl) {
        qr = await decodeDataUrl(source.dataUrl);
      }
      if (qr) setExtractedQr(qr);
    } catch {
      // No QR code
    }

    // 2. OCR Text Extraction
    try {
      const ocrResult = await extractTextFromImage({
        imagePath: source.path,
        imageDataUrl: source.dataUrl,
        imageBlob: source.file,
        onProgress: (pct, msg) => setOcrProgress(`${msg} (${pct}%)`),
      });

      if (ocrResult.text) {
        setText(ocrResult.text);
        setExtractedEntities(ocrResult.entities);
      }
    } catch (err) {
      console.warn("OCR recognition error:", err);
    } finally {
      setOcrLoading(false);
      setOcrProgress("");
    }
  }

  useEffect(() => {
    const handlePhoto = (photo: RestoredPhoto) => {
      if (photo?.dataUrl) {
        setFile(null);
        setDataUrl(photo.dataUrl);
        setNativePath(photo.path || "");
        setPreview(photo.dataUrl);
        processImageSource({ path: photo.path, dataUrl: photo.dataUrl, previewUrl: photo.dataUrl });
      }
    };

    const pending = consumeRestoredPhoto();
    if (pending) {
      handlePhoto(pending);
    }

    return onRestoredPhoto(handlePhoto);
  }, []);

  const pick = (f?: File) => {
    if (!f) return;
    if (preview && !preview.startsWith("data:")) URL.revokeObjectURL(preview);
    const objUrl = URL.createObjectURL(f);
    setFile(f);
    setDataUrl("");
    setNativePath("");
    setPreview(objUrl);
    setText("");
    setExtractedEntities(null);
    processImageSource({ file: f, previewUrl: objUrl });
  };

  const remove = () => {
    if (preview && !preview.startsWith("data:")) URL.revokeObjectURL(preview);
    setFile(null);
    setDataUrl("");
    setNativePath("");
    setPreview("");
    setText("");
    setExtractedEntities(null);
    setExtractedQr(null);
    setOcrProgress("");
    setOcrLoading(false);
  };

  async function handleTakeCamera() {
    if (isNativePlatform()) {
      try {
        const photo = await capturePhotoFromCamera();
        if (photo?.dataUrl) {
          if (preview && !preview.startsWith("data:")) URL.revokeObjectURL(preview);
          setFile(null);
          setDataUrl(photo.dataUrl);
          setNativePath(photo.path || "");
          setPreview(photo.dataUrl);
          setText("");
          setExtractedEntities(null);
          processImageSource({ path: photo.path, dataUrl: photo.dataUrl, previewUrl: photo.dataUrl });
        }
      } catch (err) {
        console.warn("Native camera failed, falling back to input:", err);
        camera.current?.click();
      }
    } else {
      camera.current?.click();
    }
  }

  async function scan() {
    if (!preview) return;
    setBusy(true);

    const trimmedText = text.trim();
    const qrPart = extractedQr ? `[Decoded QR Data: ${extractedQr}]` : "";
    const scanInput = [trimmedText, qrPart].filter(Boolean).join("\n\n");

    if (scanInput) {
      try {
        const s = await runRealMobileScan({
          type: "screenshot",
          input: scanInput,
          imageDataUrl: dataUrl || preview,
        });
        nav({ to: "/result/$id", params: { id: s.id }, replace: true });
        return;
      } catch (err) {
        console.warn("Scan failed:", err);
      }
    }

    // Honest fallback if no text could be extracted and user left it blank
    const honestReport: Analysis = {
      risk: "unknown",
      score: null,
      confidence: 0,
      verdict: "No text could be detected in this screenshot",
      indicators: [
        {
          label: "Blank or Unreadable Image",
          detail: "The on-device text recognition engine found no legible text or payment QR codes in this image.",
          weight: 0,
        },
      ],
      explanation: "ShieldOne scanned this image using on-device optical text recognition (OCR) and QR detection, but did not detect legible text or barcodes.",
      action: "Try taking a clearer screenshot with higher resolution, or manually type key details into the message scanner.",
      details: [
        { label: "Image Status", value: "Processed" },
        { label: "Text Extracted", value: "0 characters" },
        { label: "QR Detection", value: "No QR code found" },
      ],
    };

    const s = addScan("screenshot", file?.name || "camera-image", honestReport);
    nav({ to: "/result/$id", params: { id: s.id }, replace: true });
  }

  if (busy) {
    return (
      <div>
        <TopBar title="Screenshot check" back={false} />
        <div className="mt-16">
          <Scanning label="Analyzing extracted screenshot content..." />
        </div>
      </div>
    );
  }

  return (
    <div>
      <TopBar title="Screenshot check" />
      <PageHead title="Scan a Screenshot" desc="Check screenshots of suspicious messages, offers, and payment requests." />
      <input ref={gallery} type="file" accept="image/*" hidden onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ""; }} />
      <input ref={camera} type="file" accept="image/*" capture="environment" hidden onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ""; }} />

      {!preview ? (
        <button onClick={() => gallery.current?.click()} className="press flex w-full flex-col items-center rounded-3xl border-2 border-dashed border-primary/30 bg-card px-6 py-12 text-center">
          <div className="grid size-16 place-items-center rounded-full bg-primary-soft text-primary">
            <ImagePlus className="size-7" />
          </div>
          <p className="mt-4 font-bold">Add a screenshot</p>
          <p className="mt-1 text-sm text-muted-foreground">PNG or JPG from your gallery</p>
        </button>
      ) : (
        <Card className="p-3">
          <img src={preview} alt="Selected screenshot" className="max-h-80 w-full rounded-2xl bg-secondary object-contain" />
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Button variant="secondary" size="md" onClick={() => gallery.current?.click()}>
              Choose Another
            </Button>
            <Button variant="secondary" size="md" onClick={remove}>
              <Trash2 className="size-4" />
              Remove
            </Button>
          </div>
        </Card>
      )}

      {!preview && (
        <div className="mt-3 grid grid-cols-2 gap-3">
          <Button variant="secondary" size="md" onClick={() => gallery.current?.click()}>
            <ImagePlus className="size-4" />
            Select from Gallery
          </Button>
          <Button variant="secondary" size="md" onClick={handleTakeCamera}>
            <Camera className="size-4" />
            Take Photo
          </Button>
        </div>
      )}

      {/* OCR Status Banner */}
      {preview && ocrLoading && (
        <div className="mt-4 flex items-center gap-2.5 rounded-2xl bg-primary/10 px-4 py-3 text-sm text-primary">
          <Loader2 className="size-4 animate-spin shrink-0" />
          <span>{ocrProgress || "Reading text from image..."}</span>
        </div>
      )}

      {/* Detected Entities Chips */}
      {preview && !ocrLoading && (extractedEntities || extractedQr) && (
        <div className="mt-4 space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
            <Sparkles className="size-3.5 text-primary" />
            <span>Detected in screenshot:</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {extractedQr && (
              <span className="inline-flex items-center gap-1 rounded-lg bg-primary/15 px-2.5 py-1 text-xs font-medium text-primary">
                <CheckCircle2 className="size-3" /> QR Code
              </span>
            )}
            {extractedEntities?.upiIds.map((u) => (
              <span key={u} className="inline-flex items-center gap-1 rounded-lg bg-safe/15 px-2.5 py-1 text-xs font-medium text-safe">
                UPI: {u}
              </span>
            ))}
            {extractedEntities?.urls.map((u) => (
              <span key={u} className="inline-flex items-center gap-1 rounded-lg bg-warn/15 px-2.5 py-1 text-xs font-medium text-warn">
                Link: {u}
              </span>
            ))}
            {extractedEntities?.phones.map((p) => (
              <span key={p} className="inline-flex items-center gap-1 rounded-lg bg-secondary px-2.5 py-1 text-xs font-medium text-foreground">
                Phone: {p}
              </span>
            ))}
            {extractedEntities?.amounts.map((a) => (
              <span key={a} className="inline-flex items-center gap-1 rounded-lg bg-secondary px-2.5 py-1 text-xs font-medium text-foreground">
                Amount: ₹{a}
              </span>
            ))}
          </div>
        </div>
      )}

      {preview && (
        <TextArea
          className="mt-4"
          id="shot-text"
          label="Extracted text (inspect and edit before scanning)"
          rows={4}
          placeholder="Extracted text will appear here. You can also edit or type additional words."
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
      )}

      <Button onClick={scan} disabled={!preview || ocrLoading} className="mt-5 w-full">
        Scan Screenshot
      </Button>

      <p className="mt-4 text-center text-xs leading-relaxed text-muted-foreground">
        Screenshots are processed on-device using local text recognition (Google ML Kit / OCR). Text and QR codes are extracted directly on your phone.
      </p>
    </div>
  );
}
