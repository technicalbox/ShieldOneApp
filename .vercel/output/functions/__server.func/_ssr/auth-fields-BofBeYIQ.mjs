import { t as cn } from "./utils-C_uf36nf.mjs";
import { y as require_jsx_runtime } from "../_libs/@react-three/drei+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/auth-fields-BofBeYIQ.js
var import_jsx_runtime = require_jsx_runtime();
/** Input field styled in the ShieldOne design language. */
function AuthInput({ className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
		className: cn("w-full rounded-xl border border-border bg-surface/60 px-4 py-3 text-sm text-foreground", "placeholder:text-muted-foreground/70 transition-all duration-300", "focus:border-signal/50 focus:outline-none focus:ring-2 focus:ring-signal/20", className),
		...props
	});
}
function AuthLabel({ className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
		className: cn("label-mono mb-2 block text-foreground/70", className),
		...props
	});
}
function AuthFieldError({ children }) {
	if (!children) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "mt-2 text-xs leading-relaxed text-danger",
		children
	});
}
function AuthErrorCard({ message, dataSafe, nextStep }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		role: "alert",
		className: "rounded-xl border border-danger/30 bg-danger/10 px-4 py-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm font-medium text-danger",
				children: message
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1.5 text-xs leading-relaxed text-muted-foreground",
				children: dataSafe
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-xs leading-relaxed text-foreground/70",
				children: nextStep
			})
		]
	});
}
//#endregion
export { AuthLabel as i, AuthFieldError as n, AuthInput as r, AuthErrorCard as t };
