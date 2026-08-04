import { o as __toESM } from "../_runtime.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@react-three/drei+[...].mjs";
import { T as CircleQuestionMark, c as ShieldCheck, i as TriangleAlert, v as ListChecks } from "../_libs/lucide-react.mjs";
import { r as SignalTag } from "./surfaces-avIefNqQ.mjs";
import { i as verdictTone, n as confidenceBand, r as severityTone } from "./types-DY3RdHPq.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/scan-result-pzbomQqb.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var highlightTone = {
	info: "bg-unknown/15 decoration-unknown/60 text-foreground",
	low: "bg-unknown/20 decoration-unknown/70 text-foreground",
	medium: "bg-caution/20 decoration-caution/70 text-foreground",
	high: "bg-danger/20 decoration-danger/70 text-foreground",
	critical: "bg-danger/30 decoration-danger text-foreground"
};
/** Builds non-overlapping highlight segments from verbatim model quotes. */
function buildSegments(text, evidence) {
	const lower = text.toLowerCase();
	const ranges = [];
	evidence.forEach((item) => {
		const needle = item.quote.trim().toLowerCase();
		if (!needle) return;
		let from = 0;
		for (;;) {
			const at = lower.indexOf(needle, from);
			if (at === -1) break;
			const end = at + needle.length;
			if (!ranges.some((r) => at < r.end && end > r.start)) ranges.push({
				start: at,
				end,
				item
			});
			from = end;
			break;
		}
	});
	ranges.sort((a, b) => a.start - b.start);
	const segments = [];
	let cursor = 0;
	ranges.forEach((range, i) => {
		if (range.start > cursor) segments.push({
			text: text.slice(cursor, range.start),
			item: null,
			index: -1
		});
		segments.push({
			text: text.slice(range.start, range.end),
			item: range.item,
			index: i
		});
		cursor = range.end;
	});
	if (cursor < text.length) segments.push({
		text: text.slice(cursor),
		item: null,
		index: -1
	});
	return segments;
}
/**
* The original message with the model's evidence highlighted inline.
* Hover and keyboard focus both reveal the tactic; the full list below the
* message carries the same information for touch and screen readers.
*/
function EvidenceText({ text, evidence, activeIndex, onActiveChange }) {
	const segments = (0, import_react.useMemo)(() => buildSegments(text, evidence), [text, evidence]);
	const [openIndex, setOpenIndex] = (0, import_react.useState)(null);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "whitespace-pre-wrap break-words text-[0.9375rem] leading-[1.85] text-foreground/90",
		children: segments.map((segment, i) => {
			if (!segment.item) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: segment.text }, i);
			const active = activeIndex === segment.index || openIndex === segment.index;
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				"aria-describedby": `evidence-${segment.index}`,
				onMouseEnter: () => onActiveChange(segment.index),
				onMouseLeave: () => onActiveChange(null),
				onFocus: () => onActiveChange(segment.index),
				onBlur: () => onActiveChange(null),
				onClick: () => setOpenIndex((prev) => prev === segment.index ? null : segment.index),
				className: cn("relative -mx-0.5 rounded-[4px] px-0.5 text-left underline decoration-dotted decoration-2 underline-offset-[5px] transition-colors duration-200", highlightTone[segment.item.severity], active && "ring-1 ring-signal/50"),
				children: [segment.text, active ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "pointer-events-none absolute -top-1 left-0 z-20 -translate-y-full whitespace-nowrap rounded-lg border border-hairline bg-surface-raised px-2.5 py-1 font-mono text-[0.625rem] uppercase tracking-[0.14em] text-foreground shadow-[var(--shadow-lifted)]",
					children: segment.item.tactic
				}) : null]
			}, i);
		})
	});
}
var kindCopy = {
	confirmed: {
		label: "Confirmed",
		hint: "Objectively present in the content"
	},
	suspicious: {
		label: "Suspicious",
		hint: "A pattern that needs context"
	},
	missing: {
		label: "Missing info",
		hint: "Something we could not establish"
	}
};
var verdictIcon = {
	safe: ShieldCheck,
	suspicious: TriangleAlert,
	fraud: TriangleAlert,
	unknown: CircleQuestionMark
};
/**
* The explainability schema, rendered.
* Verdict · Confidence · Summary · Evidence · Reasoning · Recommendation · Limitations
*/
function ScanResult({ report }) {
	const [activeIndex, setActiveIndex] = (0, import_react.useState)(null);
	const band = confidenceBand(report.confidence);
	const tone = verdictTone[report.verdict];
	const Icon = verdictIcon[report.verdict];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"aria-labelledby": "verdict-heading",
				className: "glass rounded-2xl p-6 md:p-8",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-start justify-between gap-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-start gap-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: cn("flex size-11 shrink-0 items-center justify-center rounded-xl border", tone === "safe" && "border-safe/30 bg-safe/10 text-safe", tone === "caution" && "border-caution/30 bg-caution/10 text-caution", tone === "danger" && "border-danger/30 bg-danger/10 text-danger", tone === "unknown" && "border-unknown/30 bg-unknown/10 text-unknown"),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
									className: "size-5",
									"aria-hidden": true
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "label-mono",
								children: "Verdict"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								id: "verdict-heading",
								className: "mt-1 font-display text-2xl font-medium tracking-tight text-foreground md:text-3xl",
								children: report.verdictLabel
							})] })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SignalTag, {
							tone,
							children: report.verdict
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-7",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-baseline justify-between gap-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "label-mono",
									children: "Confidence"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "font-mono text-sm text-foreground",
									children: [report.confidence, "%"]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-2 h-1.5 w-full overflow-hidden rounded-pill bg-surface-raised",
								role: "img",
								"aria-label": `${report.confidence} percent confidence — ${band.label}`,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: cn("h-full rounded-pill transition-[width] duration-700 ease-out", tone === "safe" && "bg-safe", tone === "caution" && "bg-caution", tone === "danger" && "bg-danger", tone === "unknown" && "bg-unknown"),
									style: { width: `${Math.max(report.confidence, 3)}%` }
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-2 text-xs leading-relaxed text-muted-foreground",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-foreground/80",
										children: [band.label, "."]
									}),
									" ",
									band.note
								]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-6 border-t border-hairline pt-6 text-[0.9375rem] leading-relaxed text-foreground/90",
						children: report.summary
					})
				]
			}),
			report.inputText ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"aria-labelledby": "evidence-heading",
				className: "glass rounded-2xl p-6 md:p-8",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "label-mono",
						children: "Evidence"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "evidence-heading",
						className: "mt-1 font-display text-xl font-medium tracking-tight text-foreground",
						children: "What the message actually says"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-5 rounded-xl border border-hairline bg-surface/40 p-5",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EvidenceText, {
							text: report.inputText,
							evidence: report.evidence,
							activeIndex,
							onActiveChange: setActiveIndex
						})
					}),
					report.evidence.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-5 flex flex-col gap-3",
						children: report.evidence.map((item, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							id: `evidence-${i}`,
							onMouseEnter: () => setActiveIndex(i),
							onMouseLeave: () => setActiveIndex(null),
							className: cn("rounded-xl border border-hairline bg-surface/30 p-4 transition-colors duration-200", activeIndex === i && "border-signal/40 bg-surface/60"),
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SignalTag, {
										tone: severityTone[item.severity],
										children: item.tactic
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-mono text-[0.625rem] uppercase tracking-[0.14em] text-muted-foreground",
										children: kindCopy[item.kind].label
									})]
								}),
								item.quote ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-3 font-mono text-xs text-foreground/80",
									children: [
										"“",
										item.quote,
										"”"
									]
								}) : null,
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 text-sm leading-relaxed text-muted-foreground",
									children: item.explanation
								})
							]
						}, `${item.quote}-${i}`))
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-5 text-sm text-muted-foreground",
						children: "No specific phrases stood out. That is not the same as being safe — it only means nothing in the wording matched a known tactic."
					})
				]
			}) : null,
			report.reasoning.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"aria-labelledby": "reasoning-heading",
				className: "glass rounded-2xl p-6 md:p-8",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "label-mono",
						children: "Reasoning"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "reasoning-heading",
						className: "mt-1 font-display text-xl font-medium tracking-tight text-foreground",
						children: "How ShieldOne got here"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
						className: "mt-5 flex flex-col gap-4",
						children: report.reasoning.map((step, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex gap-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "mt-0.5 font-mono text-[0.625rem] tracking-[0.14em] text-signal",
								children: String(i + 1).padStart(2, "0")
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm font-medium text-foreground",
								children: step.step
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-sm leading-relaxed text-muted-foreground",
								children: step.detail
							})] })]
						}, i))
					})
				]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-1 gap-6 lg:grid-cols-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					"aria-labelledby": "rec-heading",
					className: "glass rounded-2xl p-6 md:p-8",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ListChecks, {
							className: "size-5 text-signal",
							"aria-hidden": true
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "rec-heading",
							className: "font-display text-xl font-medium tracking-tight text-foreground",
							children: "What to do"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-5 flex flex-col gap-3",
						children: report.recommendation.map((item, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex gap-3 text-sm leading-relaxed text-foreground/90",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": true,
								className: "mt-2 size-1.5 shrink-0 rounded-full bg-signal"
							}), item]
						}, i))
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					"aria-labelledby": "lim-heading",
					className: "glass rounded-2xl p-6 md:p-8",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleQuestionMark, {
								className: "size-5 text-unknown",
								"aria-hidden": true
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								id: "lim-heading",
								className: "font-display text-xl font-medium tracking-tight text-foreground",
								children: "What we could not know"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-5 flex flex-col gap-3",
							children: report.limitations.map((item, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "flex gap-3 text-sm leading-relaxed text-muted-foreground",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									"aria-hidden": true,
									className: "mt-2 size-1.5 shrink-0 rounded-full bg-unknown/70"
								}), item]
							}, i))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-5 border-t border-hairline pt-4 text-xs leading-relaxed text-muted-foreground/80",
							children: "ShieldOne gives you an informed judgement, never a guarantee. When money or credentials are involved, verify through a channel you already trust."
						})
					]
				})]
			})
		]
	});
}
//#endregion
export { ScanResult as t };
