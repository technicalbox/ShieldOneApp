import { Link } from "@tanstack/react-router";
import { Activity, ArrowRight } from "lucide-react";
import { Reveal } from "@/components/primitives/reveal";
import { SignalTag } from "@/components/primitives/surfaces";
import { useScans, relativeTime, verdictLabel } from "@/lib/dashboard/queries";
import { verdictTone } from "@/lib/scan/types";

/** Recent activity — the user's own scan events, newest first. */
export function RecentActivity() {
  const { data: scans, isPending } = useScans(5);
  const items = scans ?? [];

  return (
    <Reveal delay={0.18}>
      <section aria-labelledby="activity-heading" className="glass rounded-2xl p-4 sm:p-6 md:p-8">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Activity className="size-5 text-signal" aria-hidden />
            <h2
              id="activity-heading"
              className="font-display text-xl font-medium tracking-tight text-foreground"
            >
              Recent activity
            </h2>
          </div>
          {items.length > 0 ? (
            <Link
              to="/history"
              className="font-mono text-[0.625rem] uppercase tracking-[0.14em] text-signal hover:text-signal-dim"
            >
              View all
            </Link>
          ) : null}
        </div>

        {isPending ? (
          <p className="mt-6 text-sm text-muted-foreground">Loading your activity…</p>
        ) : items.length > 0 ? (
          <ol className="mt-6 flex flex-col">
            {items.map((scan, i) => (
              <li key={scan.id} className="relative pl-8">
                {i < items.length - 1 ? (
                  <span
                    aria-hidden
                    className="absolute left-[7px] top-6 h-[calc(100%-1rem)] w-px bg-hairline"
                  />
                ) : null}
                <span
                  aria-hidden
                  className="absolute left-1 top-4 size-2.5 rounded-full border border-signal/50 bg-deep"
                />
                <Link
                  to="/scan/$scanId"
                  params={{ scanId: scan.id }}
                  className="group flex items-center justify-between gap-4 py-3"
                >
                  <div>
                    <p className="text-sm text-foreground">
                      Scanned {scan.input_type} · {verdictLabel[scan.verdict]}
                    </p>
                    <p className="mt-0.5 font-mono text-[0.625rem] uppercase tracking-[0.14em] text-muted-foreground/70">
                      {relativeTime(scan.created_at)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <SignalTag tone={verdictTone[scan.verdict]}>{scan.verdict}</SignalTag>
                    <ArrowRight
                      className="size-4 text-muted-foreground transition-transform duration-300 group-hover:translate-x-0.5"
                      aria-hidden
                    />
                  </div>
                </Link>
              </li>
            ))}
          </ol>
        ) : (
          <div className="mt-6 flex flex-col items-center gap-4 rounded-xl border border-dashed border-hairline py-10 text-center">
            <div className="flex size-12 items-center justify-center rounded-full bg-surface-raised">
              <Activity className="size-6 text-muted-foreground" aria-hidden />
            </div>
            <div>
              <p className="text-sm text-foreground">Nothing here yet</p>
              <p className="mt-1 max-w-[36ch] text-xs leading-relaxed text-muted-foreground">
                Every scan you run appears here with its verdict, so you can retrace what you
                checked and when.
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
