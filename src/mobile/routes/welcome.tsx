import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Globe, Lock } from "lucide-react";
import { useState } from "react";
import { Logo } from "@/mobile/components/kit";
import { LanguageSheet } from "@/mobile/components/lang";
import { useStore } from "@/mobile/lib/store";
import { useT } from "@/mobile/lib/i18n";
import { NotificationProtectionModal } from "@/mobile/components/notification-protection-modal";

export const Route = createFileRoute("/welcome")({
  head: () => ({ meta: [{ title: "Welcome — ShieldOne" }, { name: "description", content: "Stay protected from online scams, suspicious messages and fake links." }, { property: "og:title", content: "Welcome to ShieldOne" }, { property: "og:description", content: "Your digital world, safer." }] }),
  component: Welcome,
});

function Welcome() {
  const t = useT();
  const nav = useNavigate();
  const lang = useStore((s) => s.lang);
  const onboardingState = useStore((s) => s.notificationOnboardingState);
  const [open, setOpen] = useState(false);
  const [protectionModalOpen, setProtectionModalOpen] = useState(false);
  const btn = "press flex h-14 w-full items-center justify-center rounded-full font-semibold";

  const handleGetStarted = (e: React.MouseEvent) => {
    if (onboardingState === "not_started") {
      e.preventDefault();
      setProtectionModalOpen(true);
    }
  };

  const proceedToSignup = () => {
    setProtectionModalOpen(false);
    nav({ to: "/signup" });
  };

  return (
    <div className="screen-in relative flex min-h-dvh flex-col overflow-hidden">
      <div className="absolute inset-x-0 bottom-0 h-[62%] bg-sky [transform:scaleY(-1)]" aria-hidden />
      <div className="pt-safe relative flex items-center justify-between px-5">
        <Logo size={40} />
        <button onClick={() => setOpen(true)} className="press inline-flex h-10 items-center gap-2 rounded-full bg-card px-4 text-sm font-semibold shadow-card"><Globe className="size-4" />{lang === "te" ? "తెలుగు" : "English"}</button>
      </div>
      <div className="relative flex flex-1 items-center justify-center" aria-hidden>
        <Illustration />
      </div>
      <div className="relative px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-primary-foreground">
        <h1 className="anim-fade text-[34px] font-bold leading-[1.1]">{t("Your Digital World, Safer.")}</h1>
        <p className="anim-fade mt-3 text-[15px] leading-relaxed opacity-90" style={{ ["--d" as string]: "120ms" }}>{t("Stay protected from online scams, suspicious messages, fake links, and digital threats.")}</p>
        <div className="anim-fade mt-7 space-y-3" style={{ ["--d" as string]: "240ms" }}>
          <Link to="/signup" onClick={handleGetStarted} className={`${btn} bg-card text-foreground shadow-float`}>{t("Get Started")}</Link>
          <div className="grid grid-cols-2 gap-3">
            <Link to="/login" className={`${btn} bg-primary-foreground/15 backdrop-blur`}>{t("Login")}</Link>
            <Link to="/signup" className={`${btn} bg-primary-foreground/15 backdrop-blur`}>{t("Sign Up")}</Link>
          </div>
        </div>
        <p className="mt-5 flex items-start justify-center gap-2 text-center text-xs opacity-85"><Lock className="mt-0.5 size-3.5 shrink-0" />{t("Your checks run on this phone. Nothing is shared without your permission.")}</p>
        <p className="mt-3 text-center text-xs opacity-75"><Link to="/diag" className="underline font-semibold">Open Diagnostic Tool (/diag)</Link></p>
      </div>
      <LanguageSheet open={open} onClose={() => setOpen(false)} />
      <NotificationProtectionModal
        open={protectionModalOpen}
        onClose={proceedToSignup}
        onCompleted={proceedToSignup}
      />
    </div>
  );
}

function Illustration() {
  const chip = "absolute flex items-center gap-2 rounded-2xl bg-card px-3 py-2 text-xs font-semibold shadow-card anim-fade";
  return (
    <div className="relative h-64 w-64">
      <div className="absolute inset-6 rounded-full bg-primary-soft" />
      <div className="absolute inset-16 grid place-items-center"><div className="anim-logo"><Logo size={120} /></div></div>
      <div className={`${chip} -left-2 top-6`} style={{ ["--d" as string]: "300ms" }}><span className="size-2 rounded-full bg-danger" />Fake link spotted</div>
      <div className={`${chip} -right-4 top-28`} style={{ ["--d" as string]: "450ms" }}><span className="size-2 rounded-full bg-warn" />OTP request</div>
      <div className={`${chip} bottom-2 left-6`} style={{ ["--d" as string]: "600ms" }}><span className="size-2 rounded-full bg-safe" />Official bank site</div>
    </div>
  );
}
