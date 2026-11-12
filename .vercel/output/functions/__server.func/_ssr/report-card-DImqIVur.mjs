import { h as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@react-three/drei+[...].mjs";
import { k as CircleCheck, o as ThumbsUp, s as ThumbsDown } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/report-card-DImqIVur.js
var import_jsx_runtime = require_jsx_runtime();
function getRelativeTime(dateString) {
	const date = new Date(dateString);
	const diffInSeconds = Math.floor(((/* @__PURE__ */ new Date()).getTime() - date.getTime()) / 1e3);
	if (diffInSeconds < 60) return "just now";
	const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
	if (diffInSeconds < 3600) return rtf.format(-Math.floor(diffInSeconds / 60), "minute");
	if (diffInSeconds < 86400) return rtf.format(-Math.floor(diffInSeconds / 3600), "hour");
	if (diffInSeconds < 2592e3) return rtf.format(-Math.floor(diffInSeconds / 86400), "day");
	if (diffInSeconds < 31536e3) return rtf.format(-Math.floor(diffInSeconds / 2592e3), "month");
	return rtf.format(-Math.floor(diffInSeconds / 31536e3), "year");
}
function ReportCard({ report }) {
	const timeAgo = getRelativeTime(report.created_at);
	const reporterName = report.profiles?.display_name || "Anonymous User";
	const hasIndicators = report.phone_numbers.length > 0 || report.urls.length > 0 || report.email_addresses.length > 0 || report.bank_accounts.length > 0 || report.upi_ids.length > 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
		to: `/intelligence/${report.id}`,
		className: "group block rounded-2xl border border-hairline bg-surface/20 p-5 transition-colors hover:border-signal/30 hover:bg-surface/40",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex items-start justify-between gap-4",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "inline-flex items-center rounded-full bg-signal/10 px-2 py-0.5 text-xs font-medium text-signal",
							children: report.scam_type.replace(/_/g, " ")
						}),
						report.status === "verified" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "inline-flex items-center gap-1 rounded-full bg-safe/10 px-2 py-0.5 text-xs font-medium text-safe",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "size-3" }), "Verified"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs text-muted-foreground",
							children: timeAgo
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "mt-3 text-lg font-medium text-foreground group-hover:text-signal transition-colors",
					children: report.title
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground",
					children: report.description
				})
			] })
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-hairline/50 pt-4",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-4 text-xs text-muted-foreground",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-1.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex items-center justify-center size-5 rounded-full bg-surface-raised border border-hairline text-[8px] uppercase",
						children: reporterName.slice(0, 2)
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: reporterName })]
				}), hasIndicators && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-1.5 border-l border-hairline/50 pl-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "inline-block size-1.5 rounded-full bg-danger/50" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Contains indicators" })]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-3 text-xs font-medium text-muted-foreground",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-1 hover:text-safe transition-colors",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ThumbsUp, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: report.upvotes })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-1 hover:text-danger transition-colors",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ThumbsDown, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: report.downvotes })]
				})]
			})]
		})]
	});
}
//#endregion
export { ReportCard as t };
