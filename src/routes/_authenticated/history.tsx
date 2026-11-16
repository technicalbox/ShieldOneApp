import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { History, Search } from "lucide-react";
import { Reveal } from "@/components/primitives/reveal";
import { Eyebrow, SignalTag } from "@/components/primitives/surfaces";
import { Action } from "@/components/primitives/action";
import { useScans, relativeTime, verdictLabel } from "@/lib/dashboard/queries";
import { verdictTone, type Verdict } from "@/lib/scan/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/history")({
  head: () => ({
    meta: [
      { title: "Scan history — ShieldOne" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: HistoryPage,
});

const FILTERS: Array<{ id: "all" | Verdict; label: string }> = [
  { id: "all", label: "All" },
  { id: "safe", label: "Safe" },
  { id: "suspicious", label: "Suspicious" },
  { id: "fraud", label: "Dangerous" },
];

function HistoryPage() {
  const { data: scans, isPending } = useScans();
  const [filter, setFilter] = useState<"all" | Verdict>("all");
  const [query, setQuery] = useState("");

  const all = scans ?? [];
  const needle = query.trim().toLowerCase();
  const rows = all.filter((scan) => {
    if (filter !== "all" && scan.verdict !== filter) return false;
    if (!needle) return true;
    return `${scan.summary ?? ""} ${scan.input_preview ?? ""} ${scan.input_type}`
      .toLowerCase()
      .includes(needle);
  });

  return (
    <main className="grain relative min-h-[100svh] bg-deep">
      <div className="relative z-10 mx-auto w-full max-w-[72rem] px-4 py-6 sm:px-6 sm:py-10 md:px-10 md:py-16">
        <Reveal>
          <Eyebrow className="mb-2 sm:mb-4">History</Eyebrow>
          <h1 className="font-display text-2xl sm:text-3xl md:text-5xl font-medium leading-[1.05] tracking-tight text-foreground">
            Everything you have checked.
          </h1>
          <p className="mt-3 sm:mt-4 max-w-[58ch] text-xs sm:text-sm leading-relaxed text-muted-foreground">
            Each entry keeps the verdict, the confidence, and the evidence behind it. Open any
            one to see the full reasoning again.
          </p>
        </Reveal>

        {all.length > 0 ? (
          <Reveal delay={0.08}>
            <div className="mt-6 sm:mt-10 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div role="tablist" aria-label="Filter by verdict" className="flex flex-wrap gap-2">
                {FILTERS.map((f) => (
                  <button
                    key={f.id}
                    role="tab"
                    type="button"
                    aria-selected={filter === f.id}
                    onClick={() => setFilter(f.id)}
                    className={cn(
                      "inline-flex min-h-[44px] items-center rounded-pill border px-3.5 sm:px-4 py-2 font-mono text-[0.6875rem] uppercase tracking-[0.14em] transition-colors duration-300",
                      filter === f.id
                        ? "border-signal/40 bg-signal/15 text-signal"
                        : "border-hairline text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <div className="relative w-full md:max-w-xs">
                <Search
                  className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden
                />
                <label htmlFor="history-search" className="sr-only">
                  Search your scans
                </label>
                <input
                  id="history-search"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search your scans…"
                  className="w-full min-h-[44px] rounded-pill border border-hairline bg-surface/40 py-2.5 pl-11 pr-4 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-signal/40 focus:outline-none"
                />
              </div>
            </div>
          </Reveal>
        ) : null}

        <div className="mt-8">
          {isPending ? (
            <p className="text-sm text-muted-foreground">Loading your history…</p>
          ) : all.length === 0 ? (
            <Reveal delay={0.1}>
              <div className="glass flex flex-col items-center gap-5 rounded-2xl p-6 py-10 sm:py-16 text-center">
                <div className="flex size-14 items-center justify-center rounded-full bg-surface-raised">
                  <History className="size-6 text-muted-foreground" aria-hidden />
                </div>
                <div>
                  <p className="font-display text-xl font-medium tracking-tight text-foreground">
                    Your history starts with one scan
                  </p>
                  <p className="mt-2 max-w-[44ch] text-sm leading-relaxed text-muted-foreground">
                    Paste a message you are unsure about and ShieldOne keeps the verdict and the
                    evidence here for you.
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <Action variant="signal" size="md" dot asChild className="min-h-[44px]">
                    <Link to="/scan" search={{ mode: "text" as const }}>
                      Run your first scan
                    </Link>
                  </Action>
                  <Action variant="glass" size="md" asChild className="min-h-[44px]">
                    <Link to="/demo">See how it works</Link>
                  </Action>
                </div>
              </div>
            </Reveal>
          ) : rows.length === 0 ? (
            <div className="glass rounded-2xl p-6 sm:p-8 text-center">
              <p className="text-sm text-foreground">Nothing matches that</p>
              <p className="mt-2 text-xs text-muted-foreground">
                Try a different filter or clear your search.
              </p>
            </div>
          ) : (
            <ul className="flex flex-col gap-3">
              {rows.map((scan) => (
                <li key={scan.id}>
                  <Link
                    to="/scan/$scanId"
                    params={{ scanId: scan.id }}
                    className="glass flex flex-col gap-3 rounded-2xl p-4 sm:p-5 md:p-6 transition-all duration-300 hover:-translate-y-0.5 hover:border-signal/30 active:scale-[0.99]"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <SignalTag tone={verdictTone[scan.verdict]}>
                        {verdictLabel[scan.verdict]}
                      </SignalTag>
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
          )}
        </div>
      </div>
    </main>
  );
}
