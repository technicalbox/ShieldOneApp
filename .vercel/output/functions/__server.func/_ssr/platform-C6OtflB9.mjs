import { i as Capacitor } from "../_libs/@capacitor/camera+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/platform-C6OtflB9.js
/**
* Checks whether the app is running in a native Capacitor shell (Android or iOS)
* versus a standard web browser.
*/
function isNativePlatform() {
	return typeof window !== "undefined" && Capacitor.isNativePlatform();
}
//#endregion
export { isNativePlatform as t };
