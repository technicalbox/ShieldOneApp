import { o as __toESM } from "../_runtime.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import "../_libs/firebase.mjs";
import { r as ref, t as getDownloadURL } from "../_libs/firebase__storage.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@react-three/drei+[...].mjs";
import { n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { d as storage } from "./router-BWLQ52fo.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/user-avatar-BJRZhE-7.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Avatars live in Firebase Storage. External URLs (Google profile pictures) pass through.
*/
function useAvatarUrl(avatarPath) {
	const { data } = useQuery({
		queryKey: ["avatar-url", avatarPath],
		enabled: Boolean(avatarPath) && !avatarPath.startsWith("http"),
		staleTime: 27e5,
		queryFn: async () => {
			try {
				const storageRef = ref(storage, avatarPath);
				return await getDownloadURL(storageRef);
			} catch {
				return null;
			}
		}
	});
	if (!avatarPath) return null;
	if (avatarPath.startsWith("http")) return avatarPath;
	return data ?? null;
}
function initialsOf(name) {
	return name.split(/[\s@._]+/).filter(Boolean).map((part) => part[0]).slice(0, 2).join("").toUpperCase() || "?";
}
/**
* Avatar that degrades to initials whenever the image cannot be fetched —
* Google profile URLs regularly fail, and a broken image icon is worse than
* a clean monogram.
*/
function UserAvatar({ url, name, size, className, alt = "" }) {
	const [failed, setFailed] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => setFailed(false), [url]);
	if (url && !failed) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		src: url,
		alt,
		referrerPolicy: "no-referrer",
		onError: () => setFailed(true),
		className: cn(size, "rounded-full border border-hairline object-cover", className)
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		"aria-hidden": alt === "" ? true : void 0,
		className: cn(size, "flex items-center justify-center rounded-full bg-signal/20 font-mono font-medium text-signal", className),
		children: initialsOf(name)
	});
}
//#endregion
export { useAvatarUrl as n, UserAvatar as t };
