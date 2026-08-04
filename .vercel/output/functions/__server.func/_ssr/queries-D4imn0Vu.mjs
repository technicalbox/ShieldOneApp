import "../_libs/firebase.mjs";
import { a as orderBy, d as collection, f as doc, i as limit, o as query, r as getDocs, u as writeBatch } from "../_libs/@firebase/firestore+[...].mjs";
import { i as useQueryClient, n as useQuery, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { c as useAuth, u as db } from "./router-D0M7RLnG.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/queries-D4imn0Vu.js
/** All of the signed-in user's scans, newest first. */
function useScans(scanLimit) {
	const { user } = useAuth();
	return useQuery({
		queryKey: [
			"scans",
			user?.uid,
			scanLimit ?? "all"
		],
		enabled: Boolean(user),
		queryFn: async () => {
			if (!user) return [];
			const scansRef = collection(db, `users/${user.uid}/scans`);
			let q = query(scansRef, orderBy("created_at", "desc"));
			if (scanLimit) q = query(q, limit(scanLimit));
			return (await getDocs(q)).docs.map((d) => ({
				id: d.id,
				...d.data()
			}));
		}
	});
}
/** Derived entirely from the user's own scan rows — never a synthetic metric. */
function useSafetySummary() {
	const { data: scans, isPending } = useScans();
	return {
		summary: scans ? {
			total: scans.length,
			safe: scans.filter((s) => s.verdict === "safe").length,
			suspicious: scans.filter((s) => s.verdict === "suspicious").length,
			fraud: scans.filter((s) => s.verdict === "fraud").length,
			unknown: scans.filter((s) => s.verdict === "unknown").length,
			latest: scans[0] ?? null,
			flagged: scans.filter((s) => s.verdict === "fraud" || s.verdict === "suspicious").length
		} : null,
		isPending
	};
}
function useNotifications(notifLimit) {
	const { user } = useAuth();
	return useQuery({
		queryKey: [
			"notifications",
			user?.uid,
			notifLimit ?? "all"
		],
		enabled: Boolean(user),
		queryFn: async () => {
			if (!user) return [];
			const notifsRef = collection(db, `users/${user.uid}/notifications`);
			let q = query(notifsRef, orderBy("created_at", "desc"));
			if (notifLimit) q = query(q, limit(notifLimit));
			return (await getDocs(q)).docs.map((d) => ({
				id: d.id,
				...d.data()
			}));
		}
	});
}
function useMarkNotificationRead() {
	const { user } = useAuth();
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: async (ids) => {
			if (ids.length === 0 || !user) return;
			const batch = writeBatch(db);
			for (const id of ids) {
				const notifRef = doc(db, `users/${user.uid}/notifications`, id);
				batch.update(notifRef, { is_read: true });
			}
			await batch.commit();
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["notifications"] });
		}
	});
}
function relativeTime(iso) {
	const diff = Date.now() - new Date(iso).getTime();
	const minutes = Math.round(diff / 6e4);
	if (minutes < 1) return "just now";
	if (minutes < 60) return `${minutes}m ago`;
	const hours = Math.round(minutes / 60);
	if (hours < 24) return `${hours}h ago`;
	return `${Math.round(hours / 24)}d ago`;
}
var verdictLabel = {
	safe: "No fraud signals",
	suspicious: "Suspicious",
	fraud: "Likely scam",
	unknown: "Not enough information"
};
//#endregion
export { useScans as a, useSafetySummary as i, useMarkNotificationRead as n, verdictLabel as o, useNotifications as r, relativeTime as t };
