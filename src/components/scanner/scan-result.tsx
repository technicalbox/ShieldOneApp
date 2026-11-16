import { useState } from "react";
import { AlertTriangle, CircleHelp, HelpCircle, ListChecks, ShieldCheck } from "lucide-react";
import { SignalTag } from "@/components/primitives/surfaces";
import { EvidenceText } from "@/components/scanner/evidence-text";
import { cn } from "@/lib/utils";
import {
  confidenceBand,
  severityTone,
  verdictTone,
  type EvidenceKind,
  type ScanReport,
} from "@/lib/scan/types";

const kindCopy: Record<EvidenceKind, { label: string; hint: string }> = {
  confirmed: { label: "Confirmed", hint: "Objectively present in the content" },
  suspicious: { label: "Suspicious", hint: "A pattern that needs context" },
  missing: { label: "Missing info", hint: "Something we could not establish" },
};

const verdictIcon = {
  safe: ShieldCheck,
  suspicious: AlertTriangle,
  fraud: AlertTriangle,
  unknown: CircleHelp,
} as const;

/**
 * The explainability schema, rendered.
 * Verdict · Confidence · Summary · Evidence · Reasoning · Recommendation · Limitations
 */
export function ScanResult({
  report,
  onCloudAiRecheck,
  isRechecking,
}: {
  report: ScanReport;
  onCloudAiRecheck?: () => void;
  isRechecking?: boolean;
}) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const band = confidenceBand(report.confidence);
  const tone = verdictTone[report.verdict];
  const Icon = verdictIcon[report.verdict];

  // Calibrated Threat Score (0–100)
  let threatScore: number | null = null;
  let bandLabel = "Insufficient evidence";
  let scoreTone: "safe" | "caution" | "danger" | "unknown" = "unknown";

  if (report.verdict === "fraud") {
    threatScore = report.confidence >= 80 ? Math.min(100, Math.max(80, Math.round(report.confidence))) : Math.max(60, Math.min(79, Math.round(report.confidence)));
    scoreTone = "danger";
    bandLabel = threatScore >= 80 ? "Critical Risk (80–100)" : "High Risk (60–79)";
  } else if (report.verdict === "suspicious") {
    const isCreditNotice =
      report.verdictLabel?.toLowerCase().includes("credit") ||
      report.summary?.toLowerCase().includes("credit alert") ||
      report.summary?.toLowerCase().includes("bank deposit");
    threatScore = isCreditNotice ? 35 : Math.max(40, Math.min(59, Math.round(report.confidence || 50)));
    scoreTone = "caution";
    bandLabel = threatScore < 40 ? "Caution (20–39)" : "Suspicious (40–59)";
  } else if (report.verdict === "safe") {
    threatScore = Math.max(0, Math.min(19, Math.round(100 - (report.confidence || 95))));
    scoreTone = "safe";
    bandLabel = "Low Risk / Safe (0–19)";
  } else {
    threatScore = null;
    scoreTone = "unknown";
    bandLabel = "Insufficient evidence";
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Verdict + Threat Score + confidence */}
      <section aria-labelledby="verdict-heading" className="glass rounded-2xl p-4 sm:p-6 md:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3 sm:gap-4">
            <span
              className={cn(
                "flex size-11 shrink-0 items-center justify-center rounded-xl border",
                tone === "safe" && "border-safe/30 bg-safe/10 text-safe",
                tone === "caution" && "border-caution/30 bg-caution/10 text-caution",
                tone === "danger" && "border-danger/30 bg-danger/10 text-danger",
                tone === "unknown" && "border-unknown/30 bg-unknown/10 text-unknown",
              )}
            >
              <Icon className="size-5" aria-hidden />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <p className="label-mono">Verdict</p>
                <span className="text-xs text-muted-foreground">•</span>
                <span className="font-mono text-xs font-semibold text-muted-foreground">{bandLabel}</span>
              </div>
              <h2
                id="verdict-heading"
                className="mt-1 font-display text-2xl font-medium tracking-tight text-foreground md:text-3xl"
              >
                {report.verdictLabel}
              </h2>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {threatScore !== null ? (
              <div className="flex flex-col items-end">
                <span className="label-mono">Threat Score</span>
                <div className="flex items-baseline gap-1">
                  <span className={cn(
                    "font-mono text-2xl font-bold tracking-tight",
                    scoreTone === "safe" && "text-safe",
                    scoreTone === "caution" && "text-caution",
                    scoreTone === "danger" && "text-danger",
                    scoreTone === "unknown" && "text-unknown",
                  )}>
                    {threatScore}
                  </span>
                  <span className="font-mono text-xs text-muted-foreground">/100</span>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-end">
                <span className="label-mono">Threat Score</span>
                <span className="font-mono text-sm text-muted-foreground">Unknown</span>
              </div>
            )}
            <SignalTag tone={tone}>{report.verdict}</SignalTag>
          </div>
        </div>

        <div className="mt-7">
          <div className="flex items-baseline justify-between gap-4">
            <p className="label-mono">Confidence</p>
            <p className="font-mono text-sm text-foreground">{report.confidence}%</p>
          </div>
          <div
            className="mt-2 h-1.5 w-full overflow-hidden rounded-pill bg-surface-raised"
            role="img"
            aria-label={`${report.confidence} percent confidence — ${band.label}`}
          >
            <div
              className={cn(
                "h-full rounded-pill transition-[width] duration-700 ease-out",
                tone === "safe" && "bg-safe",
                tone === "caution" && "bg-caution",
                tone === "danger" && "bg-danger",
                tone === "unknown" && "bg-unknown",
              )}
              style={{ width: `${Math.max(report.confidence, 3)}%` }}
            />
          </div>
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
            <span className="text-foreground/80">{band.label}.</span> {band.note}
          </p>
        </div>

        <p className="mt-6 border-t border-hairline pt-6 text-[0.9375rem] leading-relaxed text-foreground/90">
          {report.summary}
        </p>

        {report.model?.includes("Local Privacy Guard") && onCloudAiRecheck ? (
          <div className="mt-6 rounded-xl border border-signal/30 bg-surface-raised/40 p-4 sm:p-5">
            <div className="flex items-start gap-3">
              <ShieldCheck className="size-5 shrink-0 text-signal mt-0.5" aria-hidden />
              <div className="flex-1">
                <p className="text-sm font-medium text-foreground">Zero-Exfiltration Privacy Safeguard</p>
                <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                  This message was evaluated entirely on your device with 0 cloud network calls. If you wish to escalate this specific message to Google Gemini for deep contextual reasoning, you can authorize it below.
                </p>
                <button
                  type="button"
                  onClick={onCloudAiRecheck}
                  disabled={isRechecking}
                  className="mt-3.5 inline-flex min-h-[44px] items-center gap-2 rounded-pill bg-signal px-4 py-2 text-xs font-semibold uppercase tracking-wider text-deep shadow-md transition-all hover:bg-signal-dim active:scale-95 disabled:opacity-50"
                >
                  {isRechecking ? "Analyzing with Cloud AI…" : "Authorize Cloud AI Reasoning"}
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </section>

      {/* Evidence */}
      {report.inputText ? (
        <section aria-labelledby="evidence-heading" className="glass rounded-2xl p-4 sm:p-6 md:p-8">
          <p className="label-mono">Evidence</p>
          <h2
            id="evidence-heading"
            className="mt-1 font-display text-xl font-medium tracking-tight text-foreground"
          >
            What the message actually says
          </h2>

          <div className="mt-5 rounded-xl border border-hairline bg-surface/40 p-5">
            <EvidenceText
              text={report.inputText}
              evidence={report.evidence}
              activeIndex={activeIndex}
              onActiveChange={setActiveIndex}
            />
          </div>

          {report.evidence.length > 0 ? (
            <ul className="mt-5 flex flex-col gap-3">
              {report.evidence.map((item, i) => (
                <li
                  key={`${item.quote}-${i}`}
                  id={`evidence-${i}`}
                  onMouseEnter={() => setActiveIndex(i)}
                  onMouseLeave={() => setActiveIndex(null)}
                  className={cn(
                    "rounded-xl border border-hairline bg-surface/30 p-4 transition-colors duration-200",
                    activeIndex === i && "border-signal/40 bg-surface/60",
                  )}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <SignalTag tone={severityTone[item.severity]}>{item.tactic}</SignalTag>
                    <span className="font-mono text-[0.625rem] uppercase tracking-[0.14em] text-muted-foreground">
                      {kindCopy[item.kind].label}
                    </span>
                  </div>
                  {item.quote ? (
                    <p className="mt-3 font-mono text-xs text-foreground/80">
                      &ldquo;{item.quote}&rdquo;
                    </p>
                  ) : null}
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {item.explanation}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-5 text-sm text-muted-foreground">
              No specific phrases stood out. That is not the same as being safe — it only
              means nothing in the wording matched a known tactic.
            </p>
          )}
        </section>
      ) : null}

      {/* Reasoning */}
      {report.reasoning.length > 0 ? (
        <section aria-labelledby="reasoning-heading" className="glass rounded-2xl p-4 sm:p-6 md:p-8">
          <p className="label-mono">Reasoning</p>
          <h2
            id="reasoning-heading"
            className="mt-1 font-display text-xl font-medium tracking-tight text-foreground"
          >
            How ShieldOne got here
          </h2>
          <ol className="mt-5 flex flex-col gap-4">
            {report.reasoning.map((step, i) => (
              <li key={i} className="flex gap-4">
                <span className="mt-0.5 font-mono text-[0.625rem] tracking-[0.14em] text-signal">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <p className="text-sm font-medium text-foreground">{step.step}</p>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                    {step.detail}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      ) : null}

      {/* Recommendation + limitations */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section aria-labelledby="rec-heading" className="glass rounded-2xl p-4 sm:p-6 md:p-8">
          <div className="flex items-center gap-3">
            <ListChecks className="size-5 text-signal" aria-hidden />
            <h2
              id="rec-heading"
              className="font-display text-xl font-medium tracking-tight text-foreground"
            >
              What to do
            </h2>
          </div>
          <ul className="mt-5 flex flex-col gap-3">
            {report.recommendation.map((item, i) => (
              <li key={i} className="flex gap-3 text-sm leading-relaxed text-foreground/90">
                <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-signal" />
                {item}
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="lim-heading" className="glass rounded-2xl p-4 sm:p-6 md:p-8">
          <div className="flex items-center gap-3">
            <HelpCircle className="size-5 text-unknown" aria-hidden />
            <h2
              id="lim-heading"
              className="font-display text-xl font-medium tracking-tight text-foreground"
            >
              What we could not know
            </h2>
          </div>
          <ul className="mt-5 flex flex-col gap-3">
            {report.limitations.map((item, i) => (
              <li key={i} className="flex gap-3 text-sm leading-relaxed text-muted-foreground">
                <span
                  aria-hidden
                  className="mt-2 size-1.5 shrink-0 rounded-full bg-unknown/70"
                />
                {item}
              </li>
            ))}
          </ul>
          <p className="mt-5 border-t border-hairline pt-4 text-xs leading-relaxed text-muted-foreground/80">
            ShieldOne gives you an informed judgement, never a guarantee. When money or
            credentials are involved, verify through a channel you already trust.
          </p>
        </section>
      </div>
    </div>
  );
}
