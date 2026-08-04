import { t as cn } from "./utils-C_uf36nf.mjs";
import { y as require_jsx_runtime } from "../_libs/@react-three/drei+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/surfaces-avIefNqQ.js
var import_jsx_runtime = require_jsx_runtime();
/** The one glass surface in the system. Never restyle it locally. */
function GlassPanel({ className, children, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: cn("glass rounded-2xl", className),
		...props,
		children
	});
}
function Eyebrow({ className, children, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
		className: cn("label-mono flex items-center gap-2", className),
		...props,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			"aria-hidden": true,
			className: "inline-block h-px w-6 bg-signal/60"
		}), children]
	});
}
var toneClass = {
	safe: "text-safe border-safe/30 bg-safe/10",
	caution: "text-caution border-caution/30 bg-caution/10",
	danger: "text-danger border-danger/30 bg-danger/10",
	unknown: "text-unknown border-unknown/30 bg-unknown/10"
};
function SignalTag({ tone = "unknown", className, children, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: cn("inline-flex items-center gap-2 rounded-pill border px-3 py-1 font-mono text-[0.6875rem] uppercase tracking-[0.14em]", toneClass[tone], className),
		...props,
		children
	});
}
//#endregion
export { GlassPanel as n, SignalTag as r, Eyebrow as t };
