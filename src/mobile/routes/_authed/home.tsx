import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Bell, CheckCircle2, ChevronRight, Flag, GraduationCap, Image, Lightbulb, Link2, MessageSquareText, QrCode, RefreshCw, ScanSearch, Settings as SettingsIcon, ShieldAlert, ShieldCheck, AlertTriangle } from "lucide-react";
import { useState, useEffect, useCallback } from "react";
import { App } from "@capacitor/app";
import { Card, EmptyState, Reveal } from "@/mobile/components/kit";
import { ScanRow } from "@/mobile/components/scanlist";
import { currentUser, useStore } from "@/mobile/lib/store";
import { useT } from "@/mobile/lib/i18n";
import { cn } from "@/mobile/lib/utils";
import { NotificationProtectionModal } from "@/mobile/components/notification-protection-modal";
import {
  getProtectionStatus,
  requestListenerReconnect,
  NotificationProtection,
  type ProtectionStatus,
} from "@/mobile/lib/notification-protection";

export const Route = createFileRoute("/_authed/home")({
  head: () => ({ meta: [{ title: "Home — ShieldOne" }, { name: "description", content: "Your ShieldOne safety dashboard." }, { property: "og:title", content: "Home — ShieldOne" }, { property: "og:description", content: "Check messages, links and QR codes before you act." }] }),
  component: Home,
});

const ACTIONS = [
  { to: "/scan/message", t: "Scan Message", d: "Check suspicious messages.", i: MessageSquareText },
  { to: "/scan/link", t: "Scan Link", d: "Check links before opening.", i: Link2 },
  { to: "/scan/screenshot", t: "Screenshot Scanner", d: "Check suspicious screenshots.", i: Image },
  { to: "/scan/qr", t: "QR / Payment Safety", d: "Check QR codes and payment links.", i: QrCode },
  { to: "/learn", t: "Learn Safety", d: "Learn how to avoid online scams.", i: GraduationCap },
  { to: "/report", t: "Report a Scam", d: "Help others by reporting scams.", i: Flag },
] as const;

function Home() {
  const t = useT();
  const user = useStore((s) => currentUser(s));
  const scans = useStore((s) => s.scans);
  const unread = useStore((s) => s.notices.some((n) => !n.read));
  const onboardingState = useStore((s) => s.notificationOnboardingState);
  const [protectionModalOpen, setProtectionModalOpen] = useState(false);
  const [protectionStatus, setProtectionStatus] = useState<ProtectionStatus | null>(null);
  const [reconnecting, setReconnecting] = useState(false);

  const syncStatus = useCallback(async () => {
    try {
      const res = await getProtectionStatus();
      setProtectionStatus(res);
      return res;
    } catch {
      return null;
    }
  }, []);

  useEffect(() => {
    syncStatus();

    // Check if first-launch onboarding hasn't been shown yet
    if (onboardingState === "not_started") {
      setProtectionModalOpen(true);
    }

    // Refresh status when app regains focus or visibility
    const handleFocus = () => syncStatus();
    const handleVisibility = () => {
      if (document.visibilityState === "visible") syncStatus();
    };

    window.addEventListener("focus", handleFocus);
    document.addEventListener("visibilitychange", handleVisibility);

    const appStatePromise = App.addListener("appStateChange", ({ isActive }) => {
      if (isActive) syncStatus();
    });

    // Native event listener if available
    let statusListenerHandle: any = null;
    try {
      const handle = NotificationProtection.addListener("protectionStatusChanged", (newStatus) => {
        setProtectionStatus(newStatus);
      });
      statusListenerHandle = handle;
    } catch {}

    return () => {
      window.removeEventListener("focus", handleFocus);
      document.removeEventListener("visibilitychange", handleVisibility);
      appStatePromise.then((h) => h.remove());
      if (statusListenerHandle && typeof statusListenerHandle.then === "function") {
        statusListenerHandle.then((h: any) => h?.remove?.());
      }
    };
  }, [syncStatus, onboardingState]);

  const handleReconnect = async () => {
    setReconnecting(true);
    try {
      const updated = await requestListenerReconnect();
      setProtectionStatus(updated);
    } finally {
      setReconnecting(false);
    }
  };

  const h = new Date().getHours();
  const greet = h < 12 ? "Good Morning" : h < 17 ? "Good Afternoon" : "Good Evening";
  const first = user?.name.split(" ")[0] ?? "";

  const isProtectionActive = protectionStatus?.status === "active";
  const isProtectionDisconnected = protectionStatus?.status === "disconnected";
  const isPermissionRequired =
    protectionStatus?.status === "permission_required" ||
    protectionStatus?.status === "permission_not_granted";
  const isProtectionOff =
    protectionStatus?.status === "off" ||
    protectionStatus?.status === "disabled";

  return (
    <div>
      <header className="pt-safe sticky top-0 z-20 -mx-5 grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 bg-background/85 px-5 pb-3 backdrop-blur-md">
        <Link to="/profile" aria-label="Profile" className="press grid size-12 shrink-0 place-items-center rounded-full bg-primary text-lg font-bold text-primary-foreground">{first.charAt(0).toUpperCase()}</Link>
        <div className="min-w-0"><p className="truncate font-bold">{t(greet)}, {first}</p><p className="truncate text-sm text-muted-foreground">{t("Your digital safety starts here.")}</p></div>
        <Link to="/notifications" aria-label={unread ? "Notifications, unread" : "Notifications"} className="press relative grid size-12 shrink-0 place-items-center rounded-full glass ">
          <Bell className="size-5" />{unread && <span className="absolute right-3 top-3 size-2.5 rounded-full bg-danger ring-2 ring-card" />}
        </Link>
      </header>

      {/* Automatic Protection Live Card */}
      <Reveal className="mt-3">
        <div className={cn(
          "rounded-3xl border p-4.5 shadow-sm transition-all",
          isProtectionActive
            ? "border-safe/30 bg-card"
            : isProtectionDisconnected
            ? "border-warn/40 bg-warn-soft/50"
            : isPermissionRequired
            ? "border-amber-500/30 bg-card"
            : "border-border bg-card"
        )}>
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              {isProtectionActive ? (
                <div className="relative flex size-8 shrink-0 items-center justify-center rounded-xl bg-safe/15 text-safe">
                  <ShieldCheck className="size-5" />
                  <span className="absolute -top-0.5 -right-0.5 flex size-2.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-safe opacity-75" />
                    <span className="relative inline-flex size-2.5 rounded-full bg-safe" />
                  </span>
                </div>
              ) : isProtectionDisconnected ? (
                <div className="grid size-8 shrink-0 place-items-center rounded-xl bg-warn/15 text-warn">
                  <AlertTriangle className="size-5" />
                </div>
              ) : isPermissionRequired ? (
                <div className="grid size-8 shrink-0 place-items-center rounded-xl bg-amber-500/15 text-amber-500">
                  <ShieldAlert className="size-5" />
                </div>
              ) : (
                <div className="grid size-8 shrink-0 place-items-center rounded-xl bg-secondary text-muted-foreground">
                  <ShieldAlert className="size-5" />
                </div>
              )}
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-sm text-foreground">
                    {isProtectionActive
                      ? t("Automatic Protection is Active")
                      : isProtectionDisconnected
                      ? t("Protection Service Disconnected")
                      : isPermissionRequired
                      ? t("Permission Required")
                      : t("Automatic Protection is Off")}
                  </h3>
                  <span className={cn(
                    "rounded-full px-2 py-0.5 text-[10px] font-bold uppercase",
                    isProtectionActive ? "bg-safe/15 text-safe" :
                    isProtectionDisconnected ? "bg-warn/15 text-warn" :
                    isPermissionRequired ? "bg-amber-500/15 text-amber-600" :
                    "bg-secondary text-muted-foreground"
                  )}>
                    {isProtectionActive ? "Active" :
                     isProtectionDisconnected ? "Disconnected" :
                     isPermissionRequired ? "Setup Needed" : "Off"}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {isProtectionActive
                    ? t("Monitoring supported notifications locally in real time.")
                    : isProtectionDisconnected
                    ? t("Permission is granted, but Android's battery manager stopped the service.")
                    : isPermissionRequired
                    ? t("Notification access is not enabled. Manual scanning is fully active.")
                    : t("Automatic notification scanning has been turned off in settings.")}
                </p>
              </div>
            </div>
            <Link to="/settings" aria-label="Protection Settings" className="press p-1 text-muted-foreground hover:text-foreground">
              <SettingsIcon className="size-4" />
            </Link>
          </div>

          {isProtectionActive ? (
            <div className="mt-3 flex items-center justify-between rounded-xl bg-secondary/50 px-3 py-2 text-xs">
              <span className="text-muted-foreground">Analysed: <strong>{protectionStatus?.analyzedCount ?? 0}</strong></span>
              <span className="text-muted-foreground">Threats Caught: <strong className="text-danger">{protectionStatus?.threatsCount ?? 0}</strong></span>
              <span className="font-semibold text-safe flex items-center gap-1">
                <CheckCircle2 className="size-3.5" /> Protected
              </span>
            </div>
          ) : isProtectionDisconnected ? (
            <div className="mt-3 flex items-center gap-2">
              <button
                onClick={handleReconnect}
                disabled={reconnecting}
                className="press inline-flex h-9 items-center gap-1.5 rounded-full bg-warn px-4 text-xs font-bold text-warn-foreground shadow-sm"
              >
                <RefreshCw className={cn("size-3.5", reconnecting && "animate-spin")} />
                {t("Reconnect Service")}
              </button>
            </div>
          ) : isPermissionRequired ? (
            <div className="mt-3 flex items-center gap-2">
              <button
                onClick={() => setProtectionModalOpen(true)}
                className="press inline-flex h-9 items-center gap-1.5 rounded-full bg-primary px-4 text-xs font-bold text-primary-foreground shadow-sm"
              >
                <ShieldCheck className="size-3.5" />
                {t("Enable Protection")}
              </button>
            </div>
          ) : (
            <div className="mt-3 flex items-center gap-2">
              <button
                onClick={() => setProtectionModalOpen(true)}
                className="press inline-flex h-9 items-center gap-1.5 rounded-full bg-secondary px-4 text-xs font-bold text-foreground shadow-sm"
              >
                {t("Turn On")}
              </button>
            </div>
          )}
        </div>
      </Reveal>

      <Reveal className="mt-4">
        <div className="relative overflow-hidden rounded-[28px] bg-primary p-6 text-primary-foreground shadow-float">
          <div className="absolute -right-10 -top-10 size-44 rounded-full bg-primary-foreground/10" aria-hidden />
          <div className="absolute -bottom-16 right-10 size-36 rounded-full bg-primary-foreground/10" aria-hidden />
          <div className="relative">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-primary-foreground/15 px-3 py-1 text-xs font-semibold"><ShieldCheck className="size-3.5" />{scans.length} check{scans.length === 1 ? "" : "s"} done</div>
            <h2 className="text-2xl font-bold">{t("Your Digital Safety")}</h2>
            <p className="mt-2 max-w-[17rem] text-sm leading-relaxed opacity-90">{t("Stay alert. Check suspicious messages and links before interacting with them.")}</p>
            <Link to="/scan" className="press mt-5 inline-flex h-11 items-center gap-2 rounded-full bg-card px-5 text-sm font-semibold text-foreground"><ScanSearch className="size-4" />Check something now</Link>
          </div>
        </div>
      </Reveal>

      <div className="mt-6 grid grid-cols-2 gap-3">
        {ACTIONS.map((a, i) => (
          <Reveal key={a.to} delay={(i % 2) * 60 + Math.floor(i / 2) * 40}>
            <Link to={a.to} className="press flex h-full flex-col rounded-3xl glass p-4  hover:shadow-float">
              <div className="grid size-11 place-items-center rounded-2xl bg-primary-soft text-primary"><a.i className="size-5" /></div>
              <p className="mt-4 font-bold leading-tight">{t(a.t)}</p>
              <p className="mt-1 text-[13px] leading-snug text-muted-foreground">{a.d}</p>
            </Link>
          </Reveal>
        ))}
      </div>

      <Reveal className="mt-8">
        <div className="mb-3 flex items-center justify-between"><h2 className="text-xl font-bold">{t("Recent Activity")}</h2>{scans.length > 0 && <Link to="/history" className="text-sm font-semibold text-primary">{t("View All")}</Link>}</div>
        {scans.length ? <Card className="p-2">{scans.slice(0, 3).map((s) => <ScanRow key={s.id} s={s} />)}</Card>
          : <EmptyState icon={<ScanSearch className="size-7" />} title={t("No scans yet")} body="Check your first message or link to get started." action={<Link to="/scan" className="press inline-flex h-11 items-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground">{t("Start Scanning")}</Link>} />}
      </Reveal>

      <Reveal className="mt-8">
        <div className="rounded-3xl bg-warn-soft p-5">
          <p className="flex items-center gap-2 text-sm font-bold text-warn"><Lightbulb className="size-4" />{t("Daily safety tip")}</p>
          <p className="mt-2 font-semibold leading-relaxed">{t("Never share your OTP with anyone, even if they claim to be from your bank.")}</p>
          <Link to="/learn/$id" params={{ id: "otp" }} className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-primary">{t("Learn More")}<ArrowRight className="size-4" /></Link>
        </div>
      </Reveal>

      <NotificationProtectionModal
        open={protectionModalOpen}
        onClose={() => {
          setProtectionModalOpen(false);
          syncStatus();
        }}
        onCompleted={() => {
          setProtectionModalOpen(false);
          syncStatus();
        }}
      />
    </div>
  );
}
