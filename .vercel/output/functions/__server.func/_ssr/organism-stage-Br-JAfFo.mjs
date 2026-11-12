import { o as __toESM } from "../_runtime.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@react-three/drei+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/organism-stage-Br-JAfFo.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var OrganismCanvas = (0, import_react.lazy)(() => import("./organism-canvas-mBG47U5L.mjs"));
/**
* Fixed backdrop shared by every chapter, so the page transforms rather than
* switching between sections. Mounts client-side only, behind a static poster.
*/
function OrganismStage() {
	const [mounted, setMounted] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		const id = window.requestIdleCallback ? window.requestIdleCallback(() => setMounted(true)) : window.setTimeout(() => setMounted(true), 200);
		return () => {
			if (window.cancelIdleCallback) window.cancelIdleCallback(id);
			else window.clearTimeout(id);
		};
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		"aria-hidden": true,
		className: "pointer-events-none fixed inset-0 z-0",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 bg-[radial-gradient(120%_80%_at_50%_18%,color-mix(in_oklab,var(--signal)_14%,transparent),transparent_62%)]" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "absolute inset-0",
				children: mounted ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
					fallback: null,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OrganismCanvas, {})
				}) : null
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 bg-[radial-gradient(90%_70%_at_50%_50%,transparent_35%,var(--deep)_92%)]" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "grain-overlay absolute inset-0" })
		]
	});
}
//#endregion
export { OrganismStage as t };
