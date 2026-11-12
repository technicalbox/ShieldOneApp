import { t as cn } from "./utils-C_uf36nf.mjs";
import { h as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@react-three/drei+[...].mjs";
import { n as useMarkNotificationRead, r as useNotifications, t as relativeTime } from "./queries-B4Cu9VQj.mjs";
import { F as CheckCheck, L as Bell, P as Check } from "../_libs/lucide-react.mjs";
import { t as Reveal } from "./reveal-BsKBjyoS.mjs";
import { t as Eyebrow } from "./surfaces-avIefNqQ.mjs";
import { t as Action } from "./action-BWPlMupC.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/notifications-epvOMyoz.js
var import_jsx_runtime = require_jsx_runtime();
function NotificationsPage() {
	const { data: notifications, isPending } = useNotifications();
	const markRead = useMarkNotificationRead();
	const items = notifications ?? [];
	const unread = items.filter((n) => !n.is_read);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "grain relative min-h-[100svh] bg-deep",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative z-10 mx-auto w-full max-w-[56rem] px-6 py-12 md:px-10 md:py-16",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Reveal, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eyebrow, {
				className: "mb-4",
				children: "Notifications"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-end justify-between gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-display text-4xl font-medium leading-[1.05] tracking-tight text-foreground md:text-5xl",
					children: "What needs your attention."
				}), unread.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => markRead.mutate(unread.map((n) => n.id)),
					disabled: markRead.isPending,
					className: "inline-flex items-center gap-2 rounded-pill border border-hairline px-4 py-2 font-mono text-[0.6875rem] uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:border-signal/40 hover:text-foreground disabled:opacity-50",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CheckCheck, {
						className: "size-4",
						"aria-hidden": true
					}), "Mark all read"]
				}) : null]
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-10",
				children: isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "Loading…"
				}) : items.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reveal, {
					delay: .08,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "glass flex flex-col items-center gap-5 rounded-2xl py-16 text-center",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex size-14 items-center justify-center rounded-full bg-surface-raised",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, {
									className: "size-6 text-muted-foreground",
									"aria-hidden": true
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-display text-xl font-medium tracking-tight text-foreground",
								children: "Nothing to report"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 max-w-[44ch] text-sm leading-relaxed text-muted-foreground",
								children: "Scan results that need follow-up and emerging threats relevant to you will arrive here. Silence means there is nothing outstanding."
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Action, {
								variant: "glass",
								size: "md",
								asChild: true,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/dashboard",
									children: "Back to dashboard"
								})
							})
						]
					})
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "flex flex-col gap-3",
					children: items.map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
						className: cn("glass rounded-2xl p-5 md:p-6", !n.is_read && "border-signal/25 bg-signal/[0.06]"),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-start justify-between gap-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm font-medium text-foreground",
									children: n.title
								}),
								n.body ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1.5 text-sm leading-relaxed text-muted-foreground",
									children: n.body
								}) : null,
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-3 font-mono text-[0.625rem] uppercase tracking-[0.14em] text-muted-foreground/70",
									children: relativeTime(n.created_at)
								})
							] }), !n.is_read ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => markRead.mutate([n.id]),
								className: "inline-flex shrink-0 items-center gap-2 rounded-pill border border-hairline px-3 py-1.5 font-mono text-[0.625rem] uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:border-signal/40 hover:text-signal",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
									className: "size-3.5",
									"aria-hidden": true
								}), "Read"]
							}) : null]
						})
					}, n.id))
				})
			})]
		})
	});
}
//#endregion
export { NotificationsPage as component };
