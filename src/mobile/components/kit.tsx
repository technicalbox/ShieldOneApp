import { Link, useRouter } from "@tanstack/react-router";
import { AlertCircle, ArrowLeft, Check, CircleHelp, ExternalLink, HelpCircle, Loader2, RefreshCw, ShieldAlert, ShieldCheck, ShieldX, TriangleAlert, Volume2, X } from "lucide-react";
import { forwardRef, useEffect, useRef, useState, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/mobile/lib/utils";
import logoUrl from "@/mobile/assets/shieldone_logo.png";
import type { Analysis, Risk } from "@/mobile/lib/analyzer";
import { useStore } from "@/mobile/lib/store";
import { useT } from "@/mobile/lib/i18n";

export function Logo({ size = 56, className }: { size?: number; className?: string }) {
  return (
    <img
      src={logoUrl}
      alt="ShieldOne"
      width={size}
      height={size}
      className={cn("rounded-[28%] shadow-float object-contain shrink-0", className)}
      style={{ width: size, height: size }}
    />
  );
}

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "ink" | "ghost" | "danger"; loading?: boolean; size?: "md" | "lg" };
export const Button = forwardRef<HTMLButtonElement, BtnProps>(function Button({ variant = "primary", loading, size = "lg", className, children, disabled, ...p }, ref) {
  return (
    <button ref={ref} disabled={disabled || loading} aria-busy={loading}
      className={cn("press inline-flex select-none items-center justify-center gap-2 rounded-full font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
        size === "lg" ? "h-14 px-6 text-[15px]" : "h-11 px-4 text-sm",
        variant === "primary" && "bg-primary text-primary-foreground shadow-float hover:brightness-105",
        variant === "ink" && "bg-ink text-ink-foreground hover:opacity-95",
        variant === "secondary" && "glass text-foreground hover:bg-secondary",
        variant === "ghost" && "text-primary hover:bg-primary-soft",
        variant === "danger" && "bg-danger text-primary-foreground",
        className)} {...p}>
      {loading && <Loader2 className="size-4 animate-spin" aria-hidden />}
      {children}
    </button>
  );
});

export function Field({ label, error, right, left, id, className, ...p }: InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string; right?: ReactNode; left?: ReactNode }) {
  const fid = id ?? p.name;
  return (
    <div className={className}>
      <label htmlFor={fid} className="mb-1.5 block text-sm font-semibold">{label}</label>
      <div className={cn("flex h-14 items-center glass rounded-2xl px-4 gap-2.5 transition focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/15", error && "border-danger focus-within:border-danger focus-within:ring-danger/15")}>
        {left}
        <input id={fid} aria-invalid={!!error} aria-describedby={error ? fid + "-err" : undefined} className="h-full min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground" {...p} />
        {right}
      </div>
      {error && <p id={fid + "-err"} className="mt-1.5 flex items-center gap-1 text-sm text-danger"><TriangleAlert className="size-3.5 shrink-0" />{error}</p>}
    </div>
  );
}

export function TextArea({ label, error, className, ...p }: TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string; error?: string }) {
  return (
    <div className={className}>
      <label htmlFor={p.id} className="mb-1.5 block text-sm font-semibold">{label}</label>
      <textarea aria-invalid={!!error} className={cn("block w-full resize-none glass rounded-2xl p-4 text-base leading-relaxed outline-none transition placeholder:text-muted-foreground focus:border-primary focus:ring-4 focus:ring-primary/15", error && "border-danger")} {...p} />
      {error && <p className="mt-1.5 flex items-center gap-1 text-sm text-danger"><TriangleAlert className="size-3.5" />{error}</p>}
    </div>
  );
}

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("glass rounded-3xl p-5", className)}>{children}</div>;
}

export function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e?.isIntersecting) { el.classList.add("in"); io.disconnect(); } }, { threshold: 0.08, rootMargin: "0px 0px -24px 0px" });
    io.observe(el); return () => io.disconnect();
  }, []);
  return <div ref={ref} className={cn("reveal", className)} style={{ ["--d" as string]: `${delay}ms` }}>{children}</div>;
}

export function TopBar({ title, back = true, right }: { title?: string; back?: boolean; right?: ReactNode }) {
  const router = useRouter();
  return (
    <div className="pt-safe sticky top-0 z-30 -mx-5 mb-2 grid grid-cols-[44px_minmax(0,1fr)_44px] items-center bg-background border-b border-border/40 px-5 pb-2.5">
      {back ? (
        <button aria-label="Go back" onClick={() => (window.history.length > 1 ? router.history.back() : router.navigate({ to: "/home" }))} className="press grid size-11 place-items-center rounded-full glass"><ArrowLeft className="size-5" /></button>
      ) : <span />}
      <p className="truncate text-center text-[15px] font-semibold">{title}</p>
      <div className="flex justify-end">{right}</div>
    </div>
  );
}

export function PageHead({ title, desc }: { title: string; desc?: string }) {
  return (
    <div className="mb-6 mt-2">
      <h1 className="text-[28px] font-bold leading-tight">{title}</h1>
      {desc && <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">{desc}</p>}
    </div>
  );
}

const RISK: Record<Risk, { label: string; icon: typeof ShieldCheck; cls: string; soft: string; ring: string }> = {
  safe: { label: "Low Risk / Safe", icon: ShieldCheck, cls: "text-safe", soft: "bg-safe-soft", ring: "border-safe/30" },
  caution: { label: "Caution", icon: AlertCircle, cls: "text-amber-500", soft: "bg-amber-500/10", ring: "border-amber-500/30" },
  suspicious: { label: "Suspicious", icon: TriangleAlert, cls: "text-orange-500", soft: "bg-orange-500/10", ring: "border-orange-500/30" },
  high: { label: "High Risk", icon: ShieldAlert, cls: "text-rose-600", soft: "bg-rose-500/10", ring: "border-rose-500/30" },
  critical: { label: "Critical Risk", icon: ShieldX, cls: "text-danger", soft: "bg-danger-soft", ring: "border-danger/30" },
  unknown: { label: "Insufficient Evidence", icon: CircleHelp, cls: "text-unknown", soft: "bg-unknown-soft", ring: "border-unknown/30" },
};

export function StatusBadge({ risk, className }: { risk: Risk; className?: string }) {
  const t = useT();
  const r = RISK[risk] || RISK.unknown;
  const I = r.icon;
  return <span className={cn("inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold", r.soft, r.cls, className)}><I className="size-3.5" aria-hidden />{t(r.label)}</span>;
}

export function EmptyState({ icon, title, body, action }: { icon: ReactNode; title: string; body: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center glass rounded-3xl px-6 py-10 text-center">
      <div className="mb-4 grid size-16 place-items-center rounded-full bg-primary-soft text-primary">{icon}</div>
      <p className="text-lg font-bold">{title}</p>
      <p className="mt-1 max-w-[16rem] text-sm text-muted-foreground">{body}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Scanning({ label }: { label: string }) {
  return (
    <div role="status" aria-live="polite" className="flex flex-col items-center glass rounded-3xl px-6 py-10">
      <div className="relative grid size-24 place-items-center">
        <span className="pulse-ring absolute inset-0 rounded-full bg-primary/25" />
        <div className="relative grid size-20 place-items-center overflow-hidden rounded-full bg-primary-soft text-primary">
          <ShieldCheck className="size-9" />
          <span className="scan-sweep absolute inset-x-0 top-0 h-full bg-gradient-to-b from-transparent via-primary/25 to-transparent" />
        </div>
      </div>
      <p className="mt-5 font-semibold">{label}</p>
      <p className="mt-1 text-sm text-muted-foreground">Evaluating against ShieldOne threat intelligence…</p>
    </div>
  );
}

export function ResultView({
  a,
  input,
  onRetryCloud,
  isRetrying,
}: {
  a: Analysis;
  input?: string;
  onRetryCloud?: () => void;
  isRetrying?: boolean;
}) {
  const r = RISK[a.risk] || RISK.unknown;
  const I = r.icon;
  const voice = useStore((s) => s.voice);
  const t = useT();
  const speak = () => {
    const u = new SpeechSynthesisUtterance(`${t(r.label)}. ${a.verdict}. ${a.explanation} ${a.action}`);
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
  };

  const decodedDestination =
    a.details?.find((d) => d.label === "Decoded Destination")?.value ||
    (input && /^(https?:\/\/|www\.)/i.test(input) ? input : null);

  const isUrl = Boolean(
    decodedDestination &&
    (/^(https?:\/\/|www\.)/i.test(decodedDestination) ||
      decodedDestination.startsWith("http://") ||
      decodedDestination.startsWith("https://"))
  );

  return (
    <div className="space-y-4">
      {/* Cloud Scanner Unavailable Banner with Retry */}
      {a.cloudStatus === "cloud_unavailable" && (
        <Reveal>
          <div className="rounded-3xl border border-amber-500/30 bg-amber-500/10 p-5 shadow-sm">
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-0.5 size-5 shrink-0 text-amber-500" />
              <div className="flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-bold text-amber-600 dark:text-amber-400">Cloud Scanner Unavailable</p>
                  <span className="rounded-full bg-amber-500/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                    Local Fallback
                  </span>
                </div>
                <p className="mt-1 text-sm leading-relaxed text-foreground/80">
                  {a.cloudFailureReason ||
                    "Could not contact cloud threat feeds. Analyzed using device-local threat intelligence rules."}
                </p>
                <p className="mt-2 text-xs text-muted-foreground">
                  Local rules and threat signatures are active. Unverified content cannot be marked as verified safe without cloud correlation.
                </p>
                {onRetryCloud && (
                  <button
                    type="button"
                    onClick={onRetryCloud}
                    disabled={isRetrying}
                    className="press mt-3.5 inline-flex h-10 items-center gap-2 rounded-full bg-amber-600 px-4 text-xs font-semibold text-white shadow-sm hover:bg-amber-700 disabled:opacity-50"
                  >
                    <RefreshCw className={cn("size-3.5", isRetrying && "animate-spin")} />
                    {isRetrying ? "Retrying Cloud Scan…" : "Retry Cloud Scan"}
                  </button>
                )}
              </div>
            </div>
          </div>
        </Reveal>
      )}

      {/* Main Result Card */}
      <Reveal>
        <div className={cn("rounded-3xl p-6 border", r.soft, r.ring)}>
          <div className="flex items-start justify-between gap-3">
            <div className={cn("grid size-14 shrink-0 place-items-center rounded-2xl bg-card shadow-sm", r.cls)}>
              <I className="size-7" />
            </div>
            <div className="text-right">
              {a.score !== null ? (
                <>
                  <p className={cn("text-3xl font-extrabold tabular-nums tracking-tight", r.cls)}>
                    {a.score}
                    <span className="text-sm font-medium text-muted-foreground">/100</span>
                  </p>
                  <p className="text-xs font-semibold text-muted-foreground">Threat Score</p>
                </>
              ) : (
                <>
                  <p className="text-xl font-bold text-muted-foreground">Unknown</p>
                  <p className="text-xs text-muted-foreground">Insufficient evidence</p>
                </>
              )}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            {/* Status indicator badges */}
            {a.cloudStatus === "verified_safe" ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                <ShieldCheck className="size-3.5" />
                Verified Safe
              </span>
            ) : a.cloudStatus === "threat_detected" ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/15 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                <TriangleAlert className="size-3.5" />
                Threat Detected
              </span>
            ) : a.cloudStatus === "cloud_unavailable" ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                <AlertCircle className="size-3.5" />
                Cloud Scanner Unavailable
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                <CircleHelp className="size-3.5" />
                Unverified
              </span>
            )}

            <span className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider bg-card", r.cls)}>
              {t(r.label)}
            </span>
            {a.category && (
              <span className="inline-flex items-center rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium text-foreground">
                {a.category}
              </span>
            )}
          </div>

          <h2 className="mt-2 text-2xl font-bold leading-snug">{a.verdict}</h2>

          {/* Separate Confidence Level Meter */}
          <div className="mt-4 rounded-2xl bg-card/80 p-3">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-muted-foreground">Analysis Confidence</span>
              <span className="tabular-nums text-foreground">{a.confidence}%</span>
            </div>
            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-secondary">
              <div
                className={cn(
                  "h-full rounded-full transition-all duration-500",
                  a.confidence >= 80 ? "bg-primary" : a.confidence >= 50 ? "bg-amber-500" : "bg-muted-foreground"
                )}
                style={{ width: `${Math.max(5, a.confidence)}%` }}
              />
            </div>
          </div>

          {input && (
            <p className="mt-3 line-clamp-3 break-all rounded-xl bg-card/60 p-3 text-sm text-muted-foreground">
              {input}
            </p>
          )}

          {voice && (
            <button onClick={speak} className="press mt-3 inline-flex items-center gap-2 rounded-full bg-card px-3.5 py-2 text-sm font-semibold shadow-sm">
              <Volume2 className="size-4" />
              Read aloud
            </button>
          )}
        </div>
      </Reveal>

      {/* Decoded Destination Safety Guard */}
      {decodedDestination && (
        <Reveal>
          <Card className="border border-border">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Decoded Destination</p>
                <p className="mt-1 break-all font-mono text-sm font-semibold text-foreground">
                  {decodedDestination}
                </p>
              </div>
              <ExternalLink className="mt-1 size-4 shrink-0 text-muted-foreground" />
            </div>

            {a.risk === "critical" || a.risk === "high" ? (
              <div className="mt-3 rounded-2xl bg-danger/10 p-3 text-xs font-semibold text-danger">
                Direct navigation blocked: This destination was flagged as dangerous or fraudulent. Do not open or copy this address.
              </div>
            ) : isUrl ? (
              <div className="mt-3 flex items-center justify-between gap-3 border-t border-border/60 pt-3">
                <span className="text-xs text-muted-foreground">
                  Automatic navigation is disabled to protect you from silent redirects.
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const clean = decodedDestination.startsWith("www.") ? `https://${decodedDestination}` : decodedDestination;
                    if (window.confirm(`Open ${clean} in your external browser? Ensure you trust this destination.`)) {
                      window.open(clean, "_blank", "noopener,noreferrer");
                    }
                  }}
                  className="press inline-flex shrink-0 items-center gap-1.5 rounded-full bg-secondary px-3.5 py-2 text-xs font-semibold text-foreground hover:bg-secondary/80"
                >
                  Open Link
                </button>
              </div>
            ) : null}
          </Card>
        </Reveal>
      )}

      {/* Details */}
      {a.details && a.details.length > 0 && (
        <Reveal>
          <Card>
            <p className="mb-3 font-bold">Details</p>
            <dl className="space-y-2">
              {a.details.map((d) => (
                <div key={d.label} className="flex justify-between gap-4 text-sm">
                  <dt className="text-muted-foreground">{d.label}</dt>
                  <dd className="min-w-0 break-all text-right font-semibold">{d.value}</dd>
                </div>
              ))}
            </dl>
          </Card>
        </Reveal>
      )}

      {/* Warning signs found with Quotes & Severity */}
      {a.indicators.length > 0 && (
        <Reveal>
          <Card>
            <p className="mb-3 font-bold">Warning signs found ({a.indicators.length})</p>
            <ul className="space-y-3">
              {a.indicators.map((i, k) => (
                <li key={k} className="flex gap-3">
                  <TriangleAlert className={cn(
                    "mt-0.5 size-4 shrink-0",
                    i.severity === "critical" ? "text-danger" : i.severity === "high" ? "text-rose-600" : "text-warn"
                  )} />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold">{i.label}</p>
                    <p className="break-words text-sm text-muted-foreground">{i.detail}</p>
                    {i.quote && (
                      <p className="mt-1 rounded-lg bg-secondary/80 px-2 py-1 text-xs italic text-muted-foreground">
                        “{i.quote}”
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        </Reveal>
      )}

      {/* Why this result */}
      <Reveal>
        <Card>
          <p className="mb-2 font-bold">Why this result</p>
          <p className="text-sm leading-relaxed text-muted-foreground">{a.explanation}</p>
        </Card>
      </Reveal>

      {/* What to do */}
      <Reveal>
        <Card className="bg-ink text-ink-foreground">
          <p className="mb-2 flex items-center gap-2 font-bold">
            <Check className="size-4" />
            What to do
          </p>
          <p className="text-sm leading-relaxed opacity-90">{a.action}</p>
        </Card>
      </Reveal>

      {/* Verification & Intelligence Sources */}
      {(a.sourcesConsulted || a.analysisMethod) && (
        <Reveal>
          <Card className="bg-secondary/40 text-xs text-muted-foreground">
            <p className="font-semibold text-foreground">Threat Intelligence & Verification</p>
            {a.analysisMethod && <p className="mt-1">Method: {a.analysisMethod}</p>}
            {a.sourcesConsulted && a.sourcesConsulted.length > 0 && (
              <p className="mt-0.5">Sources: {a.sourcesConsulted.join(", ")}</p>
            )}
            {a.limitations && a.limitations.length > 0 && (
              <p className="mt-1 italic">{a.limitations[0]}</p>
            )}
          </Card>
        </Reveal>
      )}

      <p className="px-2 text-center text-xs text-muted-foreground">
        Checked using verified threat intelligence. No automated check can guarantee 100% safety.
      </p>
    </div>
  );
}

export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const [mounted, setMounted] = useState(open);
  useEffect(() => { if (open) setMounted(true); else { const t = setTimeout(() => setMounted(false), 250); return () => clearTimeout(t); } }, [open]);
  if (!mounted) return null;
  return createPortal(
    <div className="fixed inset-0 z-[60]" role="dialog" aria-modal aria-label={title}>
      <div onClick={onClose} className={cn("absolute inset-0 bg-ink/40 transition-opacity duration-250", open ? "opacity-100" : "opacity-0")} />
      <div className={cn("absolute inset-x-0 bottom-0 mx-auto max-w-md glass rounded-t-[28px] p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] transition-transform duration-300 ease-out", open ? "translate-y-0 animate-in slide-in-from-bottom" : "translate-y-full")}>
        <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-border" />
        <div className="mb-4 flex items-center justify-between"><p className="text-lg font-bold">{title}</p><button aria-label="Close" onClick={onClose} className="press grid size-10 place-items-center rounded-full bg-secondary"><X className="size-4" /></button></div>
        {children}
      </div>
    </div>, document.body
  );
}

export function RowLink({ to, icon, title, desc, params }: { to: string; icon: ReactNode; title: string; desc?: string; params?: Record<string, string> }) {
  return (
    <Link to={to as "/home"} params={params as never} className="press flex items-center gap-4 rounded-2xl p-3 hover:bg-secondary">
      <div className="grid size-11 shrink-0 place-items-center rounded-2xl bg-primary-soft text-primary">{icon}</div>
      <div className="min-w-0 flex-1"><p className="truncate font-semibold">{title}</p>{desc && <p className="truncate text-sm text-muted-foreground">{desc}</p>}</div>
    </Link>
  );
}
