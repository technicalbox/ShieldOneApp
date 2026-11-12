import { t as cn } from "./utils-C_uf36nf.mjs";
import { y as require_jsx_runtime } from "../_libs/@react-three/drei+[...].mjs";
import { D as CircleMinus, M as ChevronRight, O as CircleDashed, P as Check, t as X, v as LoaderCircle } from "../_libs/lucide-react.mjs";
import { t as useReducedMotion } from "../_libs/framer-motion.mjs";
import { t as motion } from "../_libs/motion.mjs";
import { t as STAGE_ORDER } from "./types-DY3RdHPq.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/pipeline-view-BlqQQuMn.js
var import_jsx_runtime = require_jsx_runtime();
var statusIcon = {
	pending: CircleDashed,
	running: LoaderCircle,
	done: Check,
	skipped: CircleMinus,
	failed: X
};
var statusColor = {
	pending: "text-muted-foreground/50 border-hairline",
	running: "text-signal border-signal/50",
	done: "text-safe border-safe/40",
	skipped: "text-muted-foreground border-hairline",
	failed: "text-danger border-danger/50"
};
/**
* The pipeline the user watches while ShieldOne thinks.
* Every node shows the real artifact its stage produced — nothing is animated
* ahead of the work it represents.
*/
function PipelineView({ traces, running }) {
	const reduced = useReducedMotion();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		"aria-label": "Analysis pipeline",
		className: "glass rounded-2xl p-6 md:p-8",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-baseline justify-between gap-4",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "label-mono",
				children: "Pipeline"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-mono text-[0.625rem] uppercase tracking-[0.14em] text-muted-foreground",
				children: running ? "Running" : "Idle"
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
			className: "mt-6 flex flex-col",
			children: STAGE_ORDER.map((stage, i) => {
				const trace = traces[stage.id];
				const status = trace?.status ?? (running ? "pending" : "pending");
				const Icon = statusIcon[status];
				const isLast = i === STAGE_ORDER.length - 1;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "relative pl-11",
					children: [
						!isLast ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							"aria-hidden": true,
							className: cn("absolute left-[15px] top-8 h-[calc(100%-1rem)] w-px", status === "done" ? "bg-safe/30" : "bg-hairline")
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: cn("absolute left-0 top-1 flex size-8 items-center justify-center rounded-full border bg-surface/60 transition-colors duration-300", statusColor[status]),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
								"aria-hidden": true,
								className: cn("size-4", status === "running" && !reduced && "animate-spin")
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.div, {
							initial: reduced ? false : {
								opacity: 0,
								y: 6
							},
							animate: {
								opacity: 1,
								y: 0
							},
							transition: {
								duration: .4,
								ease: [
									.16,
									1,
									.3,
									1
								]
							},
							className: cn("pb-7", status === "pending" && "opacity-45"),
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-baseline gap-x-3 gap-y-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
											className: "text-sm font-medium text-foreground",
											children: stage.label
										}),
										trace && trace.durationMs > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "font-mono text-[0.625rem] uppercase tracking-[0.14em] text-muted-foreground/70",
											children: [trace.durationMs, "ms"]
										}) : null,
										status === "skipped" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-mono text-[0.625rem] uppercase tracking-[0.14em] text-muted-foreground/70",
											children: "Skipped"
										}) : null
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 text-xs leading-relaxed text-muted-foreground",
									children: trace?.headline ?? stage.description
								}),
								trace && trace.facts.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
									className: "mt-2 flex flex-col gap-1",
									children: trace.facts.slice(0, 5).map((fact, fi) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
										className: "flex items-start gap-1.5 text-xs leading-relaxed text-foreground/70",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
											className: "mt-0.5 size-3 shrink-0 text-signal/70",
											"aria-hidden": true
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: fact })]
									}, fi))
								}) : null
							]
						})
					]
				}, stage.id);
			})
		})]
	});
}
//#endregion
export { PipelineView as t };
