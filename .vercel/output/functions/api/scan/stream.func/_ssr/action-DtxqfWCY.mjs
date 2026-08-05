import { t as cva } from "../_libs/class-variance-authority+clsx.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { y as require_jsx_runtime } from "../_libs/@react-three/drei+[...].mjs";
import { t as Slot } from "../_libs/radix-ui__react-slot.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/action-DtxqfWCY.js
var import_jsx_runtime = require_jsx_runtime();
var actionVariants = cva("group relative inline-flex items-center gap-3 rounded-pill font-medium transition-all duration-300 ease-out-expo disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed", {
	variants: {
		variant: {
			signal: "bg-primary text-primary-foreground hover:bg-signal active:bg-signal-dim active:text-deep hover:shadow-[var(--shadow-signal)] hover:-translate-y-0.5",
			glass: "glass text-foreground hover:border-signal/40 hover:-translate-y-0.5",
			ghost: "text-muted-foreground hover:text-foreground"
		},
		size: {
			sm: "h-9 px-4 text-sm",
			md: "h-11 px-5 text-sm",
			lg: "h-14 px-7 text-base"
		}
	},
	defaultVariants: {
		variant: "signal",
		size: "md"
	}
});
function Action({ className, variant, size, asChild, dot, children, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(asChild ? Slot : "button", {
		className: cn(actionVariants({
			variant,
			size
		}), className),
		...props,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "relative z-10 flex items-center gap-3",
			children: [children, dot ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				"aria-hidden": true,
				className: cn("size-2 rounded-full transition-transform duration-300 ease-out-expo group-hover:scale-125", variant === "signal" ? "bg-primary-foreground/70" : "bg-signal")
			}) : null]
		})
	});
}
//#endregion
export { Action as t };
