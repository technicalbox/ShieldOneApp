import { o as __toESM } from "../_runtime.mjs";
import { o as onAuthStateChanged } from "../_libs/firebase__auth.mjs";
import "../_libs/firebase.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { g as useNavigate, h as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@react-three/drei+[...].mjs";
import { p as __exportAll, u as auth } from "./router-C7R-KYVm.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { t as Reveal } from "./reveal-BsKBjyoS.mjs";
import { n as GlassPanel, r as SignalTag, t as Eyebrow } from "./surfaces-avIefNqQ.mjs";
import { t as usePrefersReducedMotion } from "./use-reduced-motion-BlkZ97es.mjs";
import { t as Action } from "./action-DtxqfWCY.mjs";
import { t as create } from "../_libs/zustand.mjs";
import { t as Lenis } from "../_libs/lenis.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-YHbQYyL0.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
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
var OrganismCanvas = (0, import_react.lazy)(() => import("./organism-canvas-Cqj744r6.mjs"));
/**
* Fixed backdrop shared by every chapter, so the page transforms rather than
* switching between sections. Mounts client-side only, behind a static poster.
*/
function OrganismStage() {
	const [mounted, setMounted] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		const id = window.requestIdleCallback ? window.requestIdleCallback(() => setMounted(true)) : window.setTimeout(() => setMounted(true), 200);
		return () => {
			if (window.cancelIdleCallback) window.cancelIdleCallback(id);
			else window.clearTimeout(id);
		};
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		"aria-hidden": true,
		className: "pointer-events-none fixed inset-0 z-0",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 bg-[radial-gradient(120%_80%_at_50%_18%,color-mix(in_oklab,var(--signal)_14%,transparent),transparent_62%)]" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "absolute inset-0",
				children: mounted ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
					fallback: null,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OrganismCanvas, {})
				}) : null
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 bg-[radial-gradient(90%_70%_at_50%_50%,transparent_35%,var(--deep)_92%)]" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "grain-overlay absolute inset-0" })
		]
	});
}
var LINKS = [
	{
		id: "guardian",
		label: "Guardian"
	},
	{
		id: "reasoning",
		label: "Reasoning"
	},
	{
		id: "scanner",
		label: "Scanner"
	},
	{
		id: "platform",
		label: "Platform"
	},
	{
		id: "intelligence",
		label: "Intelligence"
	}
];
/** Persistent glass wayfinder. Bottom-center on desktop, top-safe on mobile. */
function NavPill() {
	const [active, setActive] = (0, import_react.useState)("guardian");
	const ref = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		const observer = new IntersectionObserver((entries) => {
			const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
			if (visible) setActive(visible.target.id);
		}, {
			rootMargin: "-45% 0px -45% 0px",
			threshold: [
				0,
				.25,
				.5
			]
		});
		LINKS.forEach(({ id }) => {
			const el = document.getElementById(id);
			if (el) observer.observe(el);
		});
		return () => observer.disconnect();
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
		ref,
		"aria-label": "Section navigation",
		className: "fixed inset-x-0 bottom-5 z-50 flex justify-center px-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "glass flex items-center gap-1 rounded-pill p-1.5",
			children: LINKS.map((link) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
				href: `#${link.id}`,
				"aria-current": active === link.id ? "true" : void 0,
				className: cn("block rounded-pill px-4 py-2 font-mono text-[0.6875rem] uppercase tracking-[0.14em] transition-colors duration-300", active === link.id ? "bg-signal/15 text-signal" : "text-muted-foreground hover:text-foreground"),
				children: link.label
			}) }, link.id))
		})
	});
}
/**
* Client-only session probe for public pages. Starts as "unknown" so the
* server-rendered markup and the first client render always agree.
*/
function useSessionState() {
	const [state, setState] = (0, import_react.useState)("unknown");
	(0, import_react.useEffect)(() => {
		let mounted = true;
		if (auth.currentUser) setState("signed-in");
		const unsubscribe = onAuthStateChanged(auth, (user) => {
			if (mounted) setState(user ? "signed-in" : "signed-out");
		});
		return () => {
			mounted = false;
			unsubscribe();
		};
	}, []);
	return state;
}
/**
* Session-aware primary CTA for public pages.
* Signed in → the dashboard. Signed out → create an account.
* While the session is still unknown it points at /auth, which itself
* bounces an already-signed-in visitor onward — never a dead end.
*/
function AccountCta({ size = "md", variant = "signal", dot = false, className }) {
	const session = useSessionState();
	if (session === "signed-in") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Action, {
		size,
		variant,
		dot,
		className,
		asChild: true,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: "/dashboard",
			children: "Open your dashboard"
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Action, {
		size,
		variant,
		dot,
		className,
		asChild: true,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: "/auth",
			search: {
				mode: "signup",
				redirect: void 0
			},
			children: session === "unknown" ? "Get started" : "Create your account"
		})
	});
}
/** Secondary CTA: the public demo scanner, no account needed. */
function DemoCta({ size = "md", variant = "glass", dot = false, className }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Action, {
		size,
		variant,
		dot,
		className,
		asChild: true,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: "/demo",
			children: "Try ShieldOne"
		})
	});
}
/** Text sign-in link for headers and footers. */
function SignInLink({ className }) {
	if (useSessionState() === "signed-in") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
		to: "/dashboard",
		className,
		children: "Dashboard"
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
		to: "/auth",
		search: {
			mode: void 0,
			redirect: void 0
		},
		className,
		children: "Sign in"
	});
}
/**
* Answers: why should I trust ShieldOne?
* Headline words sit on both sides of the organism so type and depth interleave.
*/
function Hero() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
		className: "relative flex min-h-[100svh] flex-col justify-between px-6 pt-8 pb-28 md:px-10 lg:px-16",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-start justify-between gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "font-display text-lg tracking-tight",
					children: ["Shield", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-signal",
						children: "One"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 sm:gap-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SignInLink, { className: "hidden rounded-pill px-4 py-2 font-mono text-[0.6875rem] uppercase tracking-[0.14em] text-muted-foreground transition-colors duration-300 hover:text-foreground sm:block" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DemoCta, { size: "sm" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AccountCta, {
							size: "sm",
							dot: true
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-auto w-full max-w-[86rem]",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reveal, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eyebrow, {
						className: "mb-8",
						children: "Digital safety intelligence"
					}) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
						className: "display-xl max-w-[16ch] text-balance",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reveal, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block",
								children: "Know what"
							}) }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reveal, {
								delay: .08,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "block",
									children: ["to ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-signal",
										children: "trust"
									})]
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reveal, {
								delay: .16,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "block text-muted-foreground",
									children: "before you tap."
								})
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reveal, {
						delay: .24,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-12 flex max-w-xl flex-col gap-8 md:flex-row md:items-end md:justify-between",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-base leading-relaxed text-muted-foreground",
								children: "ShieldOne reads the message, the link, the QR, the screenshot — then shows you the exact signals behind its verdict. Not a score. A reason."
							})
						})
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reveal, {
				delay: .3,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "label-mono",
					children: "Scroll to see how it thinks"
				})
			})
		]
	});
}
/**
* Every landing chapter uses this shell so rhythm, gutters, and max width
* are identical across the whole experience.
*/
function Section({ id, className, children, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		id,
		className: cn("relative w-full px-6 py-28 md:px-10 md:py-40 lg:px-16", className),
		...props,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mx-auto w-full max-w-[86rem]",
			children
		})
	});
}
var CHANNELS = [
	{
		name: "WhatsApp",
		note: "Impersonated family, urgent transfer"
	},
	{
		name: "UPI",
		note: "Collect request disguised as refund"
	},
	{
		name: "SMS",
		note: "Shortened link behind a bank alert"
	},
	{
		name: "Email",
		note: "Lookalike domain, real logo"
	},
	{
		name: "QR",
		note: "Overlaid code on a real payment sticker"
	},
	{
		name: "Voice",
		note: "Synthetic voice quoting real details"
	}
];
/** Answers: what am I actually up against? */
function Threat() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
		id: "threat",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reveal, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eyebrow, {
				className: "mb-8",
				children: "The problem"
			}) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-14 lg:grid-cols-[1.1fr_1fr] lg:gap-24",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reveal, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "display-lg max-w-[14ch] text-balance",
					children: "Scams stopped looking like scams."
				}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reveal, {
					delay: .08,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-6 text-base leading-relaxed text-muted-foreground",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "The spelling is correct. The logo is real. The sender knows your landlord's name. Modern fraud is generated, localised and personalised faster than any blocklist can be updated." }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Blocking is no longer enough. People need to see the manipulation itself — the urgency, the borrowed authority, the impossible reward — so they recognise the next one without us." }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SignalTag, {
								tone: "caution",
								children: "Detection alone teaches nothing"
							})
						]
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-20 grid gap-3 sm:grid-cols-2 lg:grid-cols-3",
				children: CHANNELS.map((channel, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reveal, {
					delay: index * .04,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(GlassPanel, {
						className: "h-full p-6",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "label-mono",
							children: channel.name
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-3 text-sm leading-relaxed text-foreground/85",
							children: channel.note
						})]
					})
				}, channel.name))
			})
		]
	});
}
var PROMISES = [
	{
		title: "It never says only a number",
		body: "Every verdict carries the signals it was built from, the evidence in your own text, and what to do next."
	},
	{
		title: "It admits what it doesn't know",
		body: "Known, likely, possible, unknown. When confidence is thin, ShieldOne says so and recommends caution instead of certainty."
	},
	{
		title: "It leaves you sharper",
		body: "Each scan is a short lesson in manipulation, so the next attempt fails before it reaches us."
	}
];
/** Answers: what kind of intelligence is this? */
function Guardian() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
		id: "guardian",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid gap-16 lg:grid-cols-[0.85fr_1.15fr] lg:gap-24",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reveal, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eyebrow, {
				className: "mb-8",
				children: "The guardian"
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reveal, {
				delay: .06,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
					className: "display-lg text-balance",
					children: ["Not an antivirus.", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "block text-signal",
						children: "A second opinion."
					})]
				})
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "space-y-px overflow-hidden rounded-2xl border border-border",
				children: PROMISES.map((promise, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reveal, {
					delay: index * .07,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
						className: "glass rounded-none p-8 md:p-10",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-baseline gap-6",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "label-mono text-signal",
								children: String(index + 1).padStart(2, "0")
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "display-md",
								children: promise.title
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-4 max-w-[52ch] text-base leading-relaxed text-muted-foreground",
								children: promise.body
							})] })]
						})
					})
				}, promise.title))
			})]
		})
	});
}
var STAGES = [
	["Normalize", "Strip formatting, unify encodings, keep the original for evidence."],
	["Read", "OCR for screenshots and QR payloads; transcripts for voice."],
	["Language", "Detect language and register before anything is judged."],
	["Indicators", "Urgency, authority, fear, greed, relationship pressure."],
	["Rules", "Deterministic checks: shortened links, lookalike domains, OTP asks."],
	["Entities", "Brands, banks, handles, payment IDs, amounts, deadlines."],
	["Community", "Compare against verified reports from people like you."],
	["Reasoning", "Gemini weighs the evidence and writes the explanation."],
	["Confidence", "Stated with its basis — and its limits."],
	["Recommendation", "One clear next action, always reversible."]
];
/** Answers: why is it dangerous, and how did you decide? */
function Reasoning() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
		id: "reasoning",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reveal, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eyebrow, {
				className: "mb-8",
				children: "How ShieldOne thinks"
			}) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reveal, {
				delay: .05,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "display-lg max-w-[18ch] text-balance",
					children: "Ten steps between a message and a verdict."
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
				className: "mt-20 grid gap-x-10 gap-y-0 md:grid-cols-2",
				children: STAGES.map(([title, body], index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reveal, {
					delay: index % 2 * .05,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex gap-6 border-t border-border py-7",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "label-mono pt-1 text-signal",
							children: String(index + 1).padStart(2, "0")
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "font-display text-xl tracking-tight",
							children: title
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 max-w-[46ch] text-sm leading-relaxed text-muted-foreground",
							children: body
						})] })]
					})
				}, title))
			})
		]
	});
}
var SIGNALS = [
	["Urgency", "“within 30 minutes” forces a decision before verification."],
	["Borrowed authority", "Claims a bank name the sending domain does not own."],
	["Shortened link", "Destination hidden behind a redirect chain."],
	["Payment pull", "Asks you to approve a collect request, not receive money."]
];
/** Answers: is this safe — shown, not promised. */
function ScannerTeaser() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
		id: "scanner",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid gap-14 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reveal, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eyebrow, {
					className: "mb-8",
					children: "Live scanner"
				}) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reveal, {
					delay: .06,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "display-lg max-w-[12ch] text-balance",
						children: "The evidence, in your own words."
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reveal, {
					delay: .12,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-8 max-w-[46ch] text-base leading-relaxed text-muted-foreground",
						children: "Paste text, a link, a screenshot or a QR image. ShieldOne highlights the exact fragments that changed its mind, and tells you how sure it is."
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reveal, {
					delay: .18,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-10",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DemoCta, {
							size: "md",
							dot: true
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-4 max-w-[38ch] text-xs leading-relaxed text-muted-foreground",
							children: "Four real scam messages, already analysed. No account needed."
						})]
					})
				})
			] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reveal, {
				delay: .1,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(GlassPanel, {
					className: "p-7 md:p-9",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "label-mono",
								children: "Sample analysis"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SignalTag, {
								tone: "danger",
								children: "Likely fraud · high confidence"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-6 rounded-xl bg-surface/70 p-5 text-sm leading-relaxed",
							children: [
								"Dear customer, your account will be ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("mark", {
									className: "rounded bg-danger/25 px-1 text-danger-foreground",
									children: "suspended within 30 minutes"
								}),
								". Verify now at",
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("mark", {
									className: "rounded bg-danger/25 px-1 text-danger-foreground",
									children: "hdfc-verify.link/x8s"
								}),
								" and approve the",
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("mark", {
									className: "rounded bg-caution/25 px-1 text-caution",
									children: "₹1 collect request"
								}),
								" to restore access."
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-6 space-y-4",
							children: SIGNALS.map(([title, body]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "flex gap-4 border-t border-border pt-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									"aria-hidden": true,
									className: "mt-2 size-1.5 shrink-0 rounded-full bg-signal"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-sm leading-relaxed text-muted-foreground",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-foreground",
										children: [title, ". "]
									}), body]
								})]
							}, title))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-7 text-sm leading-relaxed text-foreground/85",
							children: "Recommendation: do not approve the request. Banks never restore access through a collect. Verify by calling the number on your card."
						})
					]
				})
			})]
		})
	});
}
var CAMPAIGNS = [
	[
		"Refund collect requests",
		"Verified by 128 people",
		"Rising"
	],
	[
		"Fake HR offer letters",
		"Verified by 74 people",
		"Steady"
	],
	[
		"QR overlays at fuel stations",
		"Verified by 41 people",
		"Rising"
	]
];
/** Answers: what is happening right now, and to whom? */
function Intelligence() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
		id: "intelligence",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reveal, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eyebrow, {
				className: "mb-8",
				children: "Threat intelligence"
			}) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-14 lg:grid-cols-[1fr_1fr] lg:gap-24",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reveal, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "display-lg max-w-[14ch] text-balance",
					children: "Every scan makes the next person safer."
				}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reveal, {
					delay: .08,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "max-w-[48ch] text-base leading-relaxed text-muted-foreground",
						children: "Confirmed reports become patterns, patterns become campaigns, and campaigns feed straight back into the scanner. Closer to a threat desk than a feed — evidence attached, claims verified, noise removed."
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-16 grid gap-3 md:grid-cols-3",
				children: CAMPAIGNS.map(([title, meta, trend], index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reveal, {
					delay: index * .05,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(GlassPanel, {
						className: "flex h-full flex-col justify-between gap-8 p-7",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "font-display text-2xl leading-tight tracking-tight",
							children: title
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs text-muted-foreground",
								children: meta
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "label-mono text-signal",
								children: trend
							})]
						})]
					})
				}, title))
			})
		]
	});
}
var SURFACES = [
	{
		index: "01",
		title: "Scanner",
		question: "Is this safe?",
		body: "Paste a message, a link, a screenshot or a QR code. One verdict, the signals behind it, and the next action — never a bare score."
	},
	{
		index: "02",
		title: "Explanation",
		question: "Why is it dangerous?",
		body: "Evidence is highlighted over your own content, so the reasoning is visible where the risk actually lives."
	},
	{
		index: "03",
		title: "Intelligence",
		question: "What is happening now?",
		body: "Verified reports, confirmed patterns and live campaigns — with the noise of a social feed deliberately removed."
	},
	{
		index: "04",
		title: "Learn",
		question: "How do I avoid the next one?",
		body: "Short lessons drawn from the scams actually circulating this week, not generic security theory."
	},
	{
		index: "05",
		title: "Mission control",
		question: "How safe am I?",
		body: "What changed, what needs review, what needs attention today. A calm briefing, not an analytics dashboard."
	},
	{
		index: "06",
		title: "Confidence",
		question: "Can I trust the answer?",
		body: "Every verdict states its confidence and the basis for it. When ShieldOne is unsure, it says so and recommends caution."
	}
];
/** Answers: what is the whole system, and what does each part do for me? */
function Platform() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
		id: "platform",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reveal, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eyebrow, {
				className: "mb-8",
				children: "The platform"
			}) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-14 lg:grid-cols-[1fr_1fr] lg:gap-24",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reveal, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "display-lg max-w-[15ch] text-balance",
					children: "One system. Six answers."
				}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reveal, {
					delay: .08,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "max-w-[48ch] text-base leading-relaxed text-muted-foreground",
						children: "Each surface exists to answer exactly one question. Nothing here is a feature for its own sake — if a screen cannot name the doubt it removes, it does not ship."
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-16 grid gap-3 md:grid-cols-2 lg:grid-cols-3",
				children: SURFACES.map((surface, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reveal, {
					delay: index % 3 * .05,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(GlassPanel, {
						className: "flex h-full flex-col gap-6 p-7 transition-colors duration-500 hover:border-signal/30",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-baseline justify-between gap-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "font-display text-2xl leading-tight tracking-tight",
									children: surface.title
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "label-mono",
									children: surface.index
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-signal",
								children: surface.question
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm leading-relaxed text-muted-foreground",
								children: surface.body
							})
						]
					})
				}, surface.title))
			})
		]
	});
}
var ACCOUNTS = [
	{
		quote: "The message looked exactly like my bank. ShieldOne showed me the domain was registered nine days ago, and I stopped before entering anything.",
		name: "Ananya R.",
		context: "Teacher, Pune",
		outcome: "Phishing avoided"
	},
	{
		quote: "It told me the QR code was a collect request, not a payment. I had never been taught the difference — that one sentence saved ₹18,000.",
		name: "Vikram S.",
		context: "Shop owner, Jaipur",
		outcome: "UPI fraud stopped"
	},
	{
		quote: "What I trust is that it admits when it is unsure. It said low confidence, explained why, and told me to call the company directly.",
		name: "Meera J.",
		context: "Retired, Kochi",
		outcome: "Caution recommended"
	}
];
/** Answers: has this actually helped anyone like me? */
function People() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
		id: "people",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reveal, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eyebrow, {
				className: "mb-8",
				children: "Real people"
			}) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reveal, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "display-lg max-w-[18ch] text-balance",
				children: "The moment before the mistake is the whole product."
			}) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-16 grid gap-3 md:grid-cols-3",
				children: ACCOUNTS.map((account, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reveal, {
					delay: index * .06,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("figure", {
						className: "flex h-full flex-col justify-between gap-10 border-t border-border pt-8",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("blockquote", {
							className: "font-display text-xl leading-snug tracking-tight text-balance",
							children: [
								"“",
								account.quote,
								"”"
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("figcaption", {
							className: "flex flex-col gap-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-sm text-foreground",
									children: account.name
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs text-muted-foreground",
									children: account.context
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "label-mono mt-3 text-signal",
									children: account.outcome
								})
							]
						})]
					})
				}, account.name))
			})
		]
	});
}
/** Answers: what do I do next? One decision, nothing competing with it. */
function FinalCta() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
		id: "start",
		className: "pb-16 md:pb-24",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reveal, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-col items-start gap-10 border-t border-border pt-16 md:flex-row md:items-end md:justify-between",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col gap-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "display-lg max-w-[16ch] text-balance",
					children: "Check something before you trust it."
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "max-w-[44ch] text-sm leading-relaxed text-muted-foreground",
					children: "Paste the message you are unsure about. You will get a verdict, the signals behind it, and an honest confidence — in a few seconds."
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DemoCta, { size: "lg" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AccountCta, {
					size: "lg",
					dot: true
				})]
			})]
		}) })
	});
}
function SiteFooter() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("footer", {
		className: "relative px-6 pb-32 pt-16 md:px-10 lg:px-16",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto flex w-full max-w-[86rem] flex-col gap-8 border-t border-border pt-10",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col gap-6 md:flex-row md:items-center md:justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "font-display text-lg tracking-tight",
					children: ["Shield", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-signal",
						children: "One"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
					"aria-label": "Footer",
					className: "flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-[0.6875rem] uppercase tracking-[0.14em] text-muted-foreground",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/demo",
							className: "transition-colors duration-300 hover:text-foreground",
							children: "Try the scanner"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/auth",
							search: {
								mode: "signup",
								redirect: void 0
							},
							className: "transition-colors duration-300 hover:text-foreground",
							children: "Create account"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SignInLink, { className: "transition-colors duration-300 hover:text-foreground" })
					]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col gap-4 md:flex-row md:items-center md:justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "max-w-[46ch] text-sm text-muted-foreground",
					children: "ShieldOne gives guidance, not guarantees. When confidence is low, we say so — and always recommend the cautious path."
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "label-mono",
					children: ["© ", (/* @__PURE__ */ new Date()).getFullYear()]
				})]
			})]
		})
	});
}
/**
* Owns smooth scrolling for the cinematic surfaces and publishes a single
* normalized progress value that every scroll-driven system reads from.
*/
function useSmoothScroll() {
	const reduced = usePrefersReducedMotion();
	const setProgress = useExperienceStore((s) => s.setProgress);
	(0, import_react.useEffect)(() => {
		if (reduced) {
			const onScroll = () => {
				const max = document.body.scrollHeight - window.innerHeight;
				setProgress(max > 0 ? window.scrollY / max : 0);
			};
			onScroll();
			window.addEventListener("scroll", onScroll, { passive: true });
			return () => window.removeEventListener("scroll", onScroll);
		}
		const lenis = new Lenis({
			duration: 1.15,
			smoothWheel: true
		});
		let frame = 0;
		const raf = (time) => {
			lenis.raf(time);
			frame = requestAnimationFrame(raf);
		};
		frame = requestAnimationFrame(raf);
		lenis.on("scroll", ({ progress }) => setProgress(progress));
		return () => {
			cancelAnimationFrame(frame);
			lenis.destroy();
		};
	}, [reduced, setProgress]);
}
var KEY = "shieldone:redirect";
var SAFE = /^\/[A-Za-z0-9\-._~/]*$/;
/**
* Google sign-in returns to the site origin. If the visitor was originally
* heading somewhere protected, send them on the moment the session exists.
*/
function usePostSignInRedirect() {
	const session = useSessionState();
	const navigate = useNavigate();
	(0, import_react.useEffect)(() => {
		if (session !== "signed-in") return;
		let stored = null;
		try {
			stored = window.sessionStorage.getItem(KEY);
			window.sessionStorage.removeItem(KEY);
		} catch {
			return;
		}
		if (!stored || stored.startsWith("//") || !SAFE.test(stored)) return;
		navigate({
			to: stored,
			replace: true
		});
	}, [session, navigate]);
}
var routes_exports = /* @__PURE__ */ __exportAll({ component: () => Landing });
function Landing() {
	useSmoothScroll();
	usePostSignInRedirect();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "relative min-h-screen overflow-x-clip bg-deep",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
				href: "#main-content",
				className: "sr-only focus:not-sr-only focus:absolute focus:z-50 focus:p-4 focus:bg-primary focus:text-primary-foreground",
				children: "Skip to main content"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(OrganismStage, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				id: "main-content",
				className: "relative z-10",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Hero, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Threat, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Guardian, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reasoning, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScannerTeaser, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Platform, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Intelligence, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(People, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FinalCta, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFooter, {})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NavPill, {})
		]
	});
}
//#endregion
export { useExperienceStore as n, routes_exports as t };
