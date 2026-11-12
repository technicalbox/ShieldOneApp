import { o as __toESM } from "../_runtime.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import "../_libs/firebase.mjs";
import { d as signInWithPopup, f as signInWithRedirect, i as createUserWithEmailAndPassword, o as getRedirectResult, t as GoogleAuthProvider, u as signInWithEmailAndPassword } from "../_libs/firebase__auth.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { g as useNavigate, h as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@react-three/drei+[...].mjs";
import { l as auth, s as Route$15 } from "./router-CuN4v-Rq.mjs";
import { h as MoveRight } from "../_libs/lucide-react.mjs";
import { n as motion } from "../_libs/framer-motion.mjs";
import { t as motion$1 } from "../_libs/motion.mjs";
import { t as isNativePlatform } from "./platform-C6OtflB9.mjs";
import { t as friendlyAuthError } from "./errors-DBHb1L2-.mjs";
import { t as OrganismStage } from "./organism-stage-Br-JAfFo.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/auth-DjWdm-CG.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var componentThemeClassName = "[--ic-background:#ffffff] [--ic-foreground:#111111] [--ic-primary:#111111] [--ic-secondary:#646b75] [--ic-surface-border:#e9edf2] [--ic-border:#e3e7ec] [--ic-card:#ffffff] [--ic-card-foreground:#111111] [--ic-muted:#f5f7fa] [--ic-muted-foreground:#6d7480] [--ic-accent:#f3f5f8] [--color-accent:var(--ic-accent)] [--color-accent-foreground:var(--ic-accent-foreground)] [--ic-accent-foreground:#111111] [--ic-input:#e3e7ec] [--ic-ring:rgba(17,17,17,0.16)] [--ic-destructive:#dc2626] [--ic-paper:#fcfcfd] [--ic-popover-foreground:#111111] [--ic-brand:#0ea5e9] [--ic-brand-soft:#bae6fd] [--ic-shadow-soft:0_18px_38px_-24px_rgba(15,23,42,0.35)] [--ic-chart-1:oklch(0.52_0.19_254)] [--ic-chart-2:oklch(0.74_0.11_232)] [--ic-chart-3:oklch(0.42_0.16_262)] [--ic-chart-4:oklch(0.84_0.07_228)] [--ic-chart-5:oklch(0.62_0.14_240)] [--color-background:var(--ic-background)] [--color-foreground:var(--ic-foreground)] [--color-primary:var(--ic-primary)] [--color-secondary:var(--ic-secondary)] [--color-border:var(--ic-border)] [--color-card:var(--ic-card)] [--color-card-foreground:var(--ic-card-foreground)] [--color-muted:var(--ic-muted)] [--color-muted-foreground:var(--ic-muted-foreground)] [--color-accent:var(--ic-accent)] [--color-accent-foreground:var(--ic-accent-foreground)] [--color-input:var(--ic-input)] [--color-ring:var(--ic-ring)] [--color-destructive:var(--ic-destructive)] [--color-paper:var(--ic-paper)] [--color-popover-foreground:var(--ic-popover-foreground)] [--color-brand:var(--ic-brand)] [--color-brand-soft:var(--ic-brand-soft)] [--color-chart-1:var(--ic-chart-1)] [--color-chart-2:var(--ic-chart-2)] [--color-chart-3:var(--ic-chart-3)] [--color-chart-4:var(--ic-chart-4)] [--color-chart-5:var(--ic-chart-5)] dark:[--ic-background:#111111] dark:[--ic-foreground:#f6f3ec] dark:[--ic-primary:#f6f3ec] dark:[--ic-secondary:#cbc6bb] dark:[--ic-surface-border:#2a2a25] dark:[--ic-border:#2b2a25] dark:[--ic-card:#111111] dark:[--ic-card-foreground:#f6f3ec] dark:[--ic-muted:#171716] dark:[--ic-muted-foreground:#9a958a] dark:[--ic-accent:#1a1a18] [--color-accent:var(--ic-accent)] [--color-accent-foreground:var(--ic-accent-foreground)] dark:[--ic-accent-foreground:#f6f3ec] dark:[--ic-input:#2b2a25] dark:[--ic-ring:rgba(246,243,236,0.18)] dark:[--ic-destructive:#f87171] dark:[--ic-paper:#171716] dark:[--ic-popover-foreground:#f6f3ec] dark:[--ic-brand:#38bdf8] dark:[--ic-brand-soft:#0c4a6e] dark:[--ic-shadow-soft:0_20px_44px_-28px_rgba(0,0,0,0.6)] dark:[--ic-chart-1:oklch(0.68_0.17_250)] dark:[--ic-chart-2:oklch(0.82_0.09_225)] dark:[--ic-chart-3:oklch(0.58_0.15_260)] dark:[--ic-chart-4:oklch(0.75_0.12_235)] dark:[--ic-chart-5:oklch(0.88_0.06_220)]";
var FILL_DURATION = .5;
var FILL_EASE = [
	.16,
	1,
	.3,
	1
];
function getCoverDiameter(width, height, x, y) {
	return Math.ceil(2 * Math.max(Math.hypot(x, y), Math.hypot(width - x, y), Math.hypot(x, height - y), Math.hypot(width - x, height - y)));
}
function assignRef(ref, value) {
	if (typeof ref === "function") {
		ref(value);
		return;
	}
	if (ref) ref.current = value;
}
var OriginButton = import_react.forwardRef(({ children, className, disabled = false, loading = false, type = "button", onBlur, onClick, onFocus, onKeyDown, onKeyUp, onPointerCancel, onPointerDown, onPointerEnter, onPointerLeave, onPointerUp, ...props }, ref) => {
	const buttonRef = import_react.useRef(null);
	const isDisabled = Boolean(disabled || loading);
	const [hovered, setHovered] = import_react.useState(false);
	const [isPressed, setIsPressed] = import_react.useState(false);
	const [origin, setOrigin] = import_react.useState({
		x: 0,
		y: 0
	});
	const [coverSize, setCoverSize] = import_react.useState(0);
	const ariaLabel = props["aria-label"];
	const ariaLabelledBy = props["aria-labelledby"];
	import_react.useEffect(() => {}, [
		ariaLabel,
		ariaLabelledBy,
		children
	]);
	const updateOrigin = import_react.useCallback((x, y) => {
		const node = buttonRef.current;
		if (!node) return;
		const rect = node.getBoundingClientRect();
		setOrigin({
			x,
			y
		});
		setCoverSize(getCoverDiameter(rect.width, rect.height, x, y));
	}, []);
	const updateOriginFromPointer = import_react.useCallback((event) => {
		const rect = event.currentTarget.getBoundingClientRect();
		updateOrigin(event.clientX - rect.left, event.clientY - rect.top);
	}, [updateOrigin]);
	const updateOriginFromCenter = import_react.useCallback(() => {
		const node = buttonRef.current;
		if (!node) return;
		const rect = node.getBoundingClientRect();
		updateOrigin(rect.width / 2, rect.height / 2);
	}, [updateOrigin]);
	const showFill = !isDisabled && (hovered || isPressed);
	import_react.useLayoutEffect(() => {
		const node = buttonRef.current;
		if (!(node && showFill)) return;
		const measure = () => {
			const rect = node.getBoundingClientRect();
			setCoverSize(getCoverDiameter(rect.width, rect.height, origin.x, origin.y));
		};
		measure();
		const observer = new ResizeObserver(measure);
		observer.observe(node);
		const fonts = document.fonts;
		if (fonts?.ready) fonts.ready.then(measure).catch(() => void 0);
		return () => observer.disconnect();
	}, [
		showFill,
		origin.x,
		origin.y
	]);
	const fillTransition = {
		duration: FILL_DURATION,
		ease: FILL_EASE
	};
	const setMergedRef = import_react.useCallback((node) => {
		buttonRef.current = node;
		assignRef(ref, node);
	}, [ref]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion$1.button, {
		...props,
		"aria-busy": loading || void 0,
		className: cn(componentThemeClassName, "relative inline-flex h-12 cursor-pointer touch-manipulation select-none items-center justify-center overflow-hidden rounded-xl px-8 font-medium text-[15px] tracking-[-0.02em]", "border-[0.5px] border-border bg-card text-card-foreground", "dark:bg-muted dark:text-foreground", "transition-[color] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]", "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background", "disabled:pointer-events-none disabled:opacity-50", showFill && "text-background dark:text-neutral-950", className),
		"data-pressed": isPressed ? "true" : "false",
		disabled: isDisabled,
		onBlur: (event) => {
			onBlur?.(event);
			setIsPressed(false);
			if (!event.defaultPrevented) setHovered(false);
		},
		onClick,
		onFocus: (event) => {
			onFocus?.(event);
			if (isDisabled || event.defaultPrevented) return;
			if (event.currentTarget.matches(":focus-visible")) {
				updateOriginFromCenter();
				setHovered(true);
			}
		},
		onKeyDown: (event) => {
			onKeyDown?.(event);
			if (event.defaultPrevented || isDisabled || event.repeat || event.key !== " " && event.key !== "Enter") return;
			if (event.key === " ") event.preventDefault();
			updateOriginFromCenter();
			setIsPressed(true);
			setHovered(true);
		},
		onKeyUp: (event) => {
			onKeyUp?.(event);
			if (event.key === " " || event.key === "Enter") {
				setIsPressed(false);
				if (!event.currentTarget.matches(":focus-visible")) setHovered(false);
			}
		},
		onPointerCancel: (event) => {
			onPointerCancel?.(event);
			setIsPressed(false);
		},
		onPointerDown: (event) => {
			onPointerDown?.(event);
			if (event.defaultPrevented || isDisabled || event.button !== 0) return;
			updateOriginFromPointer(event);
			setIsPressed(true);
			setHovered(true);
		},
		onPointerEnter: (event) => {
			onPointerEnter?.(event);
			if (isDisabled || event.defaultPrevented) return;
			updateOriginFromPointer(event);
			setHovered(true);
		},
		onPointerLeave: (event) => {
			onPointerLeave?.(event);
			setHovered(false);
			setIsPressed(false);
		},
		onPointerUp: (event) => {
			onPointerUp?.(event);
			setIsPressed(false);
		},
		ref: setMergedRef,
		type,
		whileTap: isDisabled ? void 0 : { scale: .985 },
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion$1.span, {
			animate: { scale: showFill && coverSize > 0 ? 1 : 0 },
			"aria-hidden": true,
			className: "pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-foreground dark:bg-neutral-50",
			initial: false,
			style: {
				height: coverSize,
				left: origin.x,
				top: origin.y,
				width: coverSize
			},
			transition: fillTransition
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "relative z-10 inline-flex items-center justify-center gap-2",
			children
		})]
	});
});
OriginButton.displayName = "OriginButton";
/**
* Native-compatible Google authentication helper.
* On standard desktop/mobile browsers, uses Firebase's `signInWithPopup`.
* In native Capacitor WebView where window popups may be restricted or blocked,
* it provides resilient fallback to redirect authentication or native sign-in.
*/
async function signInWithGoogle() {
	const provider = new GoogleAuthProvider();
	provider.setCustomParameters({ prompt: "select_account" });
	if (isNativePlatform()) try {
		return await signInWithPopup(auth, provider);
	} catch (popupErr) {
		if (popupErr?.code === "auth/popup-blocked" || popupErr?.code === "auth/popup-closed-by-user" || popupErr?.code === "auth/cancelled-popup-request") {
			await signInWithRedirect(auth, provider);
			return null;
		}
		throw popupErr;
	}
	return await signInWithPopup(auth, provider);
}
/**
* Checks for pending redirect auth results upon app resume or mount.
*/
async function checkRedirectAuth() {
	if (typeof window === "undefined") return null;
	try {
		return await getRedirectResult(auth);
	} catch {
		return null;
	}
}
function AuthPage() {
	const navigate = useNavigate();
	const { redirect: redirectTo, mode: initialMode } = Route$15.useSearch();
	const destination = redirectTo ?? "/dashboard";
	const [mode, setMode] = (0, import_react.useState)(initialMode === "signup" ? "signup" : "login");
	const [email, setEmail] = (0, import_react.useState)("");
	const [password, setPassword] = (0, import_react.useState)("");
	const [error, setError] = (0, import_react.useState)(null);
	const [submitting, setSubmitting] = (0, import_react.useState)(false);
	const [googlePending, setGooglePending] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		checkRedirectAuth().then((cred) => {
			if (cred?.user) navigate({
				to: destination,
				replace: true
			});
		});
	}, [destination, navigate]);
	const containerVariants = {
		hidden: { opacity: 0 },
		visible: {
			opacity: 1,
			transition: {
				duration: .8,
				staggerChildren: .1
			}
		}
	};
	const itemVariants = {
		hidden: {
			opacity: 0,
			y: 20
		},
		visible: {
			opacity: 1,
			y: 0,
			transition: {
				duration: .6,
				ease: "easeOut"
			}
		}
	};
	async function handleGoogle() {
		setError(null);
		setGooglePending(true);
		try {
			if (await signInWithGoogle() || auth.currentUser) navigate({
				to: destination,
				replace: true
			});
		} catch (err) {
			setError(friendlyAuthError(err));
			setGooglePending(false);
		}
	}
	async function handleSubmit(e) {
		e.preventDefault();
		setError(null);
		if (!email.trim() || !password) {
			setError({
				title: "Validation Error",
				description: "Please enter both email and password."
			});
			return;
		}
		setSubmitting(true);
		try {
			if (mode === "signup") await createUserWithEmailAndPassword(auth, email.trim(), password);
			else await signInWithEmailAndPassword(auth, email.trim(), password);
			navigate({
				to: destination,
				replace: true
			});
		} catch (err) {
			setError(friendlyAuthError(err));
			setSubmitting(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "relative min-h-[100svh] overflow-x-clip bg-deep",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(OrganismStage, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "relative min-h-[100svh] z-10 flex items-center justify-center p-4",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.div, {
				variants: containerVariants,
				initial: "hidden",
				animate: "visible",
				className: "w-full max-w-md p-8 rounded-3xl bg-white/5 dark:bg-black/20 backdrop-blur-3xl border border-white/10 shadow-2xl",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.div, {
						variants: itemVariants,
						className: "text-center mb-8",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/",
								className: "inline-block mb-4",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-display text-2xl tracking-tight text-white",
									children: ["Shield", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-signal",
										children: "One"
									})]
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
								className: "text-3xl font-light text-gray-900 dark:text-white mb-2",
								children: mode === "login" ? "Welcome back" : "Create account"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-gray-500 dark:text-gray-400",
								children: mode === "login" ? "Please enter your details to sign in" : "Sign up for a new account"
							})
						]
					}),
					error && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.div, {
						variants: itemVariants,
						className: "mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-sm font-medium text-red-500",
							children: error.title
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-red-500/80",
							children: error.description
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: handleSubmit,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.div, {
							variants: itemVariants,
							className: "space-y-4 mb-6",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "email",
								value: email,
								onChange: (e) => setEmail(e.target.value),
								placeholder: "Email address",
								disabled: submitting,
								className: "w-full bg-white/5 border border-white/10 rounded-full px-6 py-4 text-white placeholder-white/40 focus:outline-none focus:border-white/30 transition-colors"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "password",
								value: password,
								onChange: (e) => setPassword(e.target.value),
								placeholder: "Password",
								disabled: submitting,
								className: "w-full bg-white/5 border border-white/10 rounded-full px-6 py-4 text-white placeholder-white/40 focus:outline-none focus:border-white/30 transition-colors"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.div, {
							variants: itemVariants,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(OriginButton, {
								type: "submit",
								disabled: submitting,
								className: "w-full h-14 rounded-full bg-white text-black hover:bg-neutral-200 dark:bg-white dark:text-black dark:hover:bg-neutral-200 border-none",
								children: [mode === "login" ? "Sign in" : "Create account", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MoveRight, { className: "w-4 h-4 ml-2" })]
							})
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.div, {
						variants: itemVariants,
						className: "mt-8",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative flex items-center gap-4 py-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "flex-grow border-t border-white/10" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs text-white/40 uppercase tracking-wider",
									children: "or"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "flex-grow border-t border-white/10" })
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-3 mt-4",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(OriginButton, {
								type: "button",
								onClick: handleGoogle,
								disabled: googlePending || submitting,
								className: "w-full h-14 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-white dark:bg-white/5 dark:text-white dark:hover:bg-white/10",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
									viewBox: "0 0 24 24",
									className: "w-5 h-5 mr-3",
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
								}), googlePending ? "Connecting..." : "Continue with Google"]
							})
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.div, {
						variants: itemVariants,
						className: "mt-8 text-center text-sm text-white/50",
						children: mode === "login" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							"Don't have an account?",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setMode("signup"),
								className: "text-white hover:underline transition-all",
								children: "Sign up"
							})
						] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							"Already have an account?",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setMode("login"),
								className: "text-white hover:underline transition-all",
								children: "Sign in"
							})
						] })
					})
				]
			})
		})]
	});
}
//#endregion
export { AuthPage as component };
