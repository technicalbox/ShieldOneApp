import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  collection,
  query,
  orderBy,
  limit as firestoreLimit,
  getDocs,
  doc,
  writeBatch,
} from "firebase/firestore";
import { db } from "@/lib/firebase/client";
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

/** All of the signed-in user's scans, newest first. */
export function useScans(scanLimit?: number) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["scans", user?.uid, scanLimit ?? "all"],
    enabled: Boolean(user),
    queryFn: async (): Promise<ScanRow[]> => {
      if (!user) return [];
      const scansRef = collection(db, `users/${user.uid}/scans`);
      let q = query(scansRef, orderBy("created_at", "desc"));
      if (scanLimit) q = query(q, firestoreLimit(scanLimit));
      const snapshot = await getDocs(q);
      return snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as ScanRow));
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

export function useNotifications(notifLimit?: number) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["notifications", user?.uid, notifLimit ?? "all"],
    enabled: Boolean(user),
    queryFn: async (): Promise<NotificationRow[]> => {
      if (!user) return [];
      const notifsRef = collection(db, `users/${user.uid}/notifications`);
      let q = query(notifsRef, orderBy("created_at", "desc"));
      if (notifLimit) q = query(q, firestoreLimit(notifLimit));
      const snapshot = await getDocs(q);
      return snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as NotificationRow));
    },
  });
}

export function useMarkNotificationRead() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (ids: string[]) => {
      if (ids.length === 0 || !user) return;
      const batch = writeBatch(db);
      for (const id of ids) {
        const notifRef = doc(db, `users/${user.uid}/notifications`, id);
        batch.update(notifRef, { is_read: true });
      }
      await batch.commit();
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });
}

/** Findings across the user's recent scans, used for the activity feed. */
export function useRecentFindings(scanIds: string[]) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["scan-findings", scanIds],
    enabled: scanIds.length > 0 && Boolean(user),
    queryFn: async () => {
      if (!user) return [];
      // Findings are nested inside each scan document as a subcollection
      // We need to query across multiple scan docs
      const results: any[] = [];
      for (const scanId of scanIds) {
        const findingsRef = collection(db, `users/${user.uid}/scans/${scanId}/findings`);
        const q = query(findingsRef, orderBy("created_at", "desc"), firestoreLimit(12));
        const snapshot = await getDocs(q);
        for (const d of snapshot.docs) {
          results.push({ id: d.id, scan_id: scanId, ...d.data() });
        }
      }
      // Sort all findings by created_at desc and take the first 12
      results.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      return results.slice(0, 12);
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
