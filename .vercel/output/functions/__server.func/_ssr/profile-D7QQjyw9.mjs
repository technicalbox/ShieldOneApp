import { o as __toESM } from "../_runtime.mjs";
import "../_libs/firebase.mjs";
import { f as doc, s as setDoc } from "../_libs/@firebase/firestore+[...].mjs";
import { i as uploadBytes, r as ref } from "../_libs/firebase__storage.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { h as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@react-three/drei+[...].mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { c as useAuth, d as storage, u as db } from "./router-D0M7RLnG.mjs";
import { n as useAvatarUrl, t as UserAvatar } from "./user-avatar-BA0-Ngtu.mjs";
import { F as Camera, N as Check } from "../_libs/lucide-react.mjs";
import { t as Reveal } from "./reveal-BsKBjyoS.mjs";
import { t as Eyebrow } from "./surfaces-avIefNqQ.mjs";
import { t as Action } from "./action-DtxqfWCY.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/profile-D7QQjyw9.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var MAX_AVATAR_BYTES = 3145728;
function ProfilePage() {
	const { user, profile, refreshProfile } = useAuth();
	const avatarUrl = useAvatarUrl(profile?.avatar_url);
	const fileRef = (0, import_react.useRef)(null);
	const [displayName, setDisplayName] = (0, import_react.useState)(profile?.display_name ?? "");
	const [saving, setSaving] = (0, import_react.useState)(false);
	const [uploading, setUploading] = (0, import_react.useState)(false);
	const [saved, setSaved] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		setDisplayName(profile?.display_name ?? "");
	}, [profile?.display_name]);
	const joined = user?.metadata?.creationTime ? new Date(user.metadata.creationTime).toLocaleDateString(void 0, {
		year: "numeric",
		month: "long",
		day: "numeric"
	}) : "—";
	async function handleSave(e) {
		e.preventDefault();
		if (!user) return;
		setError(null);
		setSaved(false);
		const name = displayName.trim();
		if (name.length < 2) {
			setError("Use at least 2 characters for your display name.");
			return;
		}
		setSaving(true);
		try {
			const profileRef = doc(db, `users/${user.uid}/profile`, "main");
			await setDoc(profileRef, {
				display_name: name,
				id: user.uid
			}, { merge: true });
			setSaving(false);
			await refreshProfile();
			setSaved(true);
			toast.success("Profile updated successfully.");
		} catch {
			setSaving(false);
			toast.error("That change could not be saved. Please try again.");
		}
	}
	async function handleAvatar(file) {
		if (!file || !user) return;
		setError(null);
		setSaved(false);
		if (!file.type.startsWith("image/")) {
			setError("Choose an image file for your picture.");
			return;
		}
		if (file.size > MAX_AVATAR_BYTES) {
			setError("Pictures must be smaller than 3 MB.");
			return;
		}
		setUploading(true);
		try {
			const extension = file.name.split(".").pop()?.toLowerCase() ?? "jpg";
			const path = `users/${user.uid}/avatars/avatar-${Date.now()}.${extension}`;
			const storageRef = ref(storage, path);
			await uploadBytes(storageRef, file, { contentType: file.type });
			const profileRef = doc(db, `users/${user.uid}/profile`, "main");
			await setDoc(profileRef, {
				avatar_url: path,
				id: user.uid
			}, { merge: true });
			setUploading(false);
			await refreshProfile();
			setSaved(true);
			toast.success("Profile picture updated.");
		} catch {
			setUploading(false);
			toast.error("That picture could not be uploaded. Please try again.");
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "grain relative min-h-[100svh] bg-deep",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative z-10 mx-auto w-full max-w-[48rem] px-6 py-12 md:px-10 md:py-16",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Reveal, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eyebrow, {
				className: "mb-4",
				children: "Profile"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-display text-4xl font-medium leading-[1.05] tracking-tight text-foreground md:text-5xl",
				children: "How you appear here."
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reveal, {
				delay: .08,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: handleSave,
					className: "glass mt-10 rounded-2xl p-6 md:p-8",
					noValidate: true,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-6",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserAvatar, {
										url: avatarUrl,
										name: profile?.display_name ?? user?.email ?? "?",
										size: "size-20",
										className: "text-lg",
										alt: "Your profile picture"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => fileRef.current?.click(),
										disabled: uploading,
										"aria-label": "Change your profile picture",
										className: "absolute -bottom-1 -right-1 flex size-8 items-center justify-center rounded-full border border-hairline bg-surface-raised text-foreground transition-colors hover:border-signal/40 hover:text-signal disabled:opacity-50",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, {
											className: "size-4",
											"aria-hidden": true
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										ref: fileRef,
										type: "file",
										accept: "image/*",
										className: "hidden",
										onChange: (e) => void handleAvatar(e.target.files?.[0])
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-foreground",
								children: "Profile picture"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 max-w-[36ch] text-xs leading-relaxed text-muted-foreground",
								children: uploading ? "Uploading…" : "PNG or JPG, up to 3 MB. Only you can see this image."
							})] })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-8 flex flex-col gap-6",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								htmlFor: "display-name",
								className: "font-mono text-[0.625rem] uppercase tracking-[0.14em] text-muted-foreground",
								children: "Display name"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								id: "display-name",
								value: displayName,
								onChange: (e) => setDisplayName(e.target.value),
								disabled: saving,
								className: "mt-2 w-full rounded-xl border border-hairline bg-surface/40 px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-signal/40 focus:outline-none",
								placeholder: "What should we call you?"
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid gap-6 sm:grid-cols-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReadOnly, {
									label: "Email",
									value: user?.email ?? "—"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReadOnly, {
									label: "Joined",
									value: joined
								})]
							})]
						}),
						error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							role: "alert",
							className: "mt-6 text-sm text-danger",
							children: error
						}) : null,
						saved && !error ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-6 inline-flex items-center gap-2 text-sm text-safe",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
								className: "size-4",
								"aria-hidden": true
							}), "Saved"]
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-8 flex flex-wrap items-center gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Action, {
								type: "submit",
								variant: "signal",
								size: "md",
								disabled: saving,
								children: saving ? "Saving…" : "Save changes"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Action, {
								variant: "ghost",
								size: "md",
								asChild: true,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/settings",
									children: "Account settings"
								})
							})]
						})
					]
				})
			})]
		})
	});
}
function ReadOnly({ label, value }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "font-mono text-[0.625rem] uppercase tracking-[0.14em] text-muted-foreground",
		children: label
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "mt-2 rounded-xl border border-hairline bg-surface/20 px-4 py-3 text-sm text-foreground/80",
		children: value
	})] });
}
//#endregion
export { ProfilePage as component };
