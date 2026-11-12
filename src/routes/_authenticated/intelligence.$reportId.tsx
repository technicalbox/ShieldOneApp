import { createFileRoute, Link, useParams } from "@tanstack/react-router";

import { ShieldAlert, CheckCircle2, ArrowLeft, ThumbsUp, ThumbsDown, ExternalLink } from "lucide-react";
import { Reveal } from "@/components/primitives/reveal";
import { Action } from "@/components/primitives/action";
import { useThreatReport, useVoteReport } from "@/lib/intelligence/queries";
import { useAuth } from "@/lib/auth/auth-context";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/intelligence/$reportId")({
  head: () => ({
    meta: [{ title: "Report Details — ShieldOne" }],
  }),
  component: ReportDetailPage,
});

function ReportDetailPage() {
  const { reportId } = Route.useParams();
  const { user } = useAuth();
  
  const { data: report, isLoading } = useThreatReport(reportId);
  const voteReport = useVoteReport();

  if (isLoading) {
    return (
      <main className="grain relative min-h-[100svh] bg-deep pb-24 pt-24">
        <div className="mx-auto max-w-[48rem] px-6">
          <Skeleton className="h-12 w-3/4 rounded-xl bg-surface/20" />
          <Skeleton className="mt-8 h-64 w-full rounded-3xl bg-surface/20" />
        </div>
      </main>
    );
  }

  if (!report) {
    return (
      <main className="grain relative flex min-h-[100svh] items-center justify-center bg-deep">
        <div className="text-center">
          <ShieldAlert className="mx-auto size-12 text-muted-foreground" />
          <h1 className="mt-4 text-xl font-medium text-foreground">Report not found</h1>
          <Action variant="outline" className="mt-6" asChild>
            <Link to="/intelligence">Back to Intelligence</Link>
          </Action>
        </div>
      </main>
    );
  }

  const reporterName = report.profiles?.display_name || "Anonymous User";
  
  const handleVote = async (type: "up" | "down") => {
    if (!user) return;
    try {
      await voteReport.mutateAsync({ reportId: report.id, userId: user.id, voteType: type });
      toast.success("Vote recorded");
    } catch (err) {
      toast.error("Failed to vote");
    }
  };

  return (
    <main className="grain relative min-h-[100svh] bg-deep pb-24 pt-12">
      <div className="relative z-10 mx-auto w-full max-w-[48rem] px-6 md:px-10">
        <Action variant="ghost" size="sm" className="-ml-4 mb-8 gap-2 text-muted-foreground" asChild>
          <Link to="/intelligence">
            <ArrowLeft className="size-4" />
            Back to Hub
          </Link>
        </Action>

        <Reveal>
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center rounded-full bg-signal/10 px-3 py-1 text-sm font-medium text-signal uppercase tracking-wider">
              {report.scam_type.replace(/_/g, " ")}
            </span>
            {report.status === "verified" && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-safe/10 px-3 py-1 text-sm font-medium text-safe">
                <CheckCircle2 className="size-4" />
                Verified Community Report
              </span>
            )}
            {report.status === "pending" && (
              <span className="inline-flex items-center rounded-full bg-surface-raised px-3 py-1 text-sm text-muted-foreground">
                Pending Verification
              </span>
            )}
          </div>
          
          <h1 className="mt-6 font-display text-3xl font-medium leading-[1.1] tracking-tight text-foreground md:text-5xl">
            {report.title}
          </h1>
          
          <div className="mt-6 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <div className="flex size-6 items-center justify-center rounded-full bg-surface-raised border border-hairline text-[10px] uppercase">
                {reporterName.slice(0, 2)}
              </div>
              <span className="text-foreground">{reporterName}</span>
            </div>
            <span className="hidden text-hairline sm:inline">•</span>
            <span>
              {new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "numeric" }).format(new Date(report.created_at))}
            </span>
            {report.region && (
              <>
                <span className="hidden text-hairline sm:inline">•</span>
                <span>Region: {report.region}</span>
              </>
            )}
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="mt-10 overflow-hidden rounded-3xl border border-hairline bg-surface/20">
            <div className="p-6 md:p-10">
              <h2 className="text-sm font-medium uppercase tracking-wider text-muted-foreground">
                Incident Description
              </h2>
              <div className="mt-4 whitespace-pre-wrap text-base leading-relaxed text-foreground/90">
                {report.description}
              </div>
            </div>
            
            {/* Indicators Section */}
            {(report.phone_numbers.length > 0 || report.urls.length > 0 || report.email_addresses.length > 0) && (
              <div className="border-t border-hairline bg-surface/40 p-6 md:p-10">
                <h2 className="text-sm font-medium uppercase tracking-wider text-muted-foreground">
                  Known Threat Entities
                </h2>
                
                <div className="mt-6 grid gap-6 sm:grid-cols-2">
                  {report.phone_numbers.length > 0 && (
                    <div>
                      <h3 className="mb-3 text-xs text-muted-foreground">Phone Numbers</h3>
                      <ul className="flex flex-col gap-2">
                        {report.phone_numbers.map((phone, i) => (
                          <li key={i} className="flex items-center gap-2 rounded-xl border border-hairline bg-surface p-3 text-sm text-signal">
                            {phone}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  
                  {report.urls.length > 0 && (
                    <div>
                      <h3 className="mb-3 text-xs text-muted-foreground">Malicious URLs</h3>
                      <ul className="flex flex-col gap-2">
                        {report.urls.map((url, i) => (
                          <li key={i} className="flex items-center gap-2 rounded-xl border border-hairline bg-surface p-3 text-sm text-danger break-all">
                            {url}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            )}
            
            {/* Voting Section */}
            <div className="flex items-center justify-between border-t border-hairline p-6 bg-surface/10">
              <p className="text-sm text-muted-foreground">
                Was this report helpful?
              </p>
              <div className="flex gap-2">
                <Action 
                  variant="outline" 
                  size="sm" 
                  className="gap-2"
                  onClick={() => handleVote("up")}
                >
                  <ThumbsUp className="size-4" />
                  {report.upvotes}
                </Action>
                <Action 
                  variant="outline" 
                  size="sm" 
                  className="gap-2"
                  onClick={() => handleVote("down")}
                >
                  <ThumbsDown className="size-4" />
                  {report.downvotes}
                </Action>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </main>
  );
}
