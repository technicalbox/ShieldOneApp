import { o as __toESM } from "../_runtime.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/use-reduced-motion-BlkZ97es.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var QUERY = "(prefers-reduced-motion: reduce)";
/** SSR-safe reduced-motion signal. Defaults to "full motion" until hydrated. */
function usePrefersReducedMotion() {
	const [reduced, setReduced] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		const media = window.matchMedia(QUERY);
		setReduced(media.matches);
		const onChange = (event) => setReduced(event.matches);
		media.addEventListener("change", onChange);
		return () => media.removeEventListener("change", onChange);
	}, []);
	return reduced;
}
//#endregion
export { usePrefersReducedMotion as t };
