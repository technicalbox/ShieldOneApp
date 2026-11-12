import { o as __toESM } from "../_runtime.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import "../_libs/firebase.mjs";
import { c as sendPasswordResetEmail, h as verifyPasswordResetCode, r as confirmPasswordReset } from "../_libs/firebase__auth.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { g as useNavigate, h as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@react-three/drei+[...].mjs";
import { l as auth } from "./router-CuN4v-Rq.mjs";
import { g as MailCheck } from "../_libs/lucide-react.mjs";
import { t as Reveal } from "./reveal-BsKBjyoS.mjs";
import { t as Eyebrow } from "./surfaces-avIefNqQ.mjs";
import { t as friendlyAuthError } from "./errors-DBHb1L2-.mjs";
import { t as ShieldGlow } from "./shield-glow-7H9Rs9-W.mjs";
import { t as Action } from "./action-BWPlMupC.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/reset-password-CxBksW3b.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/** Input field styled in the ShieldOne design language. */
function AuthInput({ className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
		className: cn("w-full rounded-xl border border-border bg-surface/60 px-4 py-3 text-sm text-foreground", "placeholder:text-muted-foreground/70 transition-all duration-300", "focus:border-signal/50 focus:outline-none focus:ring-2 focus:ring-signal/20", className),
		...props
	});
}
function AuthLabel({ className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
		className: cn("label-mono mb-2 block text-foreground/70", className),
		...props
	});
}
function AuthFieldError({ children }) {
	if (!children) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "mt-2 text-xs leading-relaxed text-danger",
		children
	});
}
function AuthErrorCard({ message, dataSafe, nextStep }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		role: "alert",
		className: "rounded-xl border border-danger/30 bg-danger/10 px-4 py-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm font-medium text-danger",
				children: message
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1.5 text-xs leading-relaxed text-muted-foreground",
				children: dataSafe
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-xs leading-relaxed text-foreground/70",
				children: nextStep
			})
		]
	});
}
function ResetPasswordPage() {
	const [email, setEmail] = (0, import_react.useState)("");
	const [fieldError, setFieldError] = (0, import_react.useState)("");
	const [error, setError] = (0, import_react.useState)(null);
	const [submitting, setSubmitting] = (0, import_react.useState)(false);
	const [sent, setSent] = (0, import_react.useState)(false);
	const [oobCode, setOobCode] = (0, import_react.useState)(null);
	const [recovery, setRecovery] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (typeof window === "undefined") return;
		const params = new URLSearchParams(window.location.search);
		const code = params.get("oobCode");
		const mode = params.get("mode");
		if (code && mode === "resetPassword") {
			setOobCode(code);
			setRecovery(true);
			verifyPasswordResetCode(auth, code).catch((err) => {
				setError(friendlyAuthError(err));
			});
		}
	}, []);
	function validate() {
		if (!email.trim()) {
			setFieldError("Enter your email address.");
			return false;
		}
		if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
			setFieldError("Enter a valid email address.");
			return false;
		}
		setFieldError("");
		return true;
	}
	async function handleSubmit(e) {
		e.preventDefault();
		setError(null);
		if (!validate()) return;
		setSubmitting(true);
		try {
			await sendPasswordResetEmail(auth, email.trim(), { url: `${window.location.origin}/reset-password` });
			setSent(true);
		} catch (err) {
			setError(friendlyAuthError(err));
		}
		setSubmitting(false);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "grain relative flex min-h-[100svh] flex-col overflow-hidden bg-deep",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldGlow, { count: 800 }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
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
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "glass rounded-2xl p-8 md:p-10",
					children: recovery && oobCode ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NewPasswordForm, { oobCode }) : sent ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reveal, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col items-center gap-6 text-center",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex size-16 items-center justify-center rounded-full bg-safe/15",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MailCheck, {
									className: "size-8 text-safe",
									"aria-hidden": true
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
								className: "display-md text-balance",
								children: "If an account exists for that email, a reset link has been sent."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "max-w-[44ch] text-sm leading-relaxed text-muted-foreground",
								children: "Check your inbox (and spam folder) for the link. It will expire after a short time for your security."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/auth",
								className: "text-sm text-signal underline-offset-4 hover:underline",
								children: "Back to sign in"
							})
						]
					}) }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reveal, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eyebrow, {
							className: "mb-6 justify-center",
							children: "Reset password"
						}) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "display-md mb-3 text-center text-balance",
							children: "Forgot your password?"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mb-8 text-center text-sm leading-relaxed text-muted-foreground",
							children: "Enter your email and we will send you a link to set a new one."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							onSubmit: handleSubmit,
							className: "flex flex-col gap-6",
							noValidate: true,
							children: [
								error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthErrorCard, { ...error }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthLabel, {
										htmlFor: "reset-email",
										children: "Email"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthInput, {
										id: "reset-email",
										type: "email",
										autoComplete: "email",
										value: email,
										onChange: (e) => setEmail(e.target.value),
										disabled: submitting,
										placeholder: "you@example.com",
										"aria-invalid": !!fieldError
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthFieldError, { children: fieldError })
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Action, {
									type: "submit",
									size: "lg",
									disabled: submitting,
									className: "w-full justify-center",
									children: submitting ? "Sending…" : "Send reset link"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/auth",
							className: "mt-6 block text-center text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline",
							children: "Back to sign in"
						})
					] })
				})]
			})
		})]
	});
}
function NewPasswordForm({ oobCode }) {
	const navigate = useNavigate();
	const [password, setPassword] = (0, import_react.useState)("");
	const [confirm, setConfirm] = (0, import_react.useState)("");
	const [fieldError, setFieldError] = (0, import_react.useState)("");
	const [error, setError] = (0, import_react.useState)(null);
	const [submitting, setSubmitting] = (0, import_react.useState)(false);
	const [done, setDone] = (0, import_react.useState)(false);
	async function handleSubmit(e) {
		e.preventDefault();
		setError(null);
		if (password.length < 8) {
			setFieldError("Use at least 8 characters.");
			return;
		}
		if (password !== confirm) {
			setFieldError("Both passwords must match.");
			return;
		}
		setFieldError("");
		setSubmitting(true);
		try {
			await confirmPasswordReset(auth, oobCode, password);
			setDone(true);
			setTimeout(() => navigate({
				to: "/auth",
				replace: true
			}), 1500);
		} catch (err) {
			setError(friendlyAuthError(err));
		}
		setSubmitting(false);
	}
	if (done) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reveal, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col items-center gap-6 text-center",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex size-16 items-center justify-center rounded-full bg-safe/15",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MailCheck, {
					className: "size-8 text-safe",
					"aria-hidden": true
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "display-md text-balance",
				children: "Your password has been updated."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm leading-relaxed text-muted-foreground",
				children: "Your account is secure. Taking you to the sign in page…"
			})
		]
	}) });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reveal, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eyebrow, {
			className: "mb-6 justify-center",
			children: "Choose a new password"
		}) }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "display-md mb-3 text-center text-balance",
			children: "Set a new password"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mb-8 text-center text-sm leading-relaxed text-muted-foreground",
			children: "Pick a password you have not used before."
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			onSubmit: handleSubmit,
			className: "flex flex-col gap-6",
			noValidate: true,
			children: [
				error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthErrorCard, { ...error }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthLabel, {
					htmlFor: "new-password",
					children: "New password"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthInput, {
					id: "new-password",
					type: "password",
					autoComplete: "new-password",
					value: password,
					onChange: (e) => setPassword(e.target.value),
					disabled: submitting,
					placeholder: "At least 8 characters",
					"aria-invalid": !!fieldError
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthLabel, {
						htmlFor: "confirm-password",
						children: "Confirm password"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthInput, {
						id: "confirm-password",
						type: "password",
						autoComplete: "new-password",
						value: confirm,
						onChange: (e) => setConfirm(e.target.value),
						disabled: submitting,
						placeholder: "Repeat your new password",
						"aria-invalid": !!fieldError
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthFieldError, { children: fieldError })
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Action, {
					type: "submit",
					size: "lg",
					disabled: submitting,
					className: "w-full justify-center",
					children: submitting ? "Saving…" : "Update password"
				})
			]
		})
	] });
}
//#endregion
export { ResetPasswordPage as component };
