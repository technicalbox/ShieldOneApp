import "../_libs/firebase.mjs";
import { a as orderBy, d as collection, i as limit, l as where, n as getDoc, o as query, p as doc, r as getDocs } from "../_libs/@firebase/firestore+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@react-three/drei+[...].mjs";
import { n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { n as Route, u as db } from "./router-D3Sp_5TL.mjs";
import { R as ArrowLeft, S as GitCommitHorizontal, l as ShieldAlert, z as Activity } from "../_libs/lucide-react.mjs";
import { t as Reveal } from "./reveal-BsKBjyoS.mjs";
import { t as Action } from "./action-DtxqfWCY.mjs";
import { t as Skeleton } from "./skeleton-D9W9wFsj.mjs";
import { t as ReportCard } from "./report-card-DImqIVur.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/intelligence.entity._entityId-ChfCIVW4.js
var import_jsx_runtime = require_jsx_runtime();
function EntityDetailPage() {
	const { entityId } = Route.useParams();
	const { data, isLoading } = useQuery({
		queryKey: [
			"intelligence",
			"entity",
			entityId
		],
		queryFn: async () => {
			const entityRef = doc(db, "entities", entityId);
			const entitySnap = await getDoc(entityRef);
			if (!entitySnap.exists()) throw new Error("Entity not found.");
			const entity = {
				id: entitySnap.id,
				...entitySnap.data()
			};
			const reportsRef = collection(db, "reports");
			const rQ = query(reportsRef, where("status", "==", "verified"), orderBy("created_at", "desc"), limit(100));
			const allReports = (await getDocs(rQ)).docs.map((d) => ({
				id: d.id,
				...d.data()
			}));
			const entityVal = entity.entity_value?.toLowerCase() || "";
			return {
				entity,
				reports: allReports.filter((r) => {
					const desc = (r.description || "").toLowerCase();
					const title = (r.title || "").toLowerCase();
					return desc.includes(entityVal) || title.includes(entityVal);
				}).slice(0, 10)
			};
		}
	});
	if (isLoading) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "grain relative min-h-[100svh] bg-deep pb-24 pt-24",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mx-auto max-w-[48rem] px-6",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-12 w-3/4 rounded-xl bg-surface/20" })
		})
	});
	if (!data?.entity) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "grain relative flex min-h-[100svh] items-center justify-center bg-deep",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "text-center",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldAlert, { className: "mx-auto size-12 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-4 text-xl font-medium text-foreground",
				children: "Entity not found"
			})]
		})
	});
	const { entity, reports } = data;
	const riskColor = entity.risk_score >= 70 ? "text-danger" : entity.risk_score >= 30 ? "text-warning" : "text-safe";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "grain relative min-h-[100svh] bg-deep pb-24 pt-12",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative z-10 mx-auto w-full max-w-[48rem] px-6 md:px-10",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Action, {
					variant: "ghost",
					size: "sm",
					className: "-ml-4 mb-8 gap-2 text-muted-foreground",
					asChild: true,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Action.Link, {
						to: "/intelligence/search",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "size-4" }), "Back to Search"]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Reveal, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "inline-flex items-center rounded-full border border-hairline bg-surface/40 px-3 py-1 text-sm font-medium uppercase tracking-wider text-muted-foreground",
							children: entity.entity_type
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: `inline-flex items-center rounded-full bg-surface-raised px-3 py-1 text-sm font-medium uppercase tracking-wider ${riskColor}`,
							children: [
								"Risk Score: ",
								entity.risk_score,
								"/100"
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "mt-6 break-all font-mono text-2xl font-medium tracking-tight text-foreground md:text-4xl",
						children: entity.entity_value
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-6 flex flex-wrap gap-6 text-sm text-muted-foreground",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Activity, { className: "size-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								"Seen in ",
								entity.report_count,
								" reports"
							] })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GitCommitHorizontal, { className: "size-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["First seen ", new Intl.DateTimeFormat("en-US", {
								month: "short",
								day: "numeric",
								year: "numeric"
							}).format(new Date(entity.first_seen))] })]
						})]
					})
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reveal, {
					delay: .1,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-12",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "mb-6 text-lg font-medium text-foreground",
							children: "Related Reports"
						}), reports.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "rounded-2xl border border-hairline bg-surface/10 p-8 text-center text-sm text-muted-foreground",
							children: "No verified reports currently linked to this entity."
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-col gap-4",
							children: reports.map((report) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReportCard, { report }, report.id))
						})]
					})
				})
			]
		})
	});
}
//#endregion
export { EntityDetailPage as component };
