import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { Logo } from "@/mobile/components/kit";
import { getState } from "@/mobile/lib/store";
import { useT } from "@/mobile/lib/i18n";
import { getPendingCamera } from "@/lib/platform/camera-recovery";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: "ShieldOne — Digital Threat Protection" }, { name: "description", content: "ShieldOne helps you check suspicious messages, links and QR codes before you act." }, { property: "og:title", content: "ShieldOne" }, { property: "og:description", content: "Digital Threat Protection for everyday people." }] }),
  component: Splash,
});

function Splash() {
  const nav = useNavigate();
  const t = useT();
  useEffect(() => {
    const pendingCamera = getPendingCamera();
    if (pendingCamera?.route) {
      nav({ to: pendingCamera.route as any, replace: true });
      return;
    }
    const id = setTimeout(() => nav({ to: getState().session ? "/home" : "/welcome", replace: true }), 1800);
    return () => clearTimeout(id);
  }, [nav]);
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center px-6">
      <div className="anim-logo"><Logo size={96} /></div>
      <h1 className="anim-fade mt-6 text-3xl font-bold" style={{ ["--d" as string]: "300ms" }}>ShieldOne</h1>
      <p className="anim-fade mt-1 text-muted-foreground" style={{ ["--d" as string]: "550ms" }}>{t("Digital Threat Protection")}</p>
      <div className="anim-fade mt-12 h-1 w-24 overflow-hidden rounded-full bg-primary-soft" style={{ ["--d" as string]: "750ms" }} role="progressbar" aria-label="Loading">
        <div className="h-full w-1/3 animate-[scan-sweep_1s_ease-in-out_infinite_alternate] rounded-full bg-primary" style={{ animationName: "slide" }} />
      </div>
      <style>{`@keyframes slide{from{transform:translateX(-100%)}to{transform:translateX(300%)}} [role=progressbar]>div{animation:slide 1s ease-in-out infinite alternate}`}</style>
    </div>
  );
}
