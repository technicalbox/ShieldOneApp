import { o as __toESM } from "../_runtime.mjs";
import "../_libs/firebase.mjs";
import { a as orderBy, d as collection, i as limit, l as where, o as query, r as getDocs } from "../_libs/@firebase/firestore+[...].mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { g as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@react-three/drei+[...].mjs";
import { n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { i as Route$2, u as db } from "./router-DUp5wjE5.mjs";
import { R as ArrowLeft, d as Search, l as ShieldAlert } from "../_libs/lucide-react.mjs";
import { t as Reveal } from "./reveal-BsKBjyoS.mjs";
import { t as Action } from "./action-DtxqfWCY.mjs";
import { t as ReportCard } from "./report-card-DImqIVur.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/intelligence.search-DqdU-N_h.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function SearchInput({ initialQuery = "", onSearch }) {
	const [query, setQuery] = (0, import_react.useState)(initialQuery);
	const handleSubmit = (e) => {
		e.preventDefault();
		if (query.trim()) onSearch(query.trim());
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		onSubmit: handleSubmit,
		className: "relative flex w-full items-center",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-4 size-5 text-muted-foreground" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				type: "search",
				value: query,
				onChange: (e) => setQuery(e.target.value),
				placeholder: "Search by phone, URL, email, or scam type...",
				className: "h-14 w-full rounded-2xl border border-hairline bg-surface/40 py-3 pl-12 pr-4 text-base text-foreground placeholder:text-muted-foreground focus:border-signal/40 focus:outline-none"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "submit",
				className: "absolute right-2 rounded-xl bg-signal/10 px-4 py-2 text-sm font-medium text-signal hover:bg-signal/20 transition-colors",
				children: "Search"
			})
		]
	});
}
function SearchPage() {
	const navigate = useNavigate();
	const { q } = Route$2.useSearch();
	const query$1 = q || "";
	const handleSearch = (newQuery) => {
		navigate({
			to: "/intelligence/search",
			search: { q: newQuery }
		});
	};
	const { data: results, isLoading } = useQuery({
		queryKey: [
			"intelligence",
			"search",
			query$1
		],
		queryFn: async () => {
			if (!query$1) return {
				reports: [],
				entities: []
			};
			const lowerQuery = query$1.toLowerCase();
			const entitiesRef = collection(db, "entities");
			const eQ = query(entitiesRef, orderBy("risk_score", "desc"), limit(100));
			const entities = (await getDocs(eQ)).docs.map((d) => ({
				id: d.id,
				...d.data()
			})).filter((e) => (e.normalized_value || "").toLowerCase().includes(lowerQuery)).slice(0, 10);
			const reportsRef = collection(db, "reports");
			const rQ = query(reportsRef, where("status", "==", "verified"), orderBy("created_at", "desc"), limit(100));
			return {
				reports: (await getDocs(rQ)).docs.map((d) => ({
					id: d.id,
					...d.data()
				})).filter((r) => (r.title || "").toLowerCase().includes(lowerQuery) || (r.description || "").toLowerCase().includes(lowerQuery) || (r.scam_type || "").toLowerCase().includes(lowerQuery)).slice(0, 20),
				entities
			};
		},
		enabled: query$1.length > 2
	});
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
						to: "/intelligence",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "size-4" }), "Back to Hub"]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reveal, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col gap-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-display text-3xl font-medium tracking-tight text-foreground md:text-4xl",
						children: "Search Database"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SearchInput, {
						initialQuery: query$1,
						onSearch: handleSearch
					})]
				}) }),
				query$1.length > 2 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-12",
					children: isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex items-center justify-center py-20",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "size-8 animate-spin rounded-full border-2 border-signal border-t-transparent" })
					}) : results?.reports.length === 0 && results?.entities.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reveal, {
						delay: .1,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-3xl border border-hairline bg-surface/20 p-12 text-center",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldAlert, { className: "mx-auto size-10 text-muted-foreground" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "mt-4 text-lg font-medium text-foreground",
									children: "No matches found"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-2 text-sm text-muted-foreground",
									children: [
										"We couldn't find any verified reports or entities matching \"",
										query$1,
										"\"."
									]
								})
							]
						})
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col gap-10",
						children: [results?.entities && results.entities.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Reveal, {
							delay: .1,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "mb-4 text-lg font-medium text-foreground",
								children: "Threat Entities"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid gap-4 sm:grid-cols-2",
								children: results.entities.map((entity) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Action.Link, {
									to: `/intelligence/entity/${entity.id}`,
									className: "flex flex-col gap-2 rounded-xl border border-hairline bg-surface/20 p-4 transition-colors hover:border-signal/40 hover:bg-surface/40",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[10px] font-medium uppercase tracking-wider text-muted-foreground",
											children: entity.entity_type
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: `text-[10px] font-medium uppercase tracking-wider ${entity.risk_score > 70 ? "text-danger" : entity.risk_score > 30 ? "text-warning" : "text-safe"}`,
											children: ["Risk: ", entity.risk_score]
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-mono text-sm text-foreground break-all",
										children: entity.entity_value
									})]
								}, entity.id))
							})]
						}), results?.reports && results.reports.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Reveal, {
							delay: .2,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "mb-4 text-lg font-medium text-foreground",
								children: "Community Reports"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex flex-col gap-4",
								children: results.reports.map((report) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReportCard, { report }, report.id))
							})]
						})]
					})
				})
			]
		})
	});
}
//#endregion
export { SearchPage as component };
