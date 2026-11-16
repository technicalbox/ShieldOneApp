import { createFileRoute } from "@tanstack/react-router";
import { CheckCircle2, ChevronRight, Cloud, ExternalLink, FileText, Globe, Info, LifeBuoy, Lock, RefreshCw, ShieldAlert, ShieldCheck, Smartphone, Type, Volume2 } from "lucide-react";
import { useState, useEffect, useCallback, type ReactNode } from "react";
import { Card, PageHead, Reveal, Sheet, TopBar } from "@/mobile/components/kit";
import { LanguageSheet } from "@/mobile/components/lang";
import { Switch } from "@/mobile/components/ui/switch";
import { setState, useStore } from "@/mobile/lib/store";
import { cn } from "@/mobile/lib/utils";
import {
  getProtectionStatus,
  openNotificationAccessSettings,
  openAppDetailsSettings,
  openBatteryOptimizationSettings,
  requestListenerReconnect,
  setProtectionEnabled,
  type ProtectionStatus,
} from "@/mobile/lib/notification-protection";
import { NotificationProtectionModal } from "@/mobile/components/notification-protection-modal";

export const Route = createFileRoute("/_authed/settings")({
  head: () => ({ meta: [{ title: "Settings — ShieldOne" }, { name: "description", content: "Language, text size, privacy and app information." }, { property: "og:title", content: "Settings" }, { property: "og:description", content: "ShieldOne settings." }] }),
  component: Settings,
});

function Row({ icon, title, desc, right, onClick }: { icon: ReactNode; title: string; desc: string; right?: ReactNode; onClick?: () => void }) {
  const C = onClick ? "button" : "div";
  return (
    <C onClick={onClick} className={cn("flex w-full items-center gap-4 rounded-2xl p-3 text-left", onClick && "press hover:bg-secondary")}>
      <div className="grid size-11 shrink-0 place-items-center rounded-2xl bg-primary-soft text-primary">{icon}</div>
      <div className="min-w-0 flex-1"><p className="font-semibold">{title}</p><p className="text-sm text-muted-foreground">{desc}</p></div>
      {right ?? (onClick && <ChevronRight className="size-4 text-muted-foreground" />)}
    </C>
  );
}
const INFO: Record<string, { t: string; b: string }> = {
  privacy: { t: "Privacy information", b: "Your account, scans, reports and lesson progress are stored only on this phone. ShieldOne does not upload what you check." },
  cloud: { t: "Cloud analysis", b: "Cloud analysis is not available. All checks run on your phone using known scam patterns, so nothing needs your consent to be shared." },
  security: { t: "Account security", b: "Your password is stored as a secure fingerprint (hash), never as plain text. Logging out keeps your history on this phone. Change your details from Edit Profile." },
  perms: { t: "Permission information", b: "Camera: only when you choose Scan with Camera for QR codes. Photos: only images you pick. Notification Access: inspects previews of supported messaging apps on-device. Clipboard: only when you tap Paste." },
  help: { t: "Help & Support", b: "If you've lost money to a scam, call the National Cyber Crime Helpline 1930 or report at cybercrime.gov.in. Contact your bank immediately." },
  about: { t: "About ShieldOne", b: "ShieldOne — Digital Threat Protection. Version 1.0. Helps you spot scam messages, links and QR codes. No check can guarantee safety — always verify through official channels." },
  terms: { t: "Terms and Privacy Policy", b: "ShieldOne gives guidance, not guarantees. Results are based on common scam patterns and may miss new scams. Your data stays on your device." },
};

function Settings() {
  const lang = useStore((s) => s.lang);
  const scale = useStore((s) => s.textScale);
  const voice = useStore((s) => s.voice);
  const [langOpen, setLangOpen] = useState(false);
  const [info, setInfo] = useState<string | null>(null);
  const [protectionOpen, setProtectionOpen] = useState(false);
  const [protectionModalOpen, setProtectionModalOpen] = useState(false);
  const [protectionStatus, setProtectionStatus] = useState<ProtectionStatus | null>(null);
  const [isReconnecting, setIsReconnecting] = useState(false);

  const canSpeak = typeof window !== "undefined" && "speechSynthesis" in window;
  const sizes = [[0.94, "Small"], [1, "Default"], [1.12, "Large"], [1.25, "Extra large"]] as const;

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
  }, [syncStatus]);

  const handleToggleProtection = async (checked: boolean) => {
    if (checked && !protectionStatus?.permissionGranted) {
      setProtectionModalOpen(true);
      return;
    }
    const updated = await setProtectionEnabled(checked);
    setProtectionStatus(updated);
  };

  const handleReconnect = async () => {
    setIsReconnecting(true);
    try {
      const updated = await requestListenerReconnect();
      setProtectionStatus(updated);
    } finally {
      setIsReconnecting(false);
    }
  };

  const statusState = protectionStatus?.status;
  const isProtectionActive = statusState === "active";
  const isDisconnected = statusState === "disconnected";
  const isPermissionRequired =
    statusState === "permission_required" ||
    statusState === "permission_not_granted";
  const isProtectionOff =
    statusState === "off" ||
    statusState === "disabled";

  return (
    <div>
      <TopBar title="" />
      <PageHead title="Settings" />

      {/* Automatic Protection Section */}
      <Reveal><p className="mb-2 px-1 text-sm font-bold text-muted-foreground">Automatic Protection</p><Card className="p-2">
        <Row
          icon={
            isProtectionActive ? (
              <ShieldCheck className="size-5 text-safe" />
            ) : isDisconnected ? (
              <ShieldAlert className="size-5 text-warn" />
            ) : isPermissionRequired ? (
              <ShieldAlert className="size-5 text-amber-500" />
            ) : (
              <ShieldAlert className="size-5" />
            )
          }
          title="Automatic Notification Protection"
          desc={
            isProtectionActive
              ? "Active • Monitoring messages"
              : isDisconnected
              ? "Service Disconnected • Tap to reconnect"
              : isPermissionRequired
              ? "Permission Required • Tap to setup"
              : "Off • Tap to enable"
          }
          right={
            <Switch
              checked={isProtectionActive}
              onCheckedChange={handleToggleProtection}
              aria-label="Automatic Notification Protection"
            />
          }
          onClick={() => setProtectionOpen(true)}
        />
      </Card></Reveal>

      <Reveal className="mt-6"><p className="mb-2 px-1 text-sm font-bold text-muted-foreground">Preferences</p><Card className="p-2">
        <Row icon={<Globe className="size-5" />} title="Language" desc={lang === "te" ? "తెలుగు" : "English"} onClick={() => setLangOpen(true)} />
        <div className="p-3"><div className="flex items-center gap-4"><div className="grid size-11 shrink-0 place-items-center rounded-2xl bg-primary-soft text-primary"><Type className="size-5" /></div><div><p className="font-semibold">Text size</p><p className="text-sm text-muted-foreground">Make words easier to read</p></div></div>
          <div className="mt-3 grid grid-cols-4 gap-1.5 rounded-2xl bg-secondary p-1">{sizes.map(([v, l]) => <button key={v} onClick={() => setState(() => ({ textScale: v }))} aria-pressed={scale === v} className={cn("press h-10 rounded-xl text-xs font-semibold", scale === v && "glass ")}>{l}</button>)}</div></div>
        {canSpeak && <Row icon={<Volume2 className="size-5" />} title="Voice assistance" desc="Adds a Read aloud button to scan results" right={<Switch checked={voice} onCheckedChange={(v) => setState(() => ({ voice: v }))} aria-label="Voice assistance" />} />}
      </Card></Reveal>
      <Reveal className="mt-6"><p className="mb-2 px-1 text-sm font-bold text-muted-foreground">Privacy & Security</p><Card className="p-2">
        <Row icon={<Lock className="size-5" />} title="Privacy information" desc="What ShieldOne keeps and where" onClick={() => setInfo("privacy")} />
        <Row icon={<Cloud className="size-5" />} title="Cloud analysis" desc="Off — checks run on this phone" onClick={() => setInfo("cloud")} />
        <Row icon={<Lock className="size-5" />} title="Account security" desc="How your password is protected" onClick={() => setInfo("security")} />
        <Row icon={<Smartphone className="size-5" />} title="Permission information" desc="Camera, photos and notification access" onClick={() => setInfo("perms")} />
      </Card></Reveal>
      <Reveal className="mt-6"><p className="mb-2 px-1 text-sm font-bold text-muted-foreground">Application</p><Card className="p-2">
        <Row icon={<LifeBuoy className="size-5" />} title="Help & Support" desc="Helpline and what to do" onClick={() => setInfo("help")} />
        <Row icon={<Info className="size-5" />} title="About ShieldOne" desc="Version 1.0" onClick={() => setInfo("about")} />
        <Row icon={<FileText className="size-5" />} title="Terms and Privacy Policy" desc="The basics, in plain words" onClick={() => setInfo("terms")} />
      </Card></Reveal>
      <LanguageSheet open={langOpen} onClose={() => setLangOpen(false)} />
      <Sheet open={!!info} onClose={() => setInfo(null)} title={info ? INFO[info].t : ""}><p className="text-[15px] leading-relaxed text-muted-foreground">{info && INFO[info].b}</p></Sheet>

      {/* Detailed Protection Sheet */}
      <Sheet open={protectionOpen} onClose={() => setProtectionOpen(false)} title="Automatic Message Protection">
        <div className="space-y-4">
          <div className="rounded-2xl border border-border p-4 bg-card space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold">Service Status</span>
              <span className={cn(
                "text-xs font-bold px-2.5 py-1 rounded-full flex items-center gap-1",
                isProtectionActive ? "bg-safe/15 text-safe" :
                isDisconnected ? "bg-warn/15 text-warn" :
                isPermissionRequired ? "bg-amber-500/15 text-amber-600" :
                "bg-secondary text-muted-foreground"
              )}>
                {isProtectionActive ? <CheckCircle2 className="size-3.5" /> : null}
                {isProtectionActive ? "Active" :
                 isDisconnected ? "Service Disconnected" :
                 isPermissionRequired ? "Permission Required" : "Off"}
              </span>
            </div>

            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Android Notification Access</span>
              <span className="font-semibold text-foreground">
                {protectionStatus?.permissionGranted ? "Granted" : "Not Granted"}
              </span>
            </div>

            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Background Listener</span>
              <span className="font-semibold text-foreground">
                {protectionStatus?.serviceConnected ? "Connected" : "Not Connected"}
              </span>
            </div>

            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Notifications Analysed</span>
              <span className="font-semibold text-foreground">{protectionStatus?.analyzedCount ?? 0}</span>
            </div>

            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Threats Detected</span>
              <span className="font-semibold text-danger">{protectionStatus?.threatsCount ?? 0}</span>
            </div>
          </div>

          <div className="space-y-2">
            {isPermissionRequired ? (
              <button
                onClick={() => {
                  setProtectionOpen(false);
                  setProtectionModalOpen(true);
                }}
                className="press flex h-12 w-full items-center justify-center gap-2 rounded-full bg-primary font-semibold text-primary-foreground shadow-sm text-sm"
              >
                Enable Automatic Protection
              </button>
            ) : isDisconnected ? (
              <button
                onClick={handleReconnect}
                disabled={isReconnecting}
                className="press flex h-12 w-full items-center justify-center gap-2 rounded-full bg-warn font-semibold text-warn-foreground shadow-sm text-sm"
              >
                <RefreshCw className={cn("size-4", isReconnecting && "animate-spin")} />
                Reconnect Background Service
              </button>
            ) : null}

            <button
              onClick={() => openNotificationAccessSettings()}
              className="press flex h-11 w-full items-center justify-center gap-2 rounded-full border border-border bg-card font-semibold text-foreground text-sm"
            >
              <ExternalLink className="size-4" />
              Open Notification Access Settings
            </button>

            <button
              onClick={() => openBatteryOptimizationSettings()}
              className="press flex h-11 w-full items-center justify-center gap-2 rounded-full border border-border bg-card font-semibold text-foreground text-sm"
            >
              <Smartphone className="size-4" />
              Battery Optimization (Keep Alive)
            </button>

            <button
              onClick={() => openAppDetailsSettings()}
              className="press flex h-11 w-full items-center justify-center gap-2 rounded-full border border-border bg-card font-semibold text-foreground text-sm"
            >
              <Info className="size-4" />
              Open ShieldOne App Info
            </button>
          </div>

          <div className="rounded-2xl bg-secondary/50 p-4 text-xs space-y-2">
            <p className="font-semibold text-foreground">Supported Applications</p>
            <p className="text-muted-foreground leading-relaxed">
              WhatsApp, Telegram, Google Messages, Samsung Messages, SMS apps, Gmail, Signal, and PhonePe/Paytm payment alerts.
            </p>
          </div>

          <div className="rounded-2xl bg-secondary/30 p-4 text-xs text-muted-foreground leading-relaxed flex items-start gap-2">
            <Lock className="size-4 shrink-0 text-primary mt-0.5" />
            <span>
              All notification evaluation happens strictly on your device using local pattern rules. Notification text is never uploaded to the cloud or external services.
            </span>
          </div>
        </div>
      </Sheet>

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
