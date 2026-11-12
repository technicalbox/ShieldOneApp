import { createFileRoute, Link } from "@tanstack/react-router";
import { ShieldAlert, Plus, Search, TrendingUp } from "lucide-react";
import { Reveal } from "@/components/primitives/reveal";
import { Action } from "@/components/primitives/action";
import { useThreatReports, useTrendingThreats } from "@/lib/intelligence/queries";
import { ReportCard } from "@/components/intelligence/report-card";
import { TrendingFeed } from "@/components/intelligence/trending-feed";
import { Skeleton } from "@/components/ui/skeleton";

export const Route = createFileRoute("/_authenticated/intelligence")({
  head: () => ({
    meta: [
      { title: "Threat Intelligence — ShieldOne" },
      { name: "description", content: "Community reports and global threat intelligence." },
    ],
  }),
  component: IntelligenceHub,
});

function IntelligenceHub() {
  const { data: reports, isLoading: reportsLoading } = useThreatReports({ status: "verified" });
  const { data: trending, isLoading: trendingLoading } = useTrendingThreats();

  return (
    <main className="grain relative min-h-[100svh] bg-deep pb-24">
      <div className="relative z-10 mx-auto w-full max-w-[64rem] px-6 py-12 md:px-10 md:py-16">
        <Reveal>
          <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <h1 className="font-display text-4xl font-medium leading-[1.05] tracking-tight text-foreground md:text-5xl">
                Threat Intelligence
              </h1>
              <p className="mt-4 max-w-[42ch] text-base text-muted-foreground">
                Verified community reports and global scam trends. Learn what's happening before it targets you.
              </p>
            </div>
            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <Action variant="outline" size="md" className="gap-2" asChild>
                <Link to="/intelligence/search">
                  <Search className="size-4" aria-hidden />
                  Search Database
                </Link>
              </Action>
              <Action variant="signal" size="md" className="gap-2" asChild>
                <Link to="/intelligence/report">
                  <Plus className="size-4" aria-hidden />
                  Report a Scam
                </Link>
              </Action>
            </div>
          </div>
        </Reveal>

        <div className="mt-16 grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Main Feed */}
          <div className="lg:col-span-8">
            <Reveal delay={0.05}>
              <div className="flex items-center gap-2 border-b border-hairline pb-4">
                <ShieldAlert className="size-5 text-signal" aria-hidden />
                <h2 className="text-lg font-medium text-foreground">Recent Verified Reports</h2>
              </div>
            </Reveal>

            <div className="mt-6 flex flex-col gap-4">
              {reportsLoading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <Skeleton key={i} className="h-32 w-full rounded-2xl bg-surface/20" />
                ))
              ) : reports && reports.length > 0 ? (
                reports.map((report, i) => (
                  <Reveal key={report.id} delay={0.1 + i * 0.05}>
                    <ReportCard report={report} />
                  </Reveal>
                ))
              ) : (
                <Reveal delay={0.1}>
                  <div className="rounded-2xl border border-hairline bg-surface/10 p-8 text-center">
                    <p className="text-sm text-muted-foreground">No recent verified reports.</p>
                  </div>
                </Reveal>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-4">
            <Reveal delay={0.1}>
              <div className="rounded-2xl border border-hairline bg-surface/20 p-6">
                <div className="flex items-center gap-2 pb-6">
                  <TrendingUp className="size-5 text-caution" aria-hidden />
                  <h3 className="text-base font-medium text-foreground">Trending Threats</h3>
                </div>
                
                {trendingLoading ? (
                  <div className="flex flex-col gap-4">
                    {Array.from({ length: 4 }).map((_, i) => (
                      <Skeleton key={i} className="h-16 w-full rounded-xl bg-surface/40" />
                    ))}
                  </div>
                ) : (
                  <TrendingFeed items={trending} />
                )}
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </main>
  );
}
