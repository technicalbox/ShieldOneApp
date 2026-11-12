import { h as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@react-three/drei+[...].mjs";
import { a as TrendingUp, d as Search, l as ShieldAlert, m as Plus } from "../_libs/lucide-react.mjs";
import { t as Reveal } from "./reveal-BsKBjyoS.mjs";
import { a as useTrendingThreats, i as useThreatReports } from "./queries-WHmA5EQY.mjs";
import { t as Action } from "./action-BWPlMupC.mjs";
import { t as Skeleton } from "./skeleton-D9W9wFsj.mjs";
import { t as ReportCard } from "./report-card-DImqIVur.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/intelligence-BhBqbZZd.js
var import_jsx_runtime = require_jsx_runtime();
function getSeverityColor(severity) {
	switch (severity) {
		case "critical": return "text-danger bg-danger/10 border-danger/20";
		case "high": return "text-warning bg-warning/10 border-warning/20";
		case "medium": return "text-caution bg-caution/10 border-caution/20";
		default: return "text-signal bg-signal/10 border-signal/20";
	}
}
function TrendingFeed({ items }) {
	if (items.length === 0) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "rounded-xl border border-hairline bg-surface/10 px-4 py-8 text-center text-sm text-muted-foreground",
		children: "No active trending threats."
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex flex-col gap-3",
		children: items.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
			to: `/intelligence/search?q=${item.scam_type}`,
			className: "group flex flex-col gap-2 rounded-xl border border-hairline bg-surface/20 p-4 transition-colors hover:border-signal/30 hover:bg-surface/40",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: `inline-flex items-center rounded-md border px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider ${getSeverityColor(item.severity)}`,
						children: [item.severity, " Risk"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-[10px] text-muted-foreground uppercase tracking-wider",
						children: [item.report_count, " Reports"]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
					className: "text-sm font-medium text-foreground group-hover:text-signal transition-colors",
					children: item.title
				}),
				item.affected_region && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-xs text-muted-foreground",
					children: ["Targeting: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-foreground/80",
						children: item.affected_region
					})]
				})
			]
		}, item.id))
	});
}
function IntelligenceHub() {
	const { data: reports, isLoading: reportsLoading } = useThreatReports({ status: "verified" });
	const { data: trending, isLoading: trendingLoading } = useTrendingThreats();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "grain relative min-h-[100svh] bg-deep pb-24",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative z-10 mx-auto w-full max-w-[64rem] px-6 py-12 md:px-10 md:py-16",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reveal, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-display text-4xl font-medium leading-[1.05] tracking-tight text-foreground md:text-5xl",
					children: "Threat Intelligence"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-4 max-w-[42ch] text-base text-muted-foreground",
					children: "Verified community reports and global scam trends. Learn what's happening before it targets you."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex w-full flex-col gap-3 sm:w-auto sm:flex-row",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Action, {
						variant: "outline",
						size: "md",
						className: "gap-2",
						asChild: true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/intelligence/search",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {
								className: "size-4",
								"aria-hidden": true
							}), "Search Database"]
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Action, {
						variant: "signal",
						size: "md",
						className: "gap-2",
						asChild: true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/intelligence/report",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {
								className: "size-4",
								"aria-hidden": true
							}), "Report a Scam"]
						})
					})]
				})]
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-16 grid grid-cols-1 gap-10 lg:grid-cols-12",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "lg:col-span-8",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reveal, {
						delay: .05,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 border-b border-hairline pb-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldAlert, {
								className: "size-5 text-signal",
								"aria-hidden": true
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-lg font-medium text-foreground",
								children: "Recent Verified Reports"
							})]
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-6 flex flex-col gap-4",
						children: reportsLoading ? Array.from({ length: 3 }).map((_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-32 w-full rounded-2xl bg-surface/20" }, i)) : reports && reports.length > 0 ? reports.map((report, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reveal, {
							delay: .1 + i * .05,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReportCard, { report })
						}, report.id)) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reveal, {
							delay: .1,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "rounded-2xl border border-hairline bg-surface/10 p-8 text-center",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-muted-foreground",
									children: "No recent verified reports."
								})
							})
						})
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "lg:col-span-4",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reveal, {
						delay: .1,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl border border-hairline bg-surface/20 p-6",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 pb-6",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrendingUp, {
									className: "size-5 text-caution",
									"aria-hidden": true
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "text-base font-medium text-foreground",
									children: "Trending Threats"
								})]
							}), trendingLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex flex-col gap-4",
								children: Array.from({ length: 4 }).map((_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-16 w-full rounded-xl bg-surface/40" }, i))
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrendingFeed, { items: trending })]
						})
					})
				})]
			})]
		})
	});
}
//#endregion
export { IntelligenceHub as component };
