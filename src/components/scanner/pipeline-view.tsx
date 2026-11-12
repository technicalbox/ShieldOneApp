import { motion, useReducedMotion } from "motion/react";
import { Check, ChevronRight, CircleDashed, Loader2, MinusCircle, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { STAGE_ORDER, type StageId, type StageTrace } from "@/lib/scan/types";

type PipelineViewProps = {
  traces: Record<string, StageTrace>;
  running: boolean;
};

const statusIcon = {
  pending: CircleDashed,
  running: Loader2,
  done: Check,
  skipped: MinusCircle,
  failed: X,
} as const;

const statusColor = {
  pending: "text-muted-foreground/50 border-hairline",
  running: "text-signal border-signal/50",
  done: "text-safe border-safe/40",
  skipped: "text-muted-foreground border-hairline",
  failed: "text-danger border-danger/50",
} as const;

/**
 * The pipeline the user watches while ShieldOne thinks.
 * Every node shows the real artifact its stage produced — nothing is animated
 * ahead of the work it represents.
 */
export function PipelineView({ traces, running }: PipelineViewProps) {
  const reduced = useReducedMotion();

  return (
    <section aria-label="Analysis pipeline" className="glass rounded-2xl p-6 md:p-8">
      <div className="flex items-baseline justify-between gap-4">
        <p className="label-mono">Pipeline</p>
        <p className="font-mono text-[0.625rem] uppercase tracking-[0.14em] text-muted-foreground">
          {running ? "Running" : "Idle"}
        </p>
      </div>

      <ol className="mt-6 flex flex-col">
        {STAGE_ORDER.map((stage, i) => {
          const trace = traces[stage.id as StageId];
          const status = trace?.status ?? (running ? "pending" : "pending");
          const Icon = statusIcon[status];
          const isLast = i === STAGE_ORDER.length - 1;

          return (
            <li key={stage.id} className="relative pl-11">
              {!isLast ? (
                <span
                  aria-hidden
                  className={cn(
                    "absolute left-[15px] top-8 h-[calc(100%-1rem)] w-px",
                    status === "done" ? "bg-safe/30" : "bg-hairline",
                  )}
                />
              ) : null}

              <span
                className={cn(
                  "absolute left-0 top-1 flex size-8 items-center justify-center rounded-full border bg-surface/60 transition-colors duration-300",
                  statusColor[status],
                )}
              >
                <Icon
                  aria-hidden
                  className={cn("size-4", status === "running" && !reduced && "animate-spin")}
                />
              </span>

              <motion.div
                initial={reduced ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                className={cn("pb-7", status === "pending" && "opacity-45")}
              >
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <h3 className="text-sm font-medium text-foreground">{stage.label}</h3>
                  {trace && trace.durationMs > 0 ? (
                    <span className="font-mono text-[0.625rem] uppercase tracking-[0.14em] text-muted-foreground/70">
                      {trace.durationMs}ms
                    </span>
                  ) : null}
                  {status === "skipped" ? (
                    <span className="font-mono text-[0.625rem] uppercase tracking-[0.14em] text-muted-foreground/70">
                      Skipped
                    </span>
                  ) : null}
                </div>

                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  {trace?.headline ?? stage.description}
                </p>

                {trace && trace.facts.length > 0 ? (
                  <ul className="mt-2 flex flex-col gap-1">
                    {trace.facts.slice(0, 5).map((fact, fi) => (
                      <li
                        key={fi}
                        className="flex items-start gap-1.5 text-xs leading-relaxed text-foreground/70"
                      >
                        <ChevronRight
                          className="mt-0.5 size-3 shrink-0 text-signal/70"
                          aria-hidden
                        />
                        <span>{fact}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </motion.div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
