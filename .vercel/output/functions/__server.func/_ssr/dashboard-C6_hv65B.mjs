import { t as cn } from "./utils-C_uf36nf.mjs";
import { h as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@react-three/drei+[...].mjs";
import { c as useAuth } from "./router-D0M7RLnG.mjs";
import { a as useScans, i as useSafetySummary, n as useMarkNotificationRead, o as verdictLabel, r as useNotifications, t as relativeTime } from "./queries-D4imn0Vu.mjs";
import { C as FileImage, I as Bell, L as ArrowRight, N as Check, c as ShieldCheck, f as ScanLine, p as QrCode, x as History, y as Link2, z as Activity } from "../_libs/lucide-react.mjs";
import { t as Reveal } from "./reveal-BsKBjyoS.mjs";
import { r as SignalTag, t as Eyebrow } from "./surfaces-avIefNqQ.mjs";
import { t as ShieldGlow } from "./shield-glow-1hESHHnT.mjs";
import { t as Action } from "./action-DtxqfWCY.mjs";
import { i as verdictTone } from "./types-DY3RdHPq.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/dashboard-C6_hv65B.js
var import_jsx_runtime = require_jsx_runtime();
/** Personalized greeting plus an honest one-line state. */
function WelcomeSection({ displayName, loading }) {
	const hour = (/* @__PURE__ */ new Date()).getHours();
	const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
	const { summary } = useSafetySummary();
	const total = summary?.total ?? 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reveal, {
		delay: .05,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "display-md text-balance",
			children: loading ? "Welcome to ShieldOne" : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				greeting,
				", ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-signal",
					children: displayName
				})
			] })
		}), total > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "mt-3 max-w-[52ch] text-sm leading-relaxed text-muted-foreground",
			children: [
				"You have run ",
				total,
				" ",
				total === 1 ? "scan" : "scans",
				". Everything below is built from those results —",
				" ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/history",
					className: "text-signal hover:text-signal-dim",
					children: "see the full history"
				}),
				"."
			]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "mt-3 max-w-[56ch] text-sm leading-relaxed text-muted-foreground",
			children: [
				"You haven't scanned anything yet. Start with something you're unsure about, or",
				" ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/demo",
					className: "text-signal hover:text-signal-dim",
					children: "see how ShieldOne works"
				}),
				" ",
				"on four real scams first."
			]
		})] })
	});
}
/**
* Safety status — the headline question "How safe am I?"
* Every number here is counted from the user's own scan rows.
*/
function SafetyStatus() {
	const { summary, isPending } = useSafetySummary();
	const hasScans = Boolean(summary && summary.total > 0);
	const latest = summary?.latest ?? null;
	const headline = !hasScans ? "No scans yet" : summary.flagged === 0 ? "Nothing risky in your scans" : `${summary.flagged} of ${summary.total} scans were flagged`;
	const tone = !hasScans ? "unknown" : summary.fraud > 0 ? "danger" : summary.suspicious > 0 ? "caution" : "safe";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reveal, {
		delay: .1,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			"aria-labelledby": "safety-heading",
			className: "glass rounded-2xl p-6 md:p-8",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-start justify-between gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "label-mono mb-3",
					children: "Safety status"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "safety-heading",
					className: "font-display text-2xl font-medium tracking-tight text-foreground",
					children: isPending ? "Reading your history…" : headline
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SignalTag, {
					tone,
					children: hasScans ? "From your scans" : "Awaiting data"
				})]
			}), hasScans ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
				className: "mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "Scans run",
						value: summary.total
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "Clear",
						value: summary.safe,
						tone: "safe"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "Suspicious",
						value: summary.suspicious,
						tone: "caution"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "Likely scam",
						value: summary.fraud,
						tone: "danger"
					})
				]
			}), latest ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/scan/$scanId",
				params: { scanId: latest.id },
				className: "mt-5 flex items-center justify-between gap-4 rounded-xl border border-hairline bg-surface/40 p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-signal/30",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "label-mono",
						children: "Most recent scan"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-2 text-sm text-foreground",
						children: [
							verdictLabel[latest.verdict],
							" ·",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-muted-foreground",
								children: [
									Math.round(Number(latest.confidence)),
									"% confidence ·",
									" ",
									relativeTime(latest.created_at)
								]
							})
						]
					}),
					latest.summary ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 line-clamp-2 max-w-[60ch] text-xs leading-relaxed text-muted-foreground",
						children: latest.summary
					}) : null
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, {
					className: "size-4 shrink-0 text-muted-foreground",
					"aria-hidden": true
				})]
			}) : null] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-6 flex items-center gap-4 rounded-xl border border-hairline bg-surface/40 p-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex size-12 shrink-0 items-center justify-center rounded-full bg-unknown/15",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, {
						className: "size-6 text-unknown",
						"aria-hidden": true
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-foreground",
					children: "Your safety profile is built from your scan history."
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-1 text-xs leading-relaxed text-muted-foreground",
					children: [
						"Run your first scan to get a personalized safety assessment, or",
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/demo",
							className: "text-signal hover:text-signal-dim",
							children: "see how ShieldOne works"
						}),
						" ",
						"on four real scams first."
					]
				})] })]
			})]
		})
	});
}
function Stat({ label, value, tone }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-xl border border-hairline bg-surface/40 p-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
			className: `font-display text-2xl font-medium tracking-tight ${tone === "safe" ? "text-safe" : tone === "caution" ? "text-caution" : tone === "danger" ? "text-danger" : "text-foreground"}`,
			children: value
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
			className: "mt-1 font-mono text-[0.625rem] uppercase tracking-[0.14em] text-muted-foreground",
			children: label
		})]
	});
}
var ACTIONS = [
	{
		mode: "text",
		icon: ScanLine,
		label: "Scan text",
		desc: "Paste a message or email"
	},
	{
		mode: "url",
		icon: Link2,
		label: "Check a link",
		desc: "Verify a URL before clicking"
	},
	{
		mode: "image",
		icon: FileImage,
		label: "Read a screenshot",
		desc: "Extract and analyse the text"
	},
	{
		mode: "qr",
		icon: QrCode,
		label: "Scan a QR code",
		desc: "Inspect before you scan"
	}
];
/** Quick action cards — each opens the scanner already on the right input mode. */
function QuickActions() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reveal, {
		delay: .15,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			"aria-labelledby": "actions-heading",
			className: "glass rounded-2xl p-6 md:p-8",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "label-mono mb-4",
					children: "Quick actions"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "actions-heading",
					className: "font-display text-xl font-medium tracking-tight text-foreground",
					children: "Run a scan"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-5 grid grid-cols-2 gap-3",
					children: ACTIONS.map(({ icon: Icon, label, desc, mode }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/scan",
						search: { mode },
						className: "group relative rounded-xl border border-hairline bg-surface/40 p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-signal/30",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mb-3 flex size-9 items-center justify-center rounded-lg bg-signal/12 text-signal",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
									className: "size-5",
									"aria-hidden": true
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm font-medium text-foreground",
								children: label
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-0.5 text-xs text-muted-foreground",
								children: desc
							})
						]
					}, label))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Action, {
					asChild: true,
					variant: "signal",
					size: "md",
					dot: true,
					className: "mt-5 w-full justify-center",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/scan",
						search: { mode: "text" },
						children: "Open the scanner"
					})
				})
			]
		})
	});
}
/** Scan history preview — real rows, with a route through to the full history. */
function ScanHistory() {
	const { data: scans } = useScans(8);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reveal, {
		delay: .2,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			"aria-labelledby": "history-heading",
			className: "glass rounded-2xl p-6 md:p-8",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(History, {
						className: "size-5 text-signal",
						"aria-hidden": true
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "history-heading",
						className: "font-display text-xl font-medium tracking-tight text-foreground",
						children: "Scan history"
					})]
				}), scans && scans.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/history",
					className: "font-mono text-[0.625rem] uppercase tracking-[0.14em] text-signal hover:text-signal-dim",
					children: "View all history"
				}) : null]
			}), scans && scans.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-6 flex flex-col gap-2",
				children: scans.map((scan) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/scan/$scanId",
					params: { scanId: scan.id },
					className: "flex flex-col gap-2 rounded-xl border border-hairline bg-surface/30 p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-signal/30",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SignalTag, {
							tone: verdictTone[scan.verdict],
							children: scan.verdict
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "font-mono text-[0.625rem] uppercase tracking-[0.14em] text-muted-foreground/70",
							children: [
								scan.input_type,
								" · ",
								Math.round(Number(scan.confidence)),
								"% ·",
								" ",
								relativeTime(scan.created_at)
							]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "line-clamp-2 text-sm leading-relaxed text-foreground/85",
						children: scan.summary || scan.input_preview || "Scan result"
					})]
				}) }, scan.id))
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-6 flex flex-col items-center gap-4 rounded-xl border border-dashed border-hairline py-12 text-center",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex size-12 items-center justify-center rounded-full bg-surface-raised",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(History, {
							className: "size-6 text-muted-foreground",
							"aria-hidden": true
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-foreground",
						children: "No scans yet"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 max-w-[36ch] text-xs leading-relaxed text-muted-foreground",
						children: "Your scan results will appear here with verdicts, confidence levels, and the evidence behind them."
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/scan",
						className: "font-mono text-[0.625rem] uppercase tracking-[0.14em] text-signal hover:text-signal-dim",
						children: "Run your first scan"
					})
				]
			})]
		})
	});
}
/** Notifications — real rows from the user's own notification feed. */
function NotificationsPanel() {
	const { data: notifications, isPending } = useNotifications(5);
	const markRead = useMarkNotificationRead();
	const items = notifications ?? [];
	const unread = items.filter((n) => !n.is_read);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reveal, {
		delay: .25,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			"aria-labelledby": "notifications-heading",
			className: "glass rounded-2xl p-6 md:p-8",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, {
						className: "size-5 text-signal",
						"aria-hidden": true
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "notifications-heading",
						className: "font-display text-xl font-medium tracking-tight text-foreground",
						children: "Notifications"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "font-mono text-[0.625rem] uppercase tracking-[0.14em] text-muted-foreground",
					children: [unread.length, " new"]
				})]
			}), isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-6 text-sm text-muted-foreground",
				children: "Loading…"
			}) : items.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-6 flex flex-col gap-2",
				children: items.map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: cn("rounded-xl border p-4", n.is_read ? "border-hairline bg-surface/20" : "border-signal/25 bg-signal/[0.06]"),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-start justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-foreground",
								children: n.title
							}), !n.is_read ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => markRead.mutate([n.id]),
								"aria-label": `Mark "${n.title}" as read`,
								className: "shrink-0 text-muted-foreground transition-colors hover:text-signal",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
									className: "size-4",
									"aria-hidden": true
								})
							}) : null]
						}),
						n.body ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-xs leading-relaxed text-muted-foreground",
							children: n.body
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 font-mono text-[0.625rem] uppercase tracking-[0.14em] text-muted-foreground/70",
							children: relativeTime(n.created_at)
						})
					]
				}, n.id))
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/notifications",
				className: "mt-5 inline-block font-mono text-[0.625rem] uppercase tracking-[0.14em] text-signal hover:text-signal-dim",
				children: "View all notifications"
			})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-6 flex flex-col items-center gap-4 rounded-xl border border-dashed border-hairline py-12 text-center",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex size-12 items-center justify-center rounded-full bg-surface-raised",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, {
						className: "size-6 text-muted-foreground",
						"aria-hidden": true
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-foreground",
					children: "All clear"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 max-w-[32ch] text-xs leading-relaxed text-muted-foreground",
					children: "You will be notified here about emerging threats, scan results, and safety updates."
				})] })]
			})]
		})
	});
}
/** Recent activity — the user's own scan events, newest first. */
function RecentActivity() {
	const { data: scans, isPending } = useScans(5);
	const items = scans ?? [];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reveal, {
		delay: .18,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			"aria-labelledby": "activity-heading",
			className: "glass rounded-2xl p-6 md:p-8",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Activity, {
						className: "size-5 text-signal",
						"aria-hidden": true
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "activity-heading",
						className: "font-display text-xl font-medium tracking-tight text-foreground",
						children: "Recent activity"
					})]
				}), items.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/history",
					className: "font-mono text-[0.625rem] uppercase tracking-[0.14em] text-signal hover:text-signal-dim",
					children: "View all"
				}) : null]
			}), isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-6 text-sm text-muted-foreground",
				children: "Loading your activity…"
			}) : items.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
				className: "mt-6 flex flex-col",
				children: items.map((scan, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "relative pl-8",
					children: [
						i < items.length - 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							"aria-hidden": true,
							className: "absolute left-[7px] top-6 h-[calc(100%-1rem)] w-px bg-hairline"
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							"aria-hidden": true,
							className: "absolute left-1 top-4 size-2.5 rounded-full border border-signal/50 bg-deep"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/scan/$scanId",
							params: { scanId: scan.id },
							className: "group flex items-center justify-between gap-4 py-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm text-foreground",
								children: [
									"Scanned ",
									scan.input_type,
									" · ",
									verdictLabel[scan.verdict]
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-0.5 font-mono text-[0.625rem] uppercase tracking-[0.14em] text-muted-foreground/70",
								children: relativeTime(scan.created_at)
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SignalTag, {
									tone: verdictTone[scan.verdict],
									children: scan.verdict
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, {
									className: "size-4 text-muted-foreground transition-transform duration-300 group-hover:translate-x-0.5",
									"aria-hidden": true
								})]
							})]
						})
					]
				}, scan.id))
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-6 flex flex-col items-center gap-4 rounded-xl border border-dashed border-hairline py-10 text-center",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex size-12 items-center justify-center rounded-full bg-surface-raised",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Activity, {
							className: "size-6 text-muted-foreground",
							"aria-hidden": true
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-foreground",
						children: "Nothing here yet"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 max-w-[36ch] text-xs leading-relaxed text-muted-foreground",
						children: "Every scan you run appears here with its verdict, so you can retrace what you checked and when."
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/scan",
						className: "font-mono text-[0.625rem] uppercase tracking-[0.14em] text-signal hover:text-signal-dim",
						children: "Run your first scan"
					})
				]
			})]
		})
	});
}
/**
* Dashboard shell — no scanner logic, no analytics, no fake data.
* Every empty state points the user toward their first scan.
* Answers: How safe am I?
*/
function DashboardShell() {
	const { profile, loading } = useAuth();
	const displayName = profile?.display_name ?? "there";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "grain relative min-h-[100svh] overflow-hidden bg-deep",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldGlow, {
			count: 600,
			className: "opacity-40"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative z-10 mx-auto w-full max-w-[86rem] px-6 py-12 md:px-10 md:py-16",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reveal, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eyebrow, {
					className: "mb-4",
					children: "Dashboard"
				}) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WelcomeSection, {
					displayName,
					loading
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col gap-6 lg:col-span-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SafetyStatus, {}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RecentActivity, {}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScanHistory, {})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col gap-6",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuickActions, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotificationsPanel, {})]
					})]
				})
			]
		})]
	});
}
function DashboardPage() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashboardShell, {});
}
//#endregion
export { DashboardPage as component };
