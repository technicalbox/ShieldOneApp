import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import {
  type ThreatReport,
  type TrendingThreat,
  type ThreatEntity,
  type SubmitReportInput,
} from "./types";

export const intelligenceKeys = {
  all: ["intelligence"] as const,
  reports: () => [...intelligenceKeys.all, "reports"] as const,
  report: (id: string) => [...intelligenceKeys.reports(), id] as const,
  myReports: () => [...intelligenceKeys.reports(), "me"] as const,
  trending: () => [...intelligenceKeys.all, "trending"] as const,
  entities: () => [...intelligenceKeys.all, "entities"] as const,
  entity: (id: string) => [...intelligenceKeys.entities(), id] as const,
  entityLookup: (type: string, value: string) =>
    [...intelligenceKeys.entities(), "lookup", type, value] as const,
  graph: (entityId: string) => [...intelligenceKeys.all, "graph", entityId] as const,
  votes: (reportId: string) => [...intelligenceKeys.all, "votes", reportId] as const,
};

// We cast the results because the supabase generated types for these new tables
// won't exist until the types are regenerated, but we know the shapes from our manual types.ts

export function useThreatReports(filters?: { status?: string; scam_type?: string }) {
  return useQuery({
    queryKey: [...intelligenceKeys.reports(), filters],
    queryFn: async () => {
      let query = supabase
        .from("threat_reports" as any)
        .select(`*, profiles(display_name)`)
        .order("created_at", { ascending: false });

      if (filters?.status) query = query.eq("status", filters.status);
      if (filters?.scam_type) query = query.eq("scam_type", filters.scam_type);

      const { data, error } = await query;
      if (error) throw error;
      return data as unknown as (ThreatReport & { profiles: { display_name: string } | null })[];
    },
  });
}

export function useMyReports(userId?: string) {
  return useQuery({
    queryKey: intelligenceKeys.myReports(),
    queryFn: async () => {
      if (!userId) return [];
      const { data, error } = await supabase
        .from("threat_reports" as any)
        .select("*")
        .eq("reporter_id", userId)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as ThreatReport[];
    },
    enabled: !!userId,
  });
}

export function useThreatReport(id: string) {
  return useQuery({
    queryKey: intelligenceKeys.report(id),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("threat_reports" as any)
        .select(`*, profiles(display_name)`)
        .eq("id", id)
        .single();
      if (error) throw error;
      return data as unknown as ThreatReport & { profiles: { display_name: string } | null };
    },
    enabled: !!id,
  });
}

export function useTrendingThreats() {
  return useQuery({
    queryKey: intelligenceKeys.trending(),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("trending_threats" as any)
        .select("*")
        .eq("active", true)
        .order("report_count", { ascending: false })
        .limit(10);
      if (error) throw error;
      return data as TrendingThreat[];
    },
  });
}

export function useSubmitReport() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: SubmitReportInput & { reporter_id: string }) => {
      const { data, error } = await supabase
        .from("threat_reports" as any)
        .insert(input)
        .select()
        .single();
      if (error) throw error;
      return data as ThreatReport;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: intelligenceKeys.reports() });
    },
  });
}

export function useVoteReport() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      reportId,
      userId,
      voteType,
    }: {
      reportId: string;
      userId: string;
      voteType: "up" | "down";
    }) => {
      const { error } = await supabase.from("report_votes" as any).upsert(
        { report_id: reportId, user_id: userId, vote_type: voteType },
        { onConflict: "report_id,user_id" }
      );
      if (error) throw error;
      
      // Also need to call a function or update the denormalized counts on threat_reports
    },
    onSuccess: (_, { reportId }) => {
      queryClient.invalidateQueries({ queryKey: intelligenceKeys.votes(reportId) });
      queryClient.invalidateQueries({ queryKey: intelligenceKeys.report(reportId) });
    },
  });
}

export type GraphNode = { id: string; type: "entity" | "report"; label: string; risk_score: number; details?: any };
export type GraphLink = { source: string; target: string; type: string };
export type GraphData = { nodes: GraphNode[]; links: GraphLink[] };

export function useGraphData() {
  return useQuery({
    queryKey: intelligenceKeys.all,
    queryFn: async (): Promise<GraphData> => {
      // For MVP, we'll fetch recent reports and entities and link them if the report mentions the entity.
      // 1. Fetch top 50 entities
      const { data: entities, error: eErr } = await supabase
        .from("threat_entities" as any)
        .select("*")
        .order("risk_score", { ascending: false })
        .limit(50);
        
      if (eErr) throw eErr;

      // 2. Fetch recent verified reports
      const { data: reports, error: rErr } = await supabase
        .from("threat_reports" as any)
        .select("*")
        .eq("status", "verified")
        .order("created_at", { ascending: false })
        .limit(30);

      if (rErr) throw rErr;

      const nodes: GraphNode[] = [];
      const links: GraphLink[] = [];

      entities.forEach((e: any) => {
        nodes.push({ id: `entity_${e.id}`, type: "entity", label: e.normalized_value, risk_score: e.risk_score });
      });

      reports.forEach((r: any) => {
        nodes.push({ id: `report_${r.id}`, type: "report", label: r.title, risk_score: r.scam_type === 'other' ? 50 : 80 });
        
        // Very basic mock linking for the UI visual:
        // If a report description contains an entity value, link them
        const desc = (r.description || "").toLowerCase();
        entities.forEach((e: any) => {
           if (desc.includes(e.normalized_value.toLowerCase())) {
             links.push({ source: `report_${r.id}`, target: `entity_${e.id}`, type: "mentions" });
           }
        });
      });

      return { nodes, links };
    },
  });
}
