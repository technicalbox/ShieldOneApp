import { createFileRoute, useNavigate, useSearch } from "@tanstack/react-router";
import { ShieldAlert, ArrowLeft } from "lucide-react";
import { Reveal } from "@/components/primitives/reveal";
import { Action } from "@/components/primitives/action";
import { SearchInput } from "@/components/intelligence/search-input";
import { ReportCard } from "@/components/intelligence/report-card";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase/client";
import { normalizeEntity } from "@/lib/intelligence/search";
import type { ThreatReport, ThreatEntity } from "@/lib/intelligence/types";

export const Route = createFileRoute("/_authenticated/intelligence/search")({
  head: () => ({
    meta: [{ title: "Search Threat Database — ShieldOne" }],
  }),
  component: SearchPage,
});

function SearchPage() {
  const navigate = useNavigate();
  // Simple search params
  const { q } = Route.useSearch<{ q?: string }>();
  const query = q || "";

  const handleSearch = (newQuery: string) => {
    navigate({ to: "/intelligence/search", search: { q: newQuery } });
  };

  // Perform search
  const { data: results, isLoading } = useQuery({
    queryKey: ["intelligence", "search", query],
    queryFn: async () => {
      if (!query) return { reports: [], entities: [] };
      
      // We normalize the query as if it were any entity type to see if it matches
      const phoneNorm = normalizeEntity("phone", query);
      const urlNorm = normalizeEntity("url", query);
      const emailNorm = normalizeEntity("email", query);
      
      // 1. Search entities
      const { data: entitiesData } = await supabase
        .from("threat_entities" as any)
        .select("*")
        .or(`normalized_value.ilike.%${phoneNorm}%,normalized_value.ilike.%${urlNorm}%,normalized_value.ilike.%${emailNorm}%`)
        .limit(10);
        
      // 2. Search reports (title, description, scam_type)
      const { data: reportsData } = await supabase
        .from("threat_reports" as any)
        .select("*, profiles(display_name)")
        .or(`title.ilike.%${query}%,description.ilike.%${query}%,scam_type.ilike.%${query}%`)
        .eq("status", "verified")
        .limit(20);

      return {
        reports: (reportsData || []) as (ThreatReport & { profiles?: { display_name: string } })[],
        entities: (entitiesData || []) as ThreatEntity[],
      };
    },
    enabled: query.length > 2,
  });

  return (
    <main className="grain relative min-h-[100svh] bg-deep pb-24 pt-12">
      <div className="relative z-10 mx-auto w-full max-w-[48rem] px-6 md:px-10">
        <Action variant="ghost" size="sm" className="-ml-4 mb-8 gap-2 text-muted-foreground" asChild>
          <Action.Link to="/intelligence">
            <ArrowLeft className="size-4" />
            Back to Hub
          </Action.Link>
        </Action>

        <Reveal>
          <div className="flex flex-col gap-4">
            <h1 className="font-display text-3xl font-medium tracking-tight text-foreground md:text-4xl">
              Search Database
            </h1>
            <SearchInput initialQuery={query} onSearch={handleSearch} />
          </div>
        </Reveal>

        {query.length > 2 && (
          <div className="mt-12">
            {isLoading ? (
              <div className="flex items-center justify-center py-20">
                <div className="size-8 animate-spin rounded-full border-2 border-signal border-t-transparent" />
              </div>
            ) : results?.reports.length === 0 && results?.entities.length === 0 ? (
              <Reveal delay={0.1}>
                <div className="rounded-3xl border border-hairline bg-surface/20 p-12 text-center">
                  <ShieldAlert className="mx-auto size-10 text-muted-foreground" />
                  <h3 className="mt-4 text-lg font-medium text-foreground">No matches found</h3>
                  <p className="mt-2 text-sm text-muted-foreground">
                    We couldn't find any verified reports or entities matching "{query}".
                  </p>
                </div>
              </Reveal>
            ) : (
              <div className="flex flex-col gap-10">
                {results?.entities && results.entities.length > 0 && (
                  <Reveal delay={0.1}>
                    <h2 className="mb-4 text-lg font-medium text-foreground">Threat Entities</h2>
                    <div className="grid gap-4 sm:grid-cols-2">
                      {results.entities.map(entity => (
                        <Action.Link
                          key={entity.id}
                          to={`/intelligence/entity/${entity.id}`}
                          className="flex flex-col gap-2 rounded-xl border border-hairline bg-surface/20 p-4 transition-colors hover:border-signal/40 hover:bg-surface/40"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                              {entity.entity_type}
                            </span>
                            <span className={`text-[10px] font-medium uppercase tracking-wider ${
                              entity.risk_score > 70 ? 'text-danger' : entity.risk_score > 30 ? 'text-warning' : 'text-safe'
                            }`}>
                              Risk: {entity.risk_score}
                            </span>
                          </div>
                          <span className="font-mono text-sm text-foreground break-all">{entity.entity_value}</span>
                        </Action.Link>
                      ))}
                    </div>
                  </Reveal>
                )}

                {results?.reports && results.reports.length > 0 && (
                  <Reveal delay={0.2}>
                    <h2 className="mb-4 text-lg font-medium text-foreground">Community Reports</h2>
                    <div className="flex flex-col gap-4">
                      {results.reports.map(report => (
                        <ReportCard key={report.id} report={report} />
                      ))}
                    </div>
                  </Reveal>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
