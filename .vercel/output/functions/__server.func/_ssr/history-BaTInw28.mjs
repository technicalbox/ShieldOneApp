import { o as __toESM } from "../_runtime.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { h as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@react-three/drei+[...].mjs";
import { a as useScans, o as verdictLabel, t as relativeTime } from "./queries-DnTEPjSd.mjs";
import { d as Search, x as History } from "../_libs/lucide-react.mjs";
import { t as Reveal } from "./reveal-BsKBjyoS.mjs";
import { r as SignalTag, t as Eyebrow } from "./surfaces-avIefNqQ.mjs";
import { t as Action } from "./action-DtxqfWCY.mjs";
import { i as verdictTone } from "./types-DY3RdHPq.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/history-BaTInw28.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var FILTERS = [
	{
		id: "all",
		label: "All"
	},
	{
		id: "safe",
		label: "Safe"
	},
	{
		id: "suspicious",
		label: "Suspicious"
	},
	{
		id: "fraud",
		label: "Dangerous"
	}
];
function HistoryPage() {
	const { data: scans, isPending } = useScans();
	const [filter, setFilter] = (0, import_react.useState)("all");
	const [query, setQuery] = (0, import_react.useState)("");
	const all = scans ?? [];
	const needle = query.trim().toLowerCase();
	const rows = all.filter((scan) => {
		if (filter !== "all" && scan.verdict !== filter) return false;
		if (!needle) return true;
		return `${scan.summary ?? ""} ${scan.input_preview ?? ""} ${scan.input_type}`.toLowerCase().includes(needle);
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "grain relative min-h-[100svh] bg-deep",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative z-10 mx-auto w-full max-w-[72rem] px-6 py-12 md:px-10 md:py-16",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Reveal, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eyebrow, {
						className: "mb-4",
						children: "History"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-display text-4xl font-medium leading-[1.05] tracking-tight text-foreground md:text-5xl",
						children: "Everything you have checked."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-4 max-w-[58ch] text-sm leading-relaxed text-muted-foreground",
						children: "Each entry keeps the verdict, the confidence, and the evidence behind it. Open any one to see the full reasoning again."
					})
				] }),
				all.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reveal, {
					delay: .08,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-10 flex flex-col gap-4 md:flex-row md:items-center md:justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							role: "tablist",
							"aria-label": "Filter by verdict",
							className: "flex flex-wrap gap-2",
							children: FILTERS.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								role: "tab",
								type: "button",
								"aria-selected": filter === f.id,
								onClick: () => setFilter(f.id),
								className: cn("rounded-pill border px-4 py-2 font-mono text-[0.6875rem] uppercase tracking-[0.14em] transition-colors duration-300", filter === f.id ? "border-signal/40 bg-signal/15 text-signal" : "border-hairline text-muted-foreground hover:text-foreground"),
								children: f.label
							}, f.id))
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative w-full md:max-w-xs",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {
									className: "pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground",
									"aria-hidden": true
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									htmlFor: "history-search",
									className: "sr-only",
									children: "Search your scans"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									id: "history-search",
									type: "search",
									value: query,
									onChange: (e) => setQuery(e.target.value),
									placeholder: "Search your scans…",
									className: "w-full rounded-pill border border-hairline bg-surface/40 py-2.5 pl-11 pr-4 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-signal/40 focus:outline-none"
								})
							]
						})]
					})
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-8",
					children: isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: "Loading your history…"
					}) : all.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reveal, {
						delay: .1,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "glass flex flex-col items-center gap-5 rounded-2xl py-16 text-center",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex size-14 items-center justify-center rounded-full bg-surface-raised",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(History, {
										className: "size-6 text-muted-foreground",
										"aria-hidden": true
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-display text-xl font-medium tracking-tight text-foreground",
									children: "Your history starts with one scan"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 max-w-[44ch] text-sm leading-relaxed text-muted-foreground",
									children: "Paste a message you are unsure about and ShieldOne keeps the verdict and the evidence here for you."
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center justify-center gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Action, {
										variant: "signal",
										size: "md",
										dot: true,
										asChild: true,
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
											to: "/scan",
											search: { mode: "text" },
											children: "Run your first scan"
										})
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Action, {
										variant: "glass",
										size: "md",
										asChild: true,
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
											to: "/demo",
											children: "See how it works"
										})
									})]
								})
							]
						})
					}) : rows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "glass rounded-2xl p-8 text-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-foreground",
							children: "Nothing matches that"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-xs text-muted-foreground",
							children: "Try a different filter or clear your search."
						})]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "flex flex-col gap-3",
						children: rows.map((scan) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/scan/$scanId",
							params: { scanId: scan.id },
							className: "glass flex flex-col gap-3 rounded-2xl p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-signal/30 md:p-6",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center justify-between gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SignalTag, {
									tone: verdictTone[scan.verdict],
									children: verdictLabel[scan.verdict]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-mono text-[0.625rem] uppercase tracking-[0.14em] text-muted-foreground/70",
									children: [
										scan.input_type,
										" · ",
										Math.round(Number(scan.confidence)),
										"% ·",
										" ",
										relativeTime(scan.created_at)
									]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "line-clamp-2 text-sm leading-relaxed text-foreground/85",
								children: scan.summary || scan.input_preview || "Scan result"
							})]
						}) }, scan.id))
					})
				})
			]
		})
	});
}
//#endregion
export { HistoryPage as component };
