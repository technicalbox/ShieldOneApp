import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase/client";
import { useAuth } from "@/lib/auth/auth-context";
import type { Verdict } from "@/lib/scan/types";

export type ScanRow = {
  id: string;
  verdict: Verdict;
  confidence: number;
  summary: string | null;
  input_type: string;
  input_preview: string | null;
  created_at: string;
};

export type NotificationRow = {
  id: string;
  title: string;
  body: string | null;
  is_read: boolean;
  created_at: string;
};

const SCAN_COLUMNS =
  "id, verdict, confidence, summary, input_type, input_preview, created_at";

/** All of the signed-in user's scans, newest first. RLS scopes the rows. */
export function useScans(limit?: number) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["scans", user?.id, limit ?? "all"],
    enabled: Boolean(user),
    queryFn: async (): Promise<ScanRow[]> => {
      let query = supabase
        .from("scans")
        .select(SCAN_COLUMNS)
        .order("created_at", { ascending: false });
      if (limit) query = query.limit(limit);
      const { data, error } = await query;
      if (error) throw new Error(error.message);
      return (data ?? []) as ScanRow[];
    },
  });
}

export type SafetySummary = {
  total: number;
  safe: number;
  suspicious: number;
  fraud: number;
  unknown: number;
  latest: ScanRow | null;
  flagged: number;
};

/** Derived entirely from the user's own scan rows — never a synthetic metric. */
export function useSafetySummary() {
  const { data: scans, isPending } = useScans();

  const summary: SafetySummary | null = scans
    ? {
        total: scans.length,
        safe: scans.filter((s) => s.verdict === "safe").length,
        suspicious: scans.filter((s) => s.verdict === "suspicious").length,
        fraud: scans.filter((s) => s.verdict === "fraud").length,
        unknown: scans.filter((s) => s.verdict === "unknown").length,
        latest: scans[0] ?? null,
        flagged: scans.filter((s) => s.verdict === "fraud" || s.verdict === "suspicious")
          .length,
      }
    : null;

  return { summary, isPending };
}

export function useNotifications(limit?: number) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["notifications", user?.id, limit ?? "all"],
    enabled: Boolean(user),
    queryFn: async (): Promise<NotificationRow[]> => {
      let query = supabase
        .from("notifications")
        .select("id, title, body, is_read, created_at")
        .order("created_at", { ascending: false });
      if (limit) query = query.limit(limit);
      const { data, error } = await query;
      if (error) throw new Error(error.message);
      return (data ?? []) as NotificationRow[];
    },
  });
}

export function useMarkNotificationRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (ids: string[]) => {
      if (ids.length === 0) return;
      const { error } = await supabase
        .from("notifications")
        .update({ is_read: true })
        .in("id", ids);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });
}

/** Findings across the user's recent scans, used for the activity feed. */
export function useRecentFindings(scanIds: string[]) {
  return useQuery({
    queryKey: ["scan-findings", scanIds],
    enabled: scanIds.length > 0,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("scan_findings")
        .select("id, scan_id, label, finding_type, severity, created_at")
        .in("scan_id", scanIds)
        .order("created_at", { ascending: false })
        .limit(12);
      if (error) throw new Error(error.message);
      return data ?? [];
    },
  });
}

export function relativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const minutes = Math.round(diff / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.round(hours / 24)}d ago`;
}

export const verdictLabel: Record<Verdict, string> = {
  safe: "No fraud signals",
  suspicious: "Suspicious",
  fraud: "Likely scam",
  unknown: "Not enough information",
};
