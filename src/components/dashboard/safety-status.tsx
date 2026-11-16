import { Link } from "@tanstack/react-router";
import { ShieldCheck, ArrowRight } from "lucide-react";
import { Reveal } from "@/components/primitives/reveal";
import { SignalTag } from "@/components/primitives/surfaces";
import { useSafetySummary, verdictLabel, relativeTime } from "@/lib/dashboard/queries";

/**
 * Safety status — the headline question "How safe am I?"
 * Every number here is counted from the user's own scan rows.
 */
export function SafetyStatus() {
  const { summary, isPending } = useSafetySummary();

  const hasScans = Boolean(summary && summary.total > 0);
  const latest = summary?.latest ?? null;

  const headline = !hasScans
    ? "No scans yet"
    : summary!.flagged === 0
      ? "Nothing risky in your scans"
      : `${summary!.flagged} of ${summary!.total} scans were flagged`;

  const tone = !hasScans
    ? "unknown"
    : summary!.fraud > 0
      ? "danger"
      : summary!.suspicious > 0
        ? "caution"
        : "safe";

  return (
    <Reveal delay={0.1}>
      <section aria-labelledby="safety-heading" className="glass rounded-2xl p-4 sm:p-6 md:p-8">
        <div className="flex flex-wrap items-start justify-between gap-3 sm:gap-4">
          <div>
            <p className="label-mono mb-2 sm:mb-3">Safety status</p>
            <h2
              id="safety-heading"
              className="font-display text-xl sm:text-2xl font-medium tracking-tight text-foreground"
            >
              {isPending ? "Reading your history…" : headline}
            </h2>
          </div>
          <SignalTag tone={tone}>{hasScans ? "From your scans" : "Awaiting data"}</SignalTag>
        </div>

        {hasScans ? (
          <>
            <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Stat label="Scans run" value={summary!.total} />
              <Stat label="Clear" value={summary!.safe} tone="safe" />
              <Stat label="Suspicious" value={summary!.suspicious} tone="caution" />
              <Stat label="Likely scam" value={summary!.fraud} tone="danger" />
            </dl>

            {latest ? (
              <Link
                to="/scan/$scanId"
                params={{ scanId: latest.id }}
                className="mt-5 flex items-center justify-between gap-4 rounded-xl border border-hairline bg-surface/40 p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-signal/30"
              >
                <div>
                  <p className="label-mono">Most recent scan</p>
                  <p className="mt-2 text-sm text-foreground">
                    {verdictLabel[latest.verdict]} ·{" "}
                    <span className="text-muted-foreground">
                      {Math.round(Number(latest.confidence))}% confidence ·{" "}
                      {relativeTime(latest.created_at)}
                    </span>
                  </p>
                  {latest.summary ? (
                    <p className="mt-1 line-clamp-2 max-w-[60ch] text-xs leading-relaxed text-muted-foreground">
                      {latest.summary}
                    </p>
                  ) : null}
                </div>
                <ArrowRight className="size-4 shrink-0 text-muted-foreground" aria-hidden />
              </Link>
            ) : null}
          </>
        ) : (
          <div className="mt-6 flex items-center gap-4 rounded-xl border border-hairline bg-surface/40 p-5">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-unknown/15">
              <ShieldCheck className="size-6 text-unknown" aria-hidden />
            </div>
            <div>
              <p className="text-sm text-foreground">
                Your safety profile is built from your scan history.
              </p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                Run your first scan to get a personalized safety assessment, or{" "}
                <Link to="/demo" className="text-signal hover:text-signal-dim">
                  see how ShieldOne works
                </Link>{" "}
                on four real scams first.
              </p>
            </div>
          </div>
        )}
      </section>
    </Reveal>
  );
}

function Stat({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone?: "safe" | "caution" | "danger";
}) {
  const color =
    tone === "safe"
      ? "text-safe"
      : tone === "caution"
        ? "text-caution"
        : tone === "danger"
          ? "text-danger"
          : "text-foreground";
  return (
    <div className="rounded-xl border border-hairline bg-surface/40 p-4">
      <dd className={`font-display text-2xl font-medium tracking-tight ${color}`}>{value}</dd>
      <dt className="mt-1 font-mono text-[0.625rem] uppercase tracking-[0.14em] text-muted-foreground">
        {label}
      </dt>
    </div>
  );
}
