import { o as __toESM } from "../_runtime.mjs";
import { c as signInWithPopup, r as createUserWithEmailAndPassword, s as signInWithEmailAndPassword, t as GoogleAuthProvider } from "../_libs/firebase__auth.mjs";
import "../_libs/firebase.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { g as useNavigate, h as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@react-three/drei+[...].mjs";
import { l as auth, s as Route$17 } from "./router-D0M7RLnG.mjs";
import { c as ShieldCheck } from "../_libs/lucide-react.mjs";
import { t as Reveal } from "./reveal-BsKBjyoS.mjs";
import { t as Eyebrow } from "./surfaces-avIefNqQ.mjs";
import { t as ShieldGlow } from "./shield-glow-1hESHHnT.mjs";
import { t as Action } from "./action-DtxqfWCY.mjs";
import { t as friendlyAuthError } from "./errors-DBHb1L2-.mjs";
import { i as AuthLabel, n as AuthFieldError, r as AuthInput, t as AuthErrorCard } from "./auth-fields-BofBeYIQ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/auth-CduRyczx.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function AuthPage() {
	const { mode: initialMode } = Route$17.useSearch();
	const [mode, setMode] = (0, import_react.useState)(initialMode === "signup" ? "signup" : "login");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "grain relative flex min-h-[100svh] flex-col overflow-hidden bg-deep",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldGlow, { count: 1e3 }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "relative z-10 flex flex-1 items-center justify-center px-6 py-16",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "w-full max-w-md",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/",
					className: "mb-12 flex items-center justify-center gap-2",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "font-display text-2xl tracking-tight",
						children: ["Shield", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-signal",
							children: "One"
						})]
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "glass rounded-2xl p-8 md:p-10",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reveal, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eyebrow, {
							className: "mb-6 justify-center",
							children: mode === "login" ? "Welcome back" : "Create your account"
						}) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mb-8 flex gap-1 rounded-pill border border-border p-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => setMode("login"),
								"aria-pressed": mode === "login",
								className: `flex-1 rounded-pill py-2.5 text-sm font-medium transition-all duration-300 ${mode === "login" ? "bg-signal/15 text-signal" : "text-muted-foreground hover:text-foreground"}`,
								children: "Sign in"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => setMode("signup"),
								"aria-pressed": mode === "signup",
								className: `flex-1 rounded-pill py-2.5 text-sm font-medium transition-all duration-300 ${mode === "signup" ? "bg-signal/15 text-signal" : "text-muted-foreground hover:text-foreground"}`,
								children: "Sign up"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthForm, { mode }, mode)
					]
				})]
			})
		})]
	});
}
function AuthForm({ mode }) {
	const navigate = useNavigate();
	const { redirect: redirectTo } = Route$17.useSearch();
	const destination = redirectTo ?? "/dashboard";
	const [email, setEmail] = (0, import_react.useState)("");
	const [password, setPassword] = (0, import_react.useState)("");
	const [error, setError] = (0, import_react.useState)(null);
	const [fieldErrors, setFieldErrors] = (0, import_react.useState)({});
	const [submitting, setSubmitting] = (0, import_react.useState)(false);
	const [signupComplete, setSignupComplete] = (0, import_react.useState)(false);
	const [googlePending, setGooglePending] = (0, import_react.useState)(false);
	async function handleGoogle() {
		setError(null);
		setGooglePending(true);
		try {
			const provider = new GoogleAuthProvider();
			await signInWithPopup(auth, provider);
			navigate({
				to: destination,
				replace: true
			});
		} catch (err) {
			setError(friendlyAuthError(err));
			setGooglePending(false);
		}
	}
	function validate() {
		const errors = {};
		if (!email.trim()) errors["email"] = "Enter your email address.";
		else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors["email"] = "Enter a valid email address.";
		if (!password) errors["password"] = "Enter your password.";
		else if (password.length < 8) errors["password"] = "Use at least 8 characters.";
		setFieldErrors(errors);
		return Object.keys(errors).length === 0;
	}
	async function handleSubmit(e) {
		e.preventDefault();
		setError(null);
		if (!validate()) return;
		setSubmitting(true);
		try {
			if (mode === "signup") {
				await createUserWithEmailAndPassword(auth, email.trim(), password);
				setSignupComplete(true);
				setSubmitting(false);
			} else {
				await signInWithEmailAndPassword(auth, email.trim(), password);
				navigate({
					to: "/dashboard",
					replace: true
				});
			}
		} catch (err) {
			setError(friendlyAuthError(err));
			setSubmitting(false);
		}
	}
	if (signupComplete) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reveal, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col items-center gap-6 text-center",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex size-16 items-center justify-center rounded-full bg-safe/15",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, {
					className: "size-8 text-safe",
					"aria-hidden": true
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "display-md max-w-[20ch] text-balance",
				children: "Account created successfully."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "max-w-[44ch] text-sm leading-relaxed text-muted-foreground",
				children: "You can now proceed to the dashboard."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				onClick: () => navigate({
					to: "/dashboard",
					replace: true
				}),
				className: "text-sm text-signal underline-offset-4 hover:underline",
				children: "Go to Dashboard"
			})
		]
	}) });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reveal, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		onSubmit: handleSubmit,
		className: "flex flex-col gap-6",
		noValidate: true,
		children: [
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthErrorCard, { ...error }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthLabel, {
					htmlFor: "email",
					children: "Email"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthInput, {
					id: "email",
					type: "email",
					autoComplete: "email",
					value: email,
					onChange: (e) => setEmail(e.target.value),
					disabled: submitting,
					placeholder: "you@example.com",
					"aria-invalid": !!fieldErrors["email"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthFieldError, { children: fieldErrors["email"] })
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthLabel, {
					htmlFor: "password",
					children: "Password"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthInput, {
					id: "password",
					type: "password",
					autoComplete: mode === "signup" ? "new-password" : "current-password",
					value: password,
					onChange: (e) => setPassword(e.target.value),
					disabled: submitting,
					placeholder: mode === "signup" ? "At least 8 characters" : "Your password",
					"aria-invalid": !!fieldErrors["password"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthFieldError, { children: fieldErrors["password"] })
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Action, {
				type: "submit",
				size: "lg",
				disabled: submitting,
				className: "w-full justify-center",
				children: submitting ? "Please wait…" : mode === "signup" ? "Create account" : "Sign in"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-4",
				"aria-hidden": true,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-px flex-1 bg-border" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-[0.7rem] uppercase tracking-[0.2em] text-muted-foreground",
						children: "or"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-px flex-1 bg-border" })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: handleGoogle,
				disabled: googlePending || submitting,
				className: "flex w-full items-center justify-center gap-3 rounded-pill border border-border px-5 py-3 text-sm font-medium transition-colors hover:bg-foreground/5 disabled:opacity-60",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
					viewBox: "0 0 24 24",
					className: "size-4",
					"aria-hidden": true,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
							fill: "#4285F4",
							d: "M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.6 5.6 0 0 1-2.4 3.7v3h3.9c2.3-2.1 3.5-5.2 3.5-8.9Z"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
							fill: "#34A853",
							d: "M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.9-3c-1.1.7-2.4 1.2-4 1.2-3.1 0-5.7-2.1-6.6-4.9H1.4v3.1A12 12 0 0 0 12 24Z"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
							fill: "#FBBC05",
							d: "M5.4 14.4a7.2 7.2 0 0 1 0-4.6V6.7H1.4a12 12 0 0 0 0 10.8l4-3.1Z"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
							fill: "#EA4335",
							d: "M12 4.8c1.8 0 3.3.6 4.5 1.8l3.4-3.4A12 12 0 0 0 1.4 6.7l4 3.1C6.3 6.9 8.9 4.8 12 4.8Z"
						})
					]
				}), googlePending ? "Connecting to Google…" : "Continue with Google"]
			})
		]
	}) });
}
//#endregion
export { AuthPage as component };
