import { a as orderBy, d as collection, f as doc, i as limit, l as where, n as getDoc, o as query, r as getDocs, s as setDoc, t as addDoc } from "../_libs/@firebase/firestore+[...].mjs";
import "../_libs/firebase.mjs";
import { i as useQueryClient, n as useQuery, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { u as db } from "./router-BWLQ52fo.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/queries-D8k7PiWD.js
var intelligenceKeys = {
	all: ["intelligence"],
	reports: () => [...intelligenceKeys.all, "reports"],
	report: (id) => [...intelligenceKeys.reports(), id],
	myReports: () => [...intelligenceKeys.reports(), "me"],
	trending: () => [...intelligenceKeys.all, "trending"],
	entities: () => [...intelligenceKeys.all, "entities"],
	entity: (id) => [...intelligenceKeys.entities(), id],
	entityLookup: (type, value) => [
		...intelligenceKeys.entities(),
		"lookup",
		type,
		value
	],
	graph: (entityId) => [
		...intelligenceKeys.all,
		"graph",
		entityId
	],
	votes: (reportId) => [
		...intelligenceKeys.all,
		"votes",
		reportId
	]
};
function useThreatReports(filters) {
	return useQuery({
		queryKey: [...intelligenceKeys.reports(), filters],
		queryFn: async () => {
			const reportsRef = collection(db, "reports");
			const constraints = [orderBy("created_at", "desc")];
			if (filters?.status) constraints.push(where("status", "==", filters.status));
			if (filters?.scam_type) constraints.push(where("scam_type", "==", filters.scam_type));
			const q = query(reportsRef, ...constraints);
			return (await getDocs(q)).docs.map((d) => ({
				id: d.id,
				...d.data()
			}));
		}
	});
}
function useThreatReport(id) {
	return useQuery({
		queryKey: intelligenceKeys.report(id),
		queryFn: async () => {
			const docRef = doc(db, "reports", id);
			const docSnap = await getDoc(docRef);
			if (!docSnap.exists()) throw new Error("Report not found");
			return {
				id: docSnap.id,
				...docSnap.data()
			};
		},
		enabled: !!id
	});
}
function useTrendingThreats() {
	return useQuery({
		queryKey: intelligenceKeys.trending(),
		queryFn: async () => {
			const ref = collection(db, "campaigns");
			const q = query(ref, where("active", "==", true), orderBy("report_count", "desc"), limit(10));
			return (await getDocs(q)).docs.map((d) => ({
				id: d.id,
				...d.data()
			}));
		}
	});
}
function useSubmitReport() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: async (input) => {
			const reportsRef = collection(db, "reports");
			const docRef = await addDoc(reportsRef, {
				...input,
				created_at: (/* @__PURE__ */ new Date()).toISOString(),
				status: "pending",
				upvotes: 0,
				downvotes: 0
			});
			const snap = await getDoc(docRef);
			return {
				id: snap.id,
				...snap.data()
			};
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: intelligenceKeys.reports() });
		}
	});
}
function useVoteReport() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: async ({ reportId, userId, voteType }) => {
			const voteRef = doc(db, "report_votes", `${reportId}_${userId}`);
			await setDoc(voteRef, {
				report_id: reportId,
				user_id: userId,
				vote_type: voteType,
				updated_at: (/* @__PURE__ */ new Date()).toISOString()
			});
		},
		onSuccess: (_, { reportId }) => {
			queryClient.invalidateQueries({ queryKey: intelligenceKeys.votes(reportId) });
			queryClient.invalidateQueries({ queryKey: intelligenceKeys.report(reportId) });
		}
	});
}
function useGraphData() {
	return useQuery({
		queryKey: intelligenceKeys.all,
		queryFn: async () => {
			const entitiesRef = collection(db, "entities");
			const eQ = query(entitiesRef, orderBy("risk_score", "desc"), limit(50));
			const entities = (await getDocs(eQ)).docs.map((d) => ({
				id: d.id,
				...d.data()
			}));
			const reportsRef = collection(db, "reports");
			const rQ = query(reportsRef, where("status", "==", "verified"), orderBy("created_at", "desc"), limit(30));
			const reports = (await getDocs(rQ)).docs.map((d) => ({
				id: d.id,
				...d.data()
			}));
			const nodes = [];
			const links = [];
			entities.forEach((e) => {
				nodes.push({
					id: `entity_${e.id}`,
					type: "entity",
					label: e.normalized_value,
					risk_score: e.risk_score
				});
			});
			reports.forEach((r) => {
				nodes.push({
					id: `report_${r.id}`,
					type: "report",
					label: r.title,
					risk_score: r.scam_type === "other" ? 50 : 80
				});
				const desc = (r.description || "").toLowerCase();
				entities.forEach((e) => {
					if (desc.includes(e.normalized_value.toLowerCase())) links.push({
						source: `report_${r.id}`,
						target: `entity_${e.id}`,
						type: "mentions"
					});
				});
			});
			return {
				nodes,
				links
			};
		}
	});
}
//#endregion
export { useTrendingThreats as a, useThreatReports as i, useSubmitReport as n, useVoteReport as o, useThreatReport as r, useGraphData as t };
