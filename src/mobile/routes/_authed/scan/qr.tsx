import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Camera, ImageUp, Info, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button, PageHead, Scanning, TopBar } from "@/mobile/components/kit";
import { decodeFile, decodeFromCanvas, decodeDataUrl, decodeFromVideo } from "@/mobile/lib/qr";
import { runRealMobileScan } from "@/mobile/lib/scan-bridge";
import { capturePhotoFromCamera } from "@/lib/platform/camera";
import { consumeRestoredPhoto, onRestoredPhoto, type RestoredPhoto } from "@/lib/platform/camera-recovery";
import { isNativePlatform } from "@/lib/platform/platform";

export const Route = createFileRoute("/_authed/scan/qr")({
  head: () => ({ meta: [{ title: "QR & Payment Safety — ShieldOne" }, { name: "description", content: "Check where a QR code leads before interacting with it." }, { property: "og:title", content: "QR & Payment Safety" }, { property: "og:description", content: "Check QR codes and payment links." }] }),
  component: QrScan,
});

function QrScan() {
  const nav = useNavigate();
  const file = useRef<HTMLInputElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const loopTimer = useRef<any>(null);
  const isLooping = useRef<boolean>(false);
  const [cam, setCam] = useState(false);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const stop = () => {
    if (loopTimer.current) {
      clearTimeout(loopTimer.current);
      loopTimer.current = null;
    }
    isLooping.current = false;
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
    setCam(false);
  };

  useEffect(() => stop, []);

  useEffect(() => {
    const handlePhoto = async (photo: RestoredPhoto) => {
      if (photo?.dataUrl) {
        try {
          const decoded = await decodeDataUrl(photo.dataUrl);
          if (decoded) {
            finish(decoded);
          } else {
            setErr("No QR code found in photo. Make sure the QR code is in focus, well-lit, and clearly framed.");
          }
        } catch {
          setErr("Failed to analyze QR code from camera photo.");
        }
      }
    };

    const pending = consumeRestoredPhoto();
    if (pending) {
      handlePhoto(pending);
    }

    return onRestoredPhoto(handlePhoto);
  }, []);

  async function finish(data: string) {
    stop();
    setBusy(true);
    try {
      const s = await runRealMobileScan({ type: "qr", input: data });
      nav({ to: "/result/$id", params: { id: s.id }, replace: true });
    } catch (err: any) {
      setErr(err?.message || "Failed to analyze QR code. Please try again.");
      setBusy(false);
    }
  }

  async function handleScanClick() {
    setErr("");
    if (isNativePlatform()) {
      try {
        const photo = await capturePhotoFromCamera();
        if (photo?.dataUrl) {
          const decoded = await decodeDataUrl(photo.dataUrl);
          if (decoded) {
            finish(decoded);
            return;
          } else {
            setErr("No QR code found in photo. Align the QR code in the center and ensure good lighting.");
            return;
          }
        }
      } catch (err) {
        console.warn("Native camera failed, trying live stream:", err);
      }
    }
    startCam();
  }

  async function startCam() {
    setErr("");
    try {
      stream.current = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: "environment" },
          width: { ideal: 1920, min: 640 },
          height: { ideal: 1080, min: 480 },
          advanced: [{ focusMode: "continuous" } as any],
        },
      });
      setCam(true);
      isLooping.current = true;
      requestAnimationFrame(() => {
        if (video.current) {
          video.current.srcObject = stream.current;
          video.current.play().catch(() => {});
          loop();
        }
      });
    } catch {
      setErr("Camera access was blocked. Allow camera permission or upload a QR image instead.");
    }
  }

  async function loop() {
    if (!isLooping.current || !stream.current || busy) return;
    const v = video.current;
    if (v && v.readyState >= 2) {
      try {
        const decoded = await decodeFromVideo(v);
        if (decoded) {
          finish(decoded);
          return;
        }
      } catch {
        /* frame decode error */
      }
    }
    if (isLooping.current && stream.current) {
      loopTimer.current = setTimeout(loop, 180);
    }
  }

  async function upload(f?: File) {
    if (!f) return;
    setErr("");
    try {
      const d = await decodeFile(f);
      if (d) {
        finish(d);
      } else {
        setErr("No QR code found in this image. Try a clearer, closer picture.");
      }
    } catch {
      setErr("Could not process this image file. Please try another.");
    }
  }

  if (busy) {
    return (
      <div>
        <TopBar title="QR check" back={false} />
        <div className="mt-16">
          <Scanning label="Checking this QR code" />
        </div>
      </div>
    );
  }

  return (
    <div>
      <TopBar title="QR check" />
      <PageHead title="QR & Payment Safety" desc="Check where a QR code leads before interacting with it." />
      <input ref={file} type="file" accept="image/*" hidden onChange={(e) => { upload(e.target.files?.[0]); e.target.value = ""; }} />
      {cam ? (
        <div className="relative overflow-hidden rounded-3xl bg-ink shadow-float">
          <video ref={video} muted playsInline className="aspect-square w-full object-cover" />
          {/* Viewfinder reticle with corner guides & animated laser sweep */}
          <div className="pointer-events-none absolute inset-10 rounded-3xl border border-primary-foreground/30">
            {/* 4 corner brackets */}
            <div className="absolute left-0 top-0 size-6 border-l-4 border-t-4 border-primary rounded-tl-xl" />
            <div className="absolute right-0 top-0 size-6 border-r-4 border-t-4 border-primary rounded-tr-xl" />
            <div className="absolute bottom-0 left-0 size-6 border-b-4 border-l-4 border-primary rounded-bl-xl" />
            <div className="absolute bottom-0 right-0 size-6 border-b-4 border-r-4 border-primary rounded-br-xl" />
            {/* Laser scanning beam */}
            <span className="scan-sweep absolute inset-x-0 top-0 h-full bg-gradient-to-b from-transparent via-primary/40 to-transparent" />
          </div>
          <button onClick={stop} aria-label="Stop camera" className="press absolute right-3 top-3 grid size-11 place-items-center rounded-full bg-card/90 shadow-sm backdrop-blur-md">
            <X className="size-5" />
          </button>
          <div className="absolute inset-x-0 bottom-4 text-center">
            <span className="inline-flex rounded-full bg-black/60 px-4 py-1.5 text-xs font-semibold text-white backdrop-blur-md">
              Align QR code inside the frame
            </span>
          </div>
        </div>
      ) : (
        <div className="grid gap-3">
          <Button onClick={handleScanClick}><Camera className="size-5" />Scan with Camera</Button>
          <Button variant="secondary" onClick={() => file.current?.click()}><ImageUp className="size-5" />Upload QR Image</Button>
        </div>
      )}
      {err && <p className="mt-3 text-sm text-danger" role="alert">{err}</p>}
      <div className="mt-6 flex gap-3 rounded-3xl bg-warn-soft p-5">
        <Info className="mt-0.5 size-5 shrink-0 text-warn" />
        <p className="text-sm leading-relaxed">Scanning a QR code does not mean a payment is safe. Always verify the recipient's name and amount before approving a transaction.</p>
      </div>
    </div>
  );
}
