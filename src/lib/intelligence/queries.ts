import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  collection,
  query,
  orderBy,
  limit as firestoreLimit,
  getDocs,
  getDoc,
  doc,
  addDoc,
  setDoc,
  where,
} from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import {
  type ThreatReport,
  type TrendingThreat,
  type ThreatEntity,
  type SubmitReportInput,
} from "./types";
import { sanitizePii, sanitizeUrlForLookup } from "@/lib/detector";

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

export function useThreatReports(filters?: { status?: string; scam_type?: string }) {
  return useQuery({
    queryKey: [...intelligenceKeys.reports(), filters],
    queryFn: async () => {
      const reportsRef = collection(db, "reports");
      const constraints: any[] = [orderBy("created_at", "desc")];

      if (filters?.status) constraints.push(where("status", "==", filters.status));
      if (filters?.scam_type) constraints.push(where("scam_type", "==", filters.scam_type));

      const q = query(reportsRef, ...constraints);
      const snapshot = await getDocs(q);
      return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }) as unknown as ThreatReport);
    },
  });
}

export function useMyReports(userId?: string) {
  return useQuery({
    queryKey: intelligenceKeys.myReports(),
    queryFn: async () => {
      if (!userId) return [];
      const reportsRef = collection(db, "reports");
      const q = query(
        reportsRef,
        where("reporter_id", "==", userId),
        orderBy("created_at", "desc")
      );
      const snapshot = await getDocs(q);
      return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }) as ThreatReport);
    },
    enabled: !!userId,
  });
}

export function useThreatReport(id: string) {
  return useQuery({
    queryKey: intelligenceKeys.report(id),
    queryFn: async () => {
      const docRef = doc(db, "reports", id);
      const docSnap = await getDoc(docRef);
      if (!docSnap.exists()) throw new Error("Report not found");
      return { id: docSnap.id, ...docSnap.data() } as unknown as ThreatReport;
    },
    enabled: !!id,
  });
}

export function useTrendingThreats() {
  return useQuery({
    queryKey: intelligenceKeys.trending(),
    queryFn: async () => {
      const ref = collection(db, "campaigns");
      const q = query(
        ref,
        where("active", "==", true),
        orderBy("report_count", "desc"),
        firestoreLimit(10)
      );
      const snapshot = await getDocs(q);
      return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }) as TrendingThreat);
    },
  });
}

export function useSubmitReport() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: SubmitReportInput & { reporter_id: string }) => {
      const reportsRef = collection(db, "reports");
      // Privacy Protection: strip PII and private tokens from community report submissions
      const cleanTitle = sanitizePii(input.title);
      const cleanDescription = sanitizePii(input.description);
      const cleanUrls = (input.urls || []).map((u) => sanitizeUrlForLookup(u));

      const docRef = await addDoc(reportsRef, {
        ...input,
        title: cleanTitle,
        description: cleanDescription,
        urls: cleanUrls,
        user_id: input.reporter_id, // Satisfies firestore.rules request.resource.data.user_id == request.auth.uid
        created_at: new Date().toISOString(),
        status: "pending",
        upvotes: 0,
        downvotes: 0,
      });
      const snap = await getDoc(docRef);
      return { id: snap.id, ...snap.data() } as ThreatReport;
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
      // Store the vote as a doc keyed by `${reportId}_${userId}` for upsert behaviour
      const voteRef = doc(db, "report_votes", `${reportId}_${userId}`);
      await setDoc(voteRef, {
        report_id: reportId,
        user_id: userId,
        vote_type: voteType,
        updated_at: new Date().toISOString(),
      });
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
      // 1. Fetch top 50 entities
      const entitiesRef = collection(db, "entities");
      const eQ = query(entitiesRef, orderBy("risk_score", "desc"), firestoreLimit(50));
      const eSnap = await getDocs(eQ);
      const entities = eSnap.docs.map((d) => ({ id: d.id, ...d.data() }));

      // 2. Fetch recent verified reports
      const reportsRef = collection(db, "reports");
      const rQ = query(
        reportsRef,
        where("status", "==", "verified"),
        orderBy("created_at", "desc"),
        firestoreLimit(30)
      );
      const rSnap = await getDocs(rQ);
      const reports = rSnap.docs.map((d) => ({ id: d.id, ...d.data() }));

      const nodes: GraphNode[] = [];
      const links: GraphLink[] = [];

      entities.forEach((e: any) => {
        nodes.push({ id: `entity_${e.id}`, type: "entity", label: e.normalized_value, risk_score: e.risk_score });
      });

      reports.forEach((r: any) => {
        nodes.push({ id: `report_${r.id}`, type: "report", label: r.title, risk_score: r.scam_type === 'other' ? 50 : 80 });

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
