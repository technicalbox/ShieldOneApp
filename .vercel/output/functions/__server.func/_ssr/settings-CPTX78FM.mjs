import { o as __toESM } from "../_runtime.mjs";
import { u as updatePassword } from "../_libs/firebase__auth.mjs";
import "../_libs/firebase.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { g as useNavigate, h as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@react-three/drei+[...].mjs";
import { i as useQueryClient } from "../_libs/tanstack__react-query.mjs";
import { c as useAuth } from "./router-D0M7RLnG.mjs";
import { N as Check, g as LogOut, i as TriangleAlert } from "../_libs/lucide-react.mjs";
import { t as Reveal } from "./reveal-BsKBjyoS.mjs";
import { t as Eyebrow } from "./surfaces-avIefNqQ.mjs";
import { t as Action } from "./action-DtxqfWCY.mjs";
import { t as friendlyAuthError } from "./errors-DBHb1L2-.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/settings-CPTX78FM.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function SettingsPage() {
	const { user, signOut } = useAuth();
	const navigate = useNavigate();
	const queryClient = useQueryClient();
	const [password, setPassword] = (0, import_react.useState)("");
	const [confirm, setConfirm] = (0, import_react.useState)("");
	const [pwError, setPwError] = (0, import_react.useState)(null);
	const [pwSaved, setPwSaved] = (0, import_react.useState)(false);
	const [pwSaving, setPwSaving] = (0, import_react.useState)(false);
	const [confirmDelete, setConfirmDelete] = (0, import_react.useState)(false);
	const [deleteText, setDeleteText] = (0, import_react.useState)("");
	async function handleSignOut() {
		await queryClient.cancelQueries();
		queryClient.clear();
		await signOut();
		navigate({
			to: "/auth",
			search: {},
			replace: true
		});
	}
	async function handlePassword(e) {
		e.preventDefault();
		setPwError(null);
		setPwSaved(false);
		if (password.length < 8) {
			setPwError("Use at least 8 characters.");
			return;
		}
		if (password !== confirm) {
			setPwError("Those two passwords do not match.");
			return;
		}
		setPwSaving(true);
		try {
			if (user) await updatePassword(user, password);
			setPwSaving(false);
		} catch (error) {
			setPwSaving(false);
			setPwError(friendlyAuthError(error).message);
			return;
		}
		setPassword("");
		setConfirm("");
		setPwSaved(true);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "grain relative min-h-[100svh] bg-deep",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative z-10 mx-auto w-full max-w-[48rem] px-6 py-12 md:px-10 md:py-16",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Reveal, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eyebrow, {
				className: "mb-4",
				children: "Settings"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-display text-4xl font-medium leading-[1.05] tracking-tight text-foreground md:text-5xl",
				children: "Your account."
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-10 flex flex-col gap-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reveal, {
						delay: .06,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "glass rounded-2xl p-6 md:p-8",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "label-mono",
									children: "Account"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
									className: "mt-2 font-display text-xl font-medium tracking-tight text-foreground",
									children: ["Signed in as ", user?.email ?? "—"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 max-w-[52ch] text-sm leading-relaxed text-muted-foreground",
									children: "Your display name and picture live on your profile. ShieldOne keeps your scans private to your account."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Action, {
									variant: "glass",
									size: "md",
									asChild: true,
									className: "mt-5",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/profile",
										children: "Edit profile"
									})
								})
							]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reveal, {
						delay: .1,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							onSubmit: handlePassword,
							className: "glass rounded-2xl p-6 md:p-8",
							noValidate: true,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "label-mono",
									children: "Security"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "mt-2 font-display text-xl font-medium tracking-tight text-foreground",
									children: "Change your password"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-6 grid gap-4 sm:grid-cols-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										htmlFor: "new-password",
										className: "font-mono text-[0.625rem] uppercase tracking-[0.14em] text-muted-foreground",
										children: "New password"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										id: "new-password",
										type: "password",
										autoComplete: "new-password",
										value: password,
										onChange: (e) => setPassword(e.target.value),
										disabled: pwSaving,
										placeholder: "At least 8 characters",
										className: "mt-2 w-full rounded-xl border border-hairline bg-surface/40 px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-signal/40 focus:outline-none"
									})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										htmlFor: "confirm-password",
										className: "font-mono text-[0.625rem] uppercase tracking-[0.14em] text-muted-foreground",
										children: "Confirm"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										id: "confirm-password",
										type: "password",
										autoComplete: "new-password",
										value: confirm,
										onChange: (e) => setConfirm(e.target.value),
										disabled: pwSaving,
										placeholder: "Repeat it",
										className: "mt-2 w-full rounded-xl border border-hairline bg-surface/40 px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-signal/40 focus:outline-none"
									})] })]
								}),
								pwError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									role: "alert",
									className: "mt-5 text-sm text-danger",
									children: pwError
								}) : null,
								pwSaved ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-5 inline-flex items-center gap-2 text-sm text-safe",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
										className: "size-4",
										"aria-hidden": true
									}), "Password updated"]
								}) : null,
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Action, {
									type: "submit",
									variant: "signal",
									size: "md",
									disabled: pwSaving,
									className: "mt-6",
									children: pwSaving ? "Updating…" : "Update password"
								})
							]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reveal, {
						delay: .14,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "glass rounded-2xl p-6 md:p-8",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "label-mono",
									children: "Session"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "mt-2 font-display text-xl font-medium tracking-tight text-foreground",
									children: "Sign out of ShieldOne"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 max-w-[52ch] text-sm leading-relaxed text-muted-foreground",
									children: "Your scan history stays saved to your account and will be here when you return."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => void handleSignOut(),
									className: "mt-5 inline-flex items-center gap-3 rounded-pill border border-danger/30 px-5 py-2.5 text-sm font-medium text-danger transition-colors duration-300 hover:bg-danger/10",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, {
										className: "size-4",
										"aria-hidden": true
									}), "Sign out"]
								})
							]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reveal, {
						delay: .18,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "glass rounded-2xl border-danger/20 p-6 md:p-8",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "label-mono text-danger",
									children: "Danger zone"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "mt-2 font-display text-xl font-medium tracking-tight text-foreground",
									children: "Delete your account"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 max-w-[52ch] text-sm leading-relaxed text-muted-foreground",
									children: "This removes your profile, scans, and notifications permanently. Deletion is not available yet — the confirmation below is here so you can see exactly what it will ask for."
								}),
								!confirmDelete ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setConfirmDelete(true),
									className: "mt-5 inline-flex items-center gap-3 rounded-pill border border-hairline px-5 py-2.5 text-sm font-medium text-muted-foreground transition-colors duration-300 hover:border-danger/40 hover:text-danger",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, {
										className: "size-4",
										"aria-hidden": true
									}), "Delete account"]
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-5 rounded-xl border border-danger/25 bg-danger/[0.06] p-5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
											htmlFor: "delete-confirm",
											className: "text-sm leading-relaxed text-foreground",
											children: [
												"Type ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-mono text-danger",
													children: "DELETE"
												}),
												" to confirm you understand this cannot be undone."
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											id: "delete-confirm",
											value: deleteText,
											onChange: (e) => setDeleteText(e.target.value),
											placeholder: "DELETE",
											className: "mt-3 w-full rounded-xl border border-hairline bg-surface/40 px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-danger/40 focus:outline-none sm:max-w-xs"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-4 flex flex-wrap items-center gap-3",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												disabled: true,
												"aria-disabled": true,
												title: "Account deletion is not available yet",
												className: "inline-flex cursor-not-allowed items-center gap-3 rounded-pill border border-danger/30 px-5 py-2.5 text-sm font-medium text-danger opacity-50",
												children: "Permanently delete"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => {
													setConfirmDelete(false);
													setDeleteText("");
												},
												className: "text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline",
												children: "Cancel"
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-3 text-xs text-muted-foreground",
											children: "Deletion arrives in a later release. Until then, contact support and your account will be removed manually."
										})
									]
								})
							]
						})
					})
				]
			})]
		})
	});
}
//#endregion
export { SettingsPage as component };
