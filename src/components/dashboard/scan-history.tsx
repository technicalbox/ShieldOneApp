import { Link } from "@tanstack/react-router";
import { History } from "lucide-react";
import { Reveal } from "@/components/primitives/reveal";
import { SignalTag } from "@/components/primitives/surfaces";
import { useScans, relativeTime } from "@/lib/dashboard/queries";
import { verdictTone } from "@/lib/scan/types";

/** Scan history preview — real rows, with a route through to the full history. */
export function ScanHistory() {
  const { data: scans } = useScans(8);

  return (
    <Reveal delay={0.2}>
      <section aria-labelledby="history-heading" className="glass rounded-2xl p-4 sm:p-6 md:p-8">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <History className="size-5 text-signal" aria-hidden />
            <h2
              id="history-heading"
              className="font-display text-xl font-medium tracking-tight text-foreground"
            >
              Scan history
            </h2>
          </div>
          {scans && scans.length > 0 ? (
            <Link
              to="/history"
              className="font-mono text-[0.625rem] uppercase tracking-[0.14em] text-signal hover:text-signal-dim"
            >
              View all history
            </Link>
          ) : null}
        </div>

        {scans && scans.length > 0 ? (
          <ul className="mt-6 flex flex-col gap-2">
            {scans.map((scan) => (
              <li key={scan.id}>
                <Link
                  to="/scan/$scanId"
                  params={{ scanId: scan.id }}
                  className="flex flex-col gap-2 rounded-xl border border-hairline bg-surface/30 p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-signal/30"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <SignalTag tone={verdictTone[scan.verdict]}>{scan.verdict}</SignalTag>
                    <span className="font-mono text-[0.625rem] uppercase tracking-[0.14em] text-muted-foreground/70">
                      {scan.input_type} · {Math.round(Number(scan.confidence))}% ·{" "}
                      {relativeTime(scan.created_at)}
                    </span>
                  </div>
                  <p className="line-clamp-2 text-sm leading-relaxed text-foreground/85">
                    {scan.summary || scan.input_preview || "Scan result"}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-6 flex flex-col items-center gap-4 rounded-xl border border-dashed border-hairline py-12 text-center">
            <div className="flex size-12 items-center justify-center rounded-full bg-surface-raised">
              <History className="size-6 text-muted-foreground" aria-hidden />
            </div>
            <div>
              <p className="text-sm text-foreground">No scans yet</p>
              <p className="mt-1 max-w-[36ch] text-xs leading-relaxed text-muted-foreground">
                Your scan results will appear here with verdicts, confidence levels, and the
                evidence behind them.
              </p>
            </div>
            <Link
              to="/scan"
              className="font-mono text-[0.625rem] uppercase tracking-[0.14em] text-signal hover:text-signal-dim"
            >
              Run your first scan
            </Link>
          </div>
        )}
      </section>
    </Reveal>
  );
}
