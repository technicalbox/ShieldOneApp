import { useCallback, useRef, useState } from "react";
import { decodeDataUrl } from "@/mobile/lib/qr";
import { Camera, FileImage, Link2, QrCode, ScanLine, ShieldCheck, Upload, X } from "lucide-react";
import { Action } from "@/components/primitives/action";
import { cn } from "@/lib/utils";
import type { ScanInputType, ScanRequest } from "@/lib/scan/types";
import { isNativePlatform } from "@/lib/platform/platform";
import { capturePhotoFromCamera } from "@/lib/platform/camera";

const MODES: Array<{
  id: ScanInputType;
  label: string;
  icon: typeof ScanLine;
  hint: string;
}> = [
  { id: "text", label: "Text", icon: ScanLine, hint: "Paste a message, email, or SMS" },
  { id: "url", label: "Link", icon: Link2, hint: "Check a link before you open it" },
  { id: "image", label: "Image", icon: FileImage, hint: "Upload a screenshot to read" },
  { id: "qr", label: "QR code", icon: QrCode, hint: "Upload a QR image to decode it" },
];

const SAMPLE =
  "Hi Dad, I lost my phone so this is my new number. I'm in trouble and need ₹20,000 urgently — please send it by UPI now and don't tell mum.";

const MAX_IMAGE_BYTES = 6 * 1024 * 1024;

type ScannerPanelProps = {
  running: boolean;
  /** Which input tab opens first, driven by the ?mode= search param. */
  initialMode?: ScanInputType;
  onScan: (request: ScanRequest) => void;
  onReset: () => void;
};

async function downscaleAndOptimizeImage(dataUrl: string): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 1600;
      if (img.width <= maxDim && img.height <= maxDim && dataUrl.length < 1_500_000) {
        resolve(dataUrl);
        return;
      }
      const scale = Math.min(maxDim / img.width, maxDim / img.height, 1);
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(dataUrl);
        return;
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL("image/jpeg", 0.85));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

async function fileToDataUrl(file: File): Promise<string> {
  const rawData = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("That image could not be read."));
    reader.readAsDataURL(file);
  });
  return downscaleAndOptimizeImage(rawData);
}

async function decodeQr(dataUrl: string): Promise<string | null> {
  return decodeDataUrl(dataUrl);
}

/** The four ways into a scan, in one composed surface. */
export function ScannerPanel({
  running,
  initialMode = "text",
  onScan,
  onReset,
}: ScannerPanelProps) {
  const [mode, setMode] = useState<ScanInputType>(initialMode);
  const [text, setText] = useState("");
  const [url, setUrl] = useState("");
  const [allowCloudAi, setAllowCloudAi] = useState(false);
  const [imageDataUrl, setImageDataUrl] = useState<string | null>(null);
  const [imageName, setImageName] = useState<string | null>(null);
  const [decoded, setDecoded] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const clearImage = () => {
    setImageDataUrl(null);
    setImageName(null);
    setDecoded(null);
  };

  const switchMode = (next: ScanInputType) => {
    setMode(next);
    setError(null);
    clearImage();
    setAllowCloudAi(false);
    onReset();
  };

  const handleFile = useCallback(
    async (file: File | undefined) => {
      if (!file) return;
      setError(null);
      if (!file.type.startsWith("image/")) {
        setError("That file is not an image.");
        return;
      }
      if (file.size > MAX_IMAGE_BYTES) {
        setError("Images must be smaller than 6 MB.");
        return;
      }
      const dataUrl = await fileToDataUrl(file);
      setImageDataUrl(dataUrl);
      setImageName(file.name);

      if (mode === "qr") {
        try {
          const value = await decodeQr(dataUrl);
          if (!value) {
            setDecoded(null);
            setError("No QR code was found in that image.");
            return;
          }
          setDecoded(value);
        } catch {
          setError("That QR image could not be decoded.");
        }
      }
    },
    [mode],
  );

  const handleCamera = useCallback(async () => {
    setError(null);
    if (isNativePlatform()) {
      try {
        const result = await capturePhotoFromCamera();
        if (!result) return;
        const optimized = await downscaleAndOptimizeImage(result.dataUrl);
        setImageDataUrl(optimized);
        setImageName(result.name);

        if (mode === "qr") {
          try {
            const value = await decodeQr(optimized);
            if (!value) {
              setDecoded(null);
              setError("No QR code was detected in the captured photo.");
              return;
            }
            setDecoded(value);
          } catch {
            setError("That QR photo could not be decoded.");
          }
        }
        return;
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : String(err);
        console.warn("Native camera failed, falling back to camera input:", msg);
      }
    }
    cameraInputRef.current?.click();
  }, [mode]);

  const submit = () => {
    setError(null);
    if (mode === "text") {
      if (text.trim().length < 8) {
        setError("Paste a little more of the message so there is something to analyse.");
        return;
      }
      onScan({
        inputType: "text",
        text: text.trim(),
        allowCloudAiAnalysis: allowCloudAi,
      });
      return;
    }
    if (mode === "url") {
      const value = url.trim();
      if (!/^https?:\/\/\S+\.\S+/i.test(value)) {
        setError("Enter a full link, starting with http:// or https://");
        return;
      }
      onScan({ inputType: "url", url: value, text: value });
      return;
    }
    if (mode === "image") {
      if (!imageDataUrl) {
        setError("Upload a screenshot first.");
        return;
      }
      onScan({
        inputType: "image",
        imageDataUrl,
        ...(imageName ? { imageName } : {}),
        ...(text.trim() ? { text: text.trim() } : {}),
      });
      return;
    }
    if (!decoded) {
      setError("Upload a QR image so it can be decoded first.");
      return;
    }
    const isUrl = /^https?:\/\//i.test(decoded);
    onScan({
      inputType: "qr",
      text: decoded,
      ...(isUrl ? { url: decoded } : {}),
    });
  };

  const activeMode = MODES.find((m) => m.id === mode) ?? MODES[0]!;

  return (
    <section aria-label="Run a scan" className="glass rounded-2xl p-4 sm:p-6 md:p-8">
      <div
        role="tablist"
        aria-label="Scan input type"
        className="grid grid-cols-4 gap-1 rounded-pill border border-hairline bg-surface/40 p-1 sm:gap-2 sm:p-1.5"
      >
        {MODES.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            role="tab"
            type="button"
            aria-selected={mode === id}
            disabled={running}
            onClick={() => switchMode(id)}
            className={cn(
              "inline-flex min-h-[44px] flex-1 items-center justify-center gap-1 sm:gap-2 rounded-pill px-2 sm:px-4 py-2 text-xs sm:text-sm font-medium transition-all duration-300 ease-out-expo disabled:opacity-50",
              mode === id
                ? "bg-surface-raised text-foreground shadow-[var(--shadow-ambient)]"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Icon className="size-4 shrink-0" aria-hidden />
            <span className="truncate">{label}</span>
          </button>
        ))}
      </div>

      <p className="mt-3 sm:mt-4 text-xs text-muted-foreground">{activeMode.hint}</p>

      <div className="mt-4">
        {mode === "text" ? (
          <div>
            <div className="mb-3 flex items-start gap-2.5 rounded-xl border border-hairline bg-surface/30 p-3 text-xs text-muted-foreground">
              <ShieldCheck className="size-4 shrink-0 text-signal mt-0.5" aria-hidden />
              <div>
                <p className="font-medium text-foreground">Device-local scan by default</p>
                <p className="mt-0.5 leading-relaxed">
                  Your private message stays strictly on your device. ShieldOne never transmits message bodies to the cloud without your explicit consent.
                </p>
              </div>
            </div>
            <label htmlFor="scan-text" className="sr-only">
              Message to scan
            </label>
            <textarea
              id="scan-text"
              value={text}
              disabled={running}
              onChange={(e) => setText(e.target.value)}
              rows={5}
              placeholder="Paste the message exactly as you received it…"
              className="w-full resize-y rounded-xl border border-hairline bg-surface/40 p-3.5 sm:p-4 text-[0.9375rem] leading-relaxed text-foreground placeholder:text-muted-foreground/60 focus:border-signal/40 focus:outline-none"
            />
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                disabled={running}
                onClick={() => setText(SAMPLE)}
                className="min-h-[36px] font-mono text-[0.625rem] uppercase tracking-[0.14em] text-signal hover:text-signal-dim disabled:opacity-50"
              >
                Try a sample message
              </button>
              <span className="font-mono text-[0.625rem] uppercase tracking-[0.14em] text-muted-foreground/70">
                {text.length} chars
              </span>
            </div>

            <div className="mt-4 rounded-xl border border-hairline bg-surface/20 p-3.5">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={allowCloudAi}
                  onChange={(e) => setAllowCloudAi(e.target.checked)}
                  disabled={running}
                  className="mt-0.5 size-4 rounded border-hairline bg-surface text-signal focus:ring-signal/40"
                />
                <div className="text-xs">
                  <span className="font-medium text-foreground">
                    Allow cloud AI analysis (Google Gemini)
                  </span>
                  <p className="mt-0.5 text-muted-foreground leading-relaxed">
                    Opt in to deep cloud AI reasoning if device-local threat detection cannot determine a verdict. If unchecked, your message remains 100% on-device.
                  </p>
                </div>
              </label>
            </div>
          </div>
        ) : null}

        {mode === "url" ? (
          <div>
            <label htmlFor="scan-url" className="sr-only">
              Link to check
            </label>
            <input
              id="scan-url"
              type="url"
              inputMode="url"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              value={url}
              disabled={running}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com/verify-account"
              className="w-full rounded-xl border border-hairline bg-surface/40 px-4 py-3.5 text-[0.9375rem] text-foreground placeholder:text-muted-foreground/60 focus:border-signal/40 focus:outline-none"
            />
            <p className="mt-2 text-xs text-muted-foreground">
              ShieldOne inspects the address itself. It never opens the link for you.
            </p>
          </div>
        ) : null}

        {mode === "image" || mode === "qr" ? (
          <div>
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                void handleFile(e.dataTransfer.files[0]);
              }}
              className={cn(
                "flex flex-col items-center gap-3 rounded-xl border border-dashed border-hairline bg-surface/30 px-4 py-8 sm:px-6 sm:py-10 text-center transition-colors duration-300",
                dragging && "border-signal/50 bg-surface/60",
              )}
            >
              {imageDataUrl ? (
                <>
                  <img
                    src={imageDataUrl}
                    alt={imageName ?? "Uploaded image preview"}
                    className="max-h-44 rounded-lg border border-hairline object-contain"
                  />
                  <div className="flex items-center gap-3">
                    <span className="max-w-[24ch] truncate text-xs text-muted-foreground">
                      {imageName}
                    </span>
                    <button
                      type="button"
                      onClick={clearImage}
                      disabled={running}
                      className="inline-flex min-h-[36px] items-center gap-1 font-mono text-[0.625rem] uppercase tracking-[0.14em] text-muted-foreground hover:text-foreground disabled:opacity-50"
                    >
                      <X className="size-3" aria-hidden /> Remove
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <span className="flex size-11 items-center justify-center rounded-full bg-surface-raised text-signal">
                    <Upload className="size-5" aria-hidden />
                  </span>
                  <p className="text-sm text-foreground">
                    Drop {mode === "qr" ? "a QR code image" : "a screenshot"} here
                  </p>
                  <p className="text-xs text-muted-foreground">PNG or JPG, up to 6 MB</p>
                </>
              )}

              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(e) => void handleFile(e.target.files?.[0])}
              />
              <input
                ref={cameraInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                className="sr-only"
                onChange={(e) => void handleFile(e.target.files?.[0])}
              />
              <div className="flex flex-wrap items-center justify-center gap-2">
                <Action
                  variant="signal"
                  size="sm"
                  type="button"
                  disabled={running}
                  onClick={() => void handleCamera()}
                  className="flex min-h-[44px] items-center gap-1.5"
                >
                  <Camera className="size-4" aria-hidden />
                  Take photo
                </Action>
                <Action
                  variant="glass"
                  size="sm"
                  type="button"
                  disabled={running}
                  onClick={() => fileRef.current?.click()}
                  className="min-h-[44px]"
                >
                  Choose a file
                </Action>
              </div>
            </div>

            {mode === "qr" && decoded ? (
              <div className="mt-3 rounded-xl border border-hairline bg-surface/40 p-4">
                <p className="label-mono">Decoded on your device</p>
                <p className="mt-1.5 break-all font-mono text-xs text-foreground/90">
                  {decoded}
                </p>
              </div>
            ) : null}

            {mode === "image" ? (
              <div className="mt-3">
                <label htmlFor="scan-image-note" className="label-mono">
                  Context (optional)
                </label>
                <input
                  id="scan-image-note"
                  value={text}
                  disabled={running}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Who sent it, and how?"
                  className="mt-2 w-full rounded-xl border border-hairline bg-surface/40 px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-signal/40 focus:outline-none"
                />
              </div>
            ) : null}
          </div>
        ) : null}
      </div>

      {error ? (
        <p role="alert" className="mt-4 text-sm text-danger">
          {error}
        </p>
      ) : null}

      <Action
        variant="signal"
        size="lg"
        dot
        type="button"
        disabled={running}
        onClick={submit}
        className="mt-6 w-full justify-center min-h-[48px] text-base font-medium"
      >
        {running ? "Analysing…" : "Run scan"}
      </Action>

      <p className="mt-3 text-center text-xs leading-relaxed text-muted-foreground/80">
        ShieldOne explains its reasoning and states what it could not verify. It never
        claims certainty it does not have.
      </p>
    </section>
  );
}
