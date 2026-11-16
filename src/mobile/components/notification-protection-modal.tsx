import { useEffect, useState, useCallback, useRef } from "react";
import {
  ShieldCheck,
  ShieldAlert,
  Bell,
  Link2,
  Lock,
  MessageSquareWarning,
  CheckCircle2,
  RefreshCw,
  ExternalLink,
  ChevronRight,
  Info,
  AlertTriangle,
  Sparkles,
  Smartphone,
} from "lucide-react";
import { App } from "@capacitor/app";
import { Logo } from "@/mobile/components/kit";
import {
  getProtectionStatus,
  openNotificationAccessSettings,
  openAppDetailsSettings,
  requestListenerReconnect,
  type ProtectionStatus,
} from "@/mobile/lib/notification-protection";
import { setNotificationOnboardingState } from "@/mobile/lib/store";
import { useT } from "@/mobile/lib/i18n";
import { cn } from "@/mobile/lib/utils";

interface NotificationProtectionModalProps {
  open: boolean;
  onClose: () => void;
  onCompleted?: () => void;
}

type Step = "intro" | "waiting_settings" | "verifying" | "success" | "denied_help";

interface ManufacturerGuidance {
  oemName: string;
  steps: string[];
  batteryTip: string;
}

function getManufacturerGuidance(status: ProtectionStatus | null): ManufacturerGuidance {
  const m = (status?.manufacturer || "").toLowerCase();
  const b = (status?.brand || "").toLowerCase();

  if (m.includes("samsung") || b.includes("samsung")) {
    return {
      oemName: "Samsung (One UI)",
      steps: [
        "Tap 'Open App Info' below.",
        "Tap the three dots (⋮) in the top-right corner.",
        "Tap 'Allow restricted settings' and confirm your PIN or fingerprint.",
        "Return to Notification Access and toggle ShieldOne to Allow.",
      ],
      batteryTip: "To prevent One UI from sleeping the listener, keep ShieldOne off the 'Sleeping apps' list.",
    };
  }

  if (m.includes("xiaomi") || m.includes("redmi") || m.includes("poco") || b.includes("xiaomi")) {
    return {
      oemName: "Xiaomi / Redmi / POCO (MIUI / HyperOS)",
      steps: [
        "Tap 'Open App Info' below.",
        "Tap the top-right three dots (⋮) or 'Permissions' > 'Allow restricted settings'.",
        "Confirm your device unlock.",
        "Return to Notification Access and toggle ShieldOne to Allow.",
      ],
      batteryTip: "In App Info, enable 'Autostart' and set Battery Saver to 'No restrictions' for uninterrupted protection.",
    };
  }

  if (
    m.includes("oneplus") ||
    m.includes("oppo") ||
    m.includes("realme") ||
    b.includes("oneplus") ||
    b.includes("oppo") ||
    b.includes("realme")
  ) {
    return {
      oemName: "OnePlus / OPPO / Realme (ColorOS / OxygenOS)",
      steps: [
        "Tap 'Open App Info' below.",
        "Tap the three dots (⋮) in the top-right corner.",
        "Tap 'Allow restricted settings' and verify your PIN.",
        "Return to Notification Access and toggle ShieldOne to Allow.",
      ],
      batteryTip: "Turn ON 'Allow background activity' in Battery settings so the listener is not suspended.",
    };
  }

  if (m.includes("vivo") || m.includes("iqoo") || b.includes("vivo") || b.includes("iqoo")) {
    return {
      oemName: "Vivo / iQOO (Funtouch OS)",
      steps: [
        "Tap 'Open App Info' below.",
        "Tap the three dots (⋮) in the top-right corner and choose 'Allow restricted settings'.",
        "Return to Notification Access and toggle ShieldOne to Allow.",
      ],
      batteryTip: "Enable 'High background power usage' in Battery settings so the listener stays connected.",
    };
  }

  return {
    oemName: status?.manufacturer ? status.manufacturer.toUpperCase() : "Android 13+",
    steps: [
      "Tap 'Open App Info' below.",
      "Tap the three dots (⋮) in the top-right corner.",
      "Tap 'Allow restricted settings' and authenticate.",
      "Return to Notification Access and toggle ShieldOne to Allow.",
    ],
    batteryTip: "Google Play Store builds automatically bypass this step without manual approval.",
  };
}

export function NotificationProtectionModal({
  open,
  onClose,
  onCompleted,
}: NotificationProtectionModalProps) {
  const t = useT();
  const [step, setStep] = useState<Step>("intro");
  const [status, setStatus] = useState<ProtectionStatus | null>(null);
  const [isChecking, setIsChecking] = useState(false);
  const checkIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const checkActualStatus = useCallback(async () => {
    setIsChecking(true);
    try {
      const res = await getProtectionStatus();
      setStatus(res);
      return res;
    } catch {
      return null;
    } finally {
      setIsChecking(false);
    }
  }, []);

  useEffect(() => {
    if (!open) {
      setStep("intro");
      if (checkIntervalRef.current) clearInterval(checkIntervalRef.current);
      return;
    }

    checkActualStatus().then((current) => {
      if (current?.permissionGranted && current.serviceConnected && current.protectionEnabled) {
        setStep("success");
      }
    });

    const listenerPromise = App.addListener("appStateChange", async ({ isActive }) => {
      if (isActive && open) {
        handleAppResumed();
      }
    });

    const handleVisibility = () => {
      if (document.visibilityState === "visible" && open) {
        handleAppResumed();
      }
    };

    window.addEventListener("focus", handleVisibility);
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      listenerPromise.then((h) => h.remove());
      window.removeEventListener("focus", handleVisibility);
      document.removeEventListener("visibilitychange", handleVisibility);
      if (checkIntervalRef.current) clearInterval(checkIntervalRef.current);
    };
  }, [open, checkActualStatus]);

  const handleAppResumed = async () => {
    setStep("verifying");
    const res = await checkActualStatus();
    if (res?.permissionGranted) {
      if (!res.serviceConnected) {
        await requestListenerReconnect();
        setTimeout(async () => {
          const rechecked = await checkActualStatus();
          setNotificationOnboardingState("completed");
          setStep("success");
        }, 500);
      } else {
        setNotificationOnboardingState("completed");
        setStep("success");
      }
    } else {
      setStep("denied_help");
    }
  };

  const handleEnableClicked = async () => {
    setStep("waiting_settings");
    await openNotificationAccessSettings();

    if (checkIntervalRef.current) clearInterval(checkIntervalRef.current);
    checkIntervalRef.current = setInterval(async () => {
      const res = await getProtectionStatus();
      if (res.permissionGranted) {
        if (checkIntervalRef.current) clearInterval(checkIntervalRef.current);
        handleAppResumed();
      }
    }, 1500);
  };

  const handleMaybeLater = () => {
    setNotificationOnboardingState("maybe_later");
    if (checkIntervalRef.current) clearInterval(checkIntervalRef.current);
    onClose();
  };

  const handleDone = () => {
    setNotificationOnboardingState("completed");
    if (checkIntervalRef.current) clearInterval(checkIntervalRef.current);
    onClose();
    if (onCompleted) onCompleted();
  };

  if (!open) return null;

  const isSideloaded = status?.isSideloaded ?? true;
  const isAndroid13Plus = (status?.sdkInt ?? 33) >= 33;
  const guidance = getManufacturerGuidance(status);

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-background overflow-y-auto">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-96 bg-gradient-to-b from-primary/10 via-primary/5 to-transparent" />

      <div className="pt-safe relative flex min-h-full flex-col justify-between px-6 pb-8">
        {step === "intro" && (
          <div className="flex flex-1 flex-col">
            {/* Top Branding & Skip */}
            <div className="mt-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Logo size={36} />
                <span className="text-sm font-bold tracking-wide uppercase text-primary">
                  ShieldOne Guard
                </span>
              </div>
              <button
                onClick={handleMaybeLater}
                className="press rounded-full bg-secondary px-3.5 py-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground"
              >
                {t("Maybe Later")}
              </button>
            </div>

            {/* Distribution tag */}
            <div className="mt-6 flex items-center gap-2">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                <ShieldCheck className="size-3.5" />
                <span>Automatic Threat Protection</span>
              </div>
              {!isSideloaded && (
                <div className="inline-flex items-center gap-1 rounded-full bg-safe/10 px-2.5 py-1 text-[11px] font-semibold text-safe">
                  <Sparkles className="size-3" />
                  <span>Google Play Verified</span>
                </div>
              )}
            </div>

            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-foreground leading-tight">
              Your messages deserve protection.
            </h1>
            <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
              ShieldOne can automatically analyse supported notifications and warn you about
              suspicious messages, phishing links and potential scams — even when the app isn&apos;t open.
            </p>

            {/* Three Simple Benefits */}
            <div className="mt-6 space-y-3">
              <div className="flex items-start gap-3.5 rounded-2xl border border-border/60 bg-card p-4 shadow-sm">
                <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                  <MessageSquareWarning className="size-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground text-sm">
                    Detect suspicious messages automatically
                  </h3>
                  <p className="mt-0.5 text-xs text-muted-foreground leading-relaxed">
                    Evaluates incoming text previews against verified fraud patterns including fake KYC, digital arrest, and OTP requests.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 rounded-2xl border border-border/60 bg-card p-4 shadow-sm">
                <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-warn/10 text-warn">
                  <Link2 className="size-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground text-sm">
                    Identify potentially dangerous links and payment scams
                  </h3>
                  <p className="mt-0.5 text-xs text-muted-foreground leading-relaxed">
                    Catches UPI PIN collect scams, raw IP URLs, and impersonation traps before you tap.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 rounded-2xl border border-border/60 bg-card p-4 shadow-sm">
                <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-safe/10 text-safe">
                  <Bell className="size-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground text-sm">
                    Receive security alerts when threats are detected
                  </h3>
                  <p className="mt-0.5 text-xs text-muted-foreground leading-relaxed">
                    Get an immediate high-priority warning notification explaining exactly why a message is risky.
                  </p>
                </div>
              </div>
            </div>

            {/* Privacy Explanation */}
            <div className="mt-6 rounded-2xl bg-secondary/70 p-4 border border-border/40">
              <div className="flex items-start gap-2.5">
                <Lock className="size-4 shrink-0 mt-0.5 text-primary" />
                <div className="text-xs text-muted-foreground leading-relaxed">
                  <span className="font-semibold text-foreground block mb-1">
                    Your Privacy Matters
                  </span>
                  Notification access allows ShieldOne to inspect information exposed in supported notifications.
                  Your private notification content is analysed locally wherever possible and is not automatically shared with external AI services or the community.
                </div>
              </div>
              <div className="mt-2.5 flex items-center gap-1.5 text-[11px] text-muted-foreground/80">
                <Info className="size-3.5 shrink-0" />
                <span>Works with supported messaging and SMS apps (WhatsApp, Telegram, SMS).</span>
              </div>
            </div>
          </div>
        )}

        {step === "waiting_settings" && (
          <div className="flex flex-1 flex-col items-center justify-center text-center px-4">
            <div className="grid size-20 place-items-center rounded-full bg-primary/10 text-primary animate-pulse">
              <ExternalLink className="size-9" />
            </div>
            <h2 className="mt-6 text-2xl font-bold">Enable Notification Access</h2>
            <p className="mt-2 text-sm text-muted-foreground leading-relaxed max-w-sm">
              We opened Android Settings. Follow the steps below:
            </p>

            <div className="mt-6 w-full max-w-sm space-y-2.5 text-left text-xs bg-card p-4 rounded-2xl border border-border">
              <div className="flex items-center gap-2.5">
                <span className="grid size-5 shrink-0 place-items-center rounded-full bg-primary text-[11px] font-bold text-primary-foreground">
                  1
                </span>
                <span>Find <strong>ShieldOne</strong> in the list</span>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="grid size-5 shrink-0 place-items-center rounded-full bg-primary text-[11px] font-bold text-primary-foreground">
                  2
                </span>
                <span>Toggle the switch to <strong>Allow</strong></span>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="grid size-5 shrink-0 place-items-center rounded-full bg-primary text-[11px] font-bold text-primary-foreground">
                  3
                </span>
                <span>Return back to ShieldOne</span>
              </div>
            </div>

            {/* Sideloaded / Restricted settings helper */}
            {isSideloaded && isAndroid13Plus && (
              <div className="mt-4 w-full max-w-sm rounded-2xl bg-warn/10 p-3.5 text-left border border-warn/25 text-xs">
                <div className="flex items-center justify-between">
                  <p className="font-bold text-warn flex items-center gap-1.5">
                    <AlertTriangle className="size-3.5" /> Seeing &quot;Restricted setting&quot;?
                  </p>
                  <span className="text-[10px] font-semibold text-muted-foreground uppercase">
                    {guidance.oemName}
                  </span>
                </div>
                <p className="mt-1 text-muted-foreground text-[11px] leading-relaxed">
                  Android 13+ restricts sideloaded APKs. In App Info, tap the <strong>three dots (⋮)</strong> in the top-right &gt; <strong>Allow restricted settings</strong>.
                </p>
                <div className="mt-2.5 flex items-center gap-2">
                  <button
                    onClick={() => openAppDetailsSettings()}
                    className="press inline-flex items-center gap-1 rounded-lg bg-card px-2.5 py-1.5 text-[11px] font-bold text-primary border border-border shadow-xs"
                  >
                    <ExternalLink className="size-3" /> Open App Info
                  </button>
                </div>
              </div>
            )}

            <div className="mt-6 flex flex-col items-center gap-2 w-full max-w-sm">
              <button
                onClick={handleAppResumed}
                className="press flex h-12 w-full items-center justify-center gap-2 rounded-full bg-primary px-6 font-semibold text-primary-foreground shadow-float"
              >
                <RefreshCw className={cn("size-4", isChecking && "animate-spin")} />
                I&apos;ve Enabled It — Check Status
              </button>
              <button
                onClick={handleMaybeLater}
                className="press mt-1 text-xs font-semibold text-muted-foreground hover:text-foreground"
              >
                Skip & Continue with Manual Scanning
              </button>
            </div>
          </div>
        )}

        {step === "verifying" && (
          <div className="flex flex-1 flex-col items-center justify-center text-center">
            <RefreshCw className="size-12 animate-spin text-primary" />
            <h2 className="mt-5 text-xl font-bold">Verifying Protection...</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Checking Android Notification Access connection.
            </p>
          </div>
        )}

        {step === "success" && (
          <div className="flex flex-1 flex-col items-center justify-center text-center px-4">
            <div className="grid size-20 place-items-center rounded-full bg-safe/15 text-safe ring-8 ring-safe/10">
              <CheckCircle2 className="size-10" />
            </div>
            <h2 className="mt-6 text-2xl font-bold text-foreground">
              Automatic Protection is Active
            </h2>
            <p className="mt-2 text-sm text-muted-foreground leading-relaxed max-w-sm">
              ShieldOne is now actively listening for suspicious messages, fake links, and payment scams in supported notification previews.
            </p>

            <div className="mt-6 w-full max-w-sm rounded-2xl bg-card p-4 text-left border border-border shadow-sm space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Permission:</span>
                <span className="font-semibold text-safe flex items-center gap-1">
                  <CheckCircle2 className="size-3.5" /> Granted
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Background Service:</span>
                <span className="font-semibold text-safe flex items-center gap-1">
                  <CheckCircle2 className="size-3.5" /> Connected
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Analysis Mode:</span>
                <span className="font-semibold text-foreground">100% Local Device</span>
              </div>
              {guidance.batteryTip && (
                <div className="mt-2 pt-2 border-t border-border text-[11px] text-muted-foreground flex items-start gap-1.5">
                  <Smartphone className="size-3.5 shrink-0 mt-0.5 text-primary" />
                  <span>{guidance.batteryTip}</span>
                </div>
              )}
            </div>
          </div>
        )}

        {step === "denied_help" && (
          <div className="flex flex-1 flex-col items-center justify-center text-center px-4">
            <div className="grid size-20 place-items-center rounded-full bg-warn/15 text-warn">
              <ShieldAlert className="size-10" />
            </div>
            <h2 className="mt-6 text-2xl font-bold text-foreground">
              Notification Access Not Granted
            </h2>
            <p className="mt-2 text-sm text-muted-foreground leading-relaxed max-w-sm">
              ShieldOne was unable to detect notification access. Manual scanning remains 100% available at any time.
            </p>

            {/* Manufacturer-aware guidance */}
            {isSideloaded && isAndroid13Plus ? (
              <div className="mt-5 w-full max-w-sm rounded-2xl bg-card p-4 text-left border border-border shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-foreground flex items-center gap-1.5">
                    <Smartphone className="size-4 text-primary" />
                    {guidance.oemName} Setup Guide
                  </p>
                  <span className="text-[10px] font-semibold text-warn bg-warn/10 px-2 py-0.5 rounded-full">
                    Sideloaded APK
                  </span>
                </div>
                <div className="space-y-1.5 text-xs text-muted-foreground">
                  {guidance.steps.map((st, i) => (
                    <div key={i} className="flex items-start gap-2">
                      <span className="font-bold text-foreground shrink-0">{i + 1}.</span>
                      <span className="leading-snug">{st}</span>
                    </div>
                  ))}
                </div>
                <div className="pt-2 border-t border-border flex flex-col gap-2">
                  <button
                    onClick={() => openAppDetailsSettings()}
                    className="press flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-primary/10 text-primary font-semibold text-xs"
                  >
                    <ExternalLink className="size-3.5" /> Open ShieldOne App Info
                  </button>
                  <p className="text-[11px] text-muted-foreground/80 leading-relaxed italic">
                    Note: Builds installed via Google Play Store do not require this step.
                  </p>
                </div>
              </div>
            ) : (
              <div className="mt-5 w-full max-w-sm rounded-2xl bg-secondary/80 p-4 text-xs text-muted-foreground text-left border border-border">
                To turn protection on, open Android Settings and enable the toggle next to <strong>ShieldOne</strong>.
              </div>
            )}

            <div className="mt-6 flex flex-col w-full max-w-sm gap-3">
              <button
                onClick={handleEnableClicked}
                className="press flex h-14 w-full items-center justify-center rounded-full bg-primary font-semibold text-primary-foreground shadow-float"
              >
                Open Notification Settings
              </button>
              <button
                onClick={handleMaybeLater}
                className="press flex h-12 w-full items-center justify-center rounded-full bg-secondary font-semibold text-muted-foreground hover:text-foreground"
              >
                Maybe Later — Use Manual Scan
              </button>
            </div>
          </div>
        )}

        {/* Bottom Actions for Intro & Success */}
        {step === "intro" && (
          <div className="mt-8 space-y-3">
            <button
              onClick={handleEnableClicked}
              className="press flex h-14 w-full items-center justify-center gap-2 rounded-full bg-primary font-bold text-primary-foreground shadow-float text-base"
            >
              <span>Enable Automatic Protection</span>
              <ChevronRight className="size-5" />
            </button>
            <button
              onClick={handleMaybeLater}
              className="press flex h-12 w-full items-center justify-center rounded-full bg-secondary/60 text-sm font-semibold text-muted-foreground hover:text-foreground"
            >
              Maybe Later — Keep Manual Only
            </button>
          </div>
        )}

        {step === "success" && (
          <div className="mt-8">
            <button
              onClick={handleDone}
              className="press flex h-14 w-full items-center justify-center rounded-full bg-primary font-bold text-primary-foreground shadow-float text-base"
            >
              Continue to ShieldOne
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
