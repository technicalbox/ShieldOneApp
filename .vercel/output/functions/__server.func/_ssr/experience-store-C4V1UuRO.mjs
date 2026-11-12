import { t as create } from "../_libs/zustand.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/experience-store-C4V1UuRO.js
function phaseFor(progress) {
	if (progress < .33) return "core";
	if (progress < .72) return "swarm";
	return "resolve";
}
var useExperienceStore = create((set) => ({
	progress: 0,
	phase: "core",
	setProgress: (progress) => set({
		progress,
		phase: phaseFor(progress)
	})
}));
//#endregion
export { useExperienceStore as t };
