import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ShieldAlert, Activity, GitCommit } from "lucide-react";

import { Reveal } from "@/components/primitives/reveal";
import { Action } from "@/components/primitives/action";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase/client";
import { Skeleton } from "@/components/ui/skeleton";
import type { ThreatEntity, ThreatReport } from "@/lib/intelligence/types";
import { ReportCard } from "@/components/intelligence/report-card";

export const Route = createFileRoute("/_authenticated/intelligence/entity/$entityId")({
  head: () => ({
    meta: [{ title: "Entity Details — ShieldOne" }],
  }),
  component: EntityDetailPage,
});

function EntityDetailPage() {
  const { entityId } = Route.useParams();

  const { data, isLoading } = useQuery({
    queryKey: ["intelligence", "entity", entityId],
    queryFn: async () => {
      // Fetch entity
      const { data: entityData, error: entityError } = await supabase
        .from("threat_entities" as any)
        .select("*")
        .eq("id", entityId)
        .single();
        
      if (entityError) throw entityError;
      
      const entity = entityData as ThreatEntity;

      // Fetch related reports
      // Since reports have phone_numbers, urls, etc. as arrays, we can search if the array contains this value.
      // But it's easier to just do an ilike search on the whole row for now or use the specific column.
      let column = "";
      if (entity.entity_type === "phone") column = "phone_numbers";
      else if (entity.entity_type === "url" || entity.entity_type === "domain") column = "urls";
      else if (entity.entity_type === "email") column = "email_addresses";
      else if (entity.entity_type === "bank_account") column = "bank_accounts";
      else if (entity.entity_type === "upi") column = "upi_ids";

      let reportsData = [];
      if (column) {
        const { data: rd } = await supabase
          .from("threat_reports" as any)
          .select("*, profiles(display_name)")
          .contains(column, [entity.entity_value])
          .eq("status", "verified")
          .order("created_at", { ascending: false })
          .limit(10);
        reportsData = rd || [];
      }

      return {
        entity,
        reports: reportsData as (ThreatReport & { profiles?: { display_name: string } })[],
      };
    },
  });

  if (isLoading) {
    return (
      <main className="grain relative min-h-[100svh] bg-deep pb-24 pt-24">
        <div className="mx-auto max-w-[48rem] px-6">
          <Skeleton className="h-12 w-3/4 rounded-xl bg-surface/20" />
        </div>
      </main>
    );
  }

  if (!data?.entity) {
    return (
      <main className="grain relative flex min-h-[100svh] items-center justify-center bg-deep">
        <div className="text-center">
          <ShieldAlert className="mx-auto size-12 text-muted-foreground" />
          <h1 className="mt-4 text-xl font-medium text-foreground">Entity not found</h1>
        </div>
      </main>
    );
  }

  const { entity, reports } = data;
  const isHighRisk = entity.risk_score >= 70;
  const riskColor = isHighRisk ? "text-danger" : entity.risk_score >= 30 ? "text-warning" : "text-safe";

  return (
    <main className="grain relative min-h-[100svh] bg-deep pb-24 pt-12">
      <div className="relative z-10 mx-auto w-full max-w-[48rem] px-6 md:px-10">
        <Action variant="ghost" size="sm" className="-ml-4 mb-8 gap-2 text-muted-foreground" asChild>
          <Action.Link to="/intelligence/search">
            <ArrowLeft className="size-4" />
            Back to Search
          </Action.Link>
        </Action>

        <Reveal>
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center rounded-full border border-hairline bg-surface/40 px-3 py-1 text-sm font-medium uppercase tracking-wider text-muted-foreground">
              {entity.entity_type}
            </span>
            <span className={`inline-flex items-center rounded-full bg-surface-raised px-3 py-1 text-sm font-medium uppercase tracking-wider ${riskColor}`}>
              Risk Score: {entity.risk_score}/100
            </span>
          </div>
          
          <h1 className="mt-6 break-all font-mono text-2xl font-medium tracking-tight text-foreground md:text-4xl">
            {entity.entity_value}
          </h1>
          
          <div className="mt-6 flex flex-wrap gap-6 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Activity className="size-4" />
              <span>Seen in {entity.report_count} reports</span>
            </div>
            <div className="flex items-center gap-2">
              <GitCommit className="size-4" />
              <span>First seen {new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(new Date(entity.first_seen))}</span>
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="mt-12">
            <h2 className="mb-6 text-lg font-medium text-foreground">Related Reports</h2>
            
            {reports.length === 0 ? (
              <div className="rounded-2xl border border-hairline bg-surface/10 p-8 text-center text-sm text-muted-foreground">
                No verified reports currently linked to this entity.
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {reports.map((report) => (
                  <ReportCard key={report.id} report={report} />
                ))}
              </div>
            )}
          </div>
        </Reveal>
      </div>
    </main>
  );
}
