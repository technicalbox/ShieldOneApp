import { y as require_jsx_runtime } from "../_libs/@react-three/drei+[...].mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { t as motion } from "../_libs/motion.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/reveal-BsKBjyoS.js
var import_jsx_runtime = require_jsx_runtime();
/** Reveal is the only entrance motion in the system. It explains arrival, nothing else. */
function Reveal({ children, delay = 0, className }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.div, {
		initial: {
			opacity: 0,
			y: 22
		},
		whileInView: {
			opacity: 1,
			y: 0
		},
		viewport: {
			once: true,
			margin: "-12% 0px"
		},
		transition: {
			duration: .9,
			delay,
			ease: [
				.16,
				1,
				.3,
				1
			]
		},
		className: cn(className),
		children
	});
}
//#endregion
export { Reveal as t };
