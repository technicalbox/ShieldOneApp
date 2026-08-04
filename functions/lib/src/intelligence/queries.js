"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.intelligenceKeys = void 0;
exports.useThreatReports = useThreatReports;
exports.useMyReports = useMyReports;
exports.useThreatReport = useThreatReport;
exports.useTrendingThreats = useTrendingThreats;
exports.useSubmitReport = useSubmitReport;
exports.useVoteReport = useVoteReport;
exports.useGraphData = useGraphData;
const react_query_1 = require("@tanstack/react-query");
const firestore_1 = require("firebase/firestore");
const client_1 = require("@/lib/firebase/client");
exports.intelligenceKeys = {
    all: ["intelligence"],
    reports: () => [...exports.intelligenceKeys.all, "reports"],
    report: (id) => [...exports.intelligenceKeys.reports(), id],
    myReports: () => [...exports.intelligenceKeys.reports(), "me"],
    trending: () => [...exports.intelligenceKeys.all, "trending"],
    entities: () => [...exports.intelligenceKeys.all, "entities"],
    entity: (id) => [...exports.intelligenceKeys.entities(), id],
    entityLookup: (type, value) => [...exports.intelligenceKeys.entities(), "lookup", type, value],
    graph: (entityId) => [...exports.intelligenceKeys.all, "graph", entityId],
    votes: (reportId) => [...exports.intelligenceKeys.all, "votes", reportId],
};
function useThreatReports(filters) {
    return (0, react_query_1.useQuery)({
        queryKey: [...exports.intelligenceKeys.reports(), filters],
        queryFn: async () => {
            const reportsRef = (0, firestore_1.collection)(client_1.db, "reports");
            const constraints = [(0, firestore_1.orderBy)("created_at", "desc")];
            if (filters === null || filters === void 0 ? void 0 : filters.status)
                constraints.push((0, firestore_1.where)("status", "==", filters.status));
            if (filters === null || filters === void 0 ? void 0 : filters.scam_type)
                constraints.push((0, firestore_1.where)("scam_type", "==", filters.scam_type));
            const q = (0, firestore_1.query)(reportsRef, ...constraints);
            const snapshot = await (0, firestore_1.getDocs)(q);
            return snapshot.docs.map((d) => (Object.assign({ id: d.id }, d.data())));
        },
    });
}
function useMyReports(userId) {
    return (0, react_query_1.useQuery)({
        queryKey: exports.intelligenceKeys.myReports(),
        queryFn: async () => {
            if (!userId)
                return [];
            const reportsRef = (0, firestore_1.collection)(client_1.db, "reports");
            const q = (0, firestore_1.query)(reportsRef, (0, firestore_1.where)("reporter_id", "==", userId), (0, firestore_1.orderBy)("created_at", "desc"));
            const snapshot = await (0, firestore_1.getDocs)(q);
            return snapshot.docs.map((d) => (Object.assign({ id: d.id }, d.data())));
        },
        enabled: !!userId,
    });
}
function useThreatReport(id) {
    return (0, react_query_1.useQuery)({
        queryKey: exports.intelligenceKeys.report(id),
        queryFn: async () => {
            const docRef = (0, firestore_1.doc)(client_1.db, "reports", id);
            const docSnap = await (0, firestore_1.getDoc)(docRef);
            if (!docSnap.exists())
                throw new Error("Report not found");
            return Object.assign({ id: docSnap.id }, docSnap.data());
        },
        enabled: !!id,
    });
}
function useTrendingThreats() {
    return (0, react_query_1.useQuery)({
        queryKey: exports.intelligenceKeys.trending(),
        queryFn: async () => {
            const ref = (0, firestore_1.collection)(client_1.db, "campaigns");
            const q = (0, firestore_1.query)(ref, (0, firestore_1.where)("active", "==", true), (0, firestore_1.orderBy)("report_count", "desc"), (0, firestore_1.limit)(10));
            const snapshot = await (0, firestore_1.getDocs)(q);
            return snapshot.docs.map((d) => (Object.assign({ id: d.id }, d.data())));
        },
    });
}
function useSubmitReport() {
    const queryClient = (0, react_query_1.useQueryClient)();
    return (0, react_query_1.useMutation)({
        mutationFn: async (input) => {
            const reportsRef = (0, firestore_1.collection)(client_1.db, "reports");
            const docRef = await (0, firestore_1.addDoc)(reportsRef, Object.assign(Object.assign({}, input), { created_at: new Date().toISOString(), status: "pending", upvotes: 0, downvotes: 0 }));
            const snap = await (0, firestore_1.getDoc)(docRef);
            return Object.assign({ id: snap.id }, snap.data());
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: exports.intelligenceKeys.reports() });
        },
    });
}
function useVoteReport() {
    const queryClient = (0, react_query_1.useQueryClient)();
    return (0, react_query_1.useMutation)({
        mutationFn: async ({ reportId, userId, voteType, }) => {
            // Store the vote as a doc keyed by `${reportId}_${userId}` for upsert behaviour
            const voteRef = (0, firestore_1.doc)(client_1.db, "report_votes", `${reportId}_${userId}`);
            await (0, firestore_1.setDoc)(voteRef, {
                report_id: reportId,
                user_id: userId,
                vote_type: voteType,
                updated_at: new Date().toISOString(),
            });
        },
        onSuccess: (_, { reportId }) => {
            queryClient.invalidateQueries({ queryKey: exports.intelligenceKeys.votes(reportId) });
            queryClient.invalidateQueries({ queryKey: exports.intelligenceKeys.report(reportId) });
        },
    });
}
function useGraphData() {
    return (0, react_query_1.useQuery)({
        queryKey: exports.intelligenceKeys.all,
        queryFn: async () => {
            // 1. Fetch top 50 entities
            const entitiesRef = (0, firestore_1.collection)(client_1.db, "entities");
            const eQ = (0, firestore_1.query)(entitiesRef, (0, firestore_1.orderBy)("risk_score", "desc"), (0, firestore_1.limit)(50));
            const eSnap = await (0, firestore_1.getDocs)(eQ);
            const entities = eSnap.docs.map((d) => (Object.assign({ id: d.id }, d.data())));
            // 2. Fetch recent verified reports
            const reportsRef = (0, firestore_1.collection)(client_1.db, "reports");
            const rQ = (0, firestore_1.query)(reportsRef, (0, firestore_1.where)("status", "==", "verified"), (0, firestore_1.orderBy)("created_at", "desc"), (0, firestore_1.limit)(30));
            const rSnap = await (0, firestore_1.getDocs)(rQ);
            const reports = rSnap.docs.map((d) => (Object.assign({ id: d.id }, d.data())));
            const nodes = [];
            const links = [];
            entities.forEach((e) => {
                nodes.push({ id: `entity_${e.id}`, type: "entity", label: e.normalized_value, risk_score: e.risk_score });
            });
            reports.forEach((r) => {
                nodes.push({ id: `report_${r.id}`, type: "report", label: r.title, risk_score: r.scam_type === 'other' ? 50 : 80 });
                const desc = (r.description || "").toLowerCase();
                entities.forEach((e) => {
                    if (desc.includes(e.normalized_value.toLowerCase())) {
                        links.push({ source: `report_${r.id}`, target: `entity_${e.id}`, type: "mentions" });
                    }
                });
            });
            return { nodes, links };
        },
    });
}
//# sourceMappingURL=queries.js.map