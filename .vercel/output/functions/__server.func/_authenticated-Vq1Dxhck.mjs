import { o as __toESM } from "./_runtime.mjs";
import { t as cn } from "./_ssr/utils-C_uf36nf.mjs";
import { n as require_react } from "./_libs/@radix-ui/react-compose-refs+[...].mjs";
import { d as Outlet, g as useNavigate, h as Link } from "./_libs/@tanstack/react-router+[...].mjs";
import { y as require_jsx_runtime } from "./_libs/@react-three/drei+[...].mjs";
import { i as useQueryClient } from "./_libs/tanstack__react-query.mjs";
import { c as useAuth } from "./_ssr/router-DUp5wjE5.mjs";
import { n as useAvatarUrl, t as UserAvatar } from "./_ssr/user-avatar-BJRZhE-7.mjs";
import { r as useNotifications } from "./_ssr/queries-Bg5itx7o.mjs";
import { I as Bell, M as ChevronDown, b as LayoutDashboard, f as ScanLine, g as LogOut, n as User, u as Settings, x as History } from "./_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/_authenticated-Vq1Dxhck.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var NAV = [
	{
		to: "/dashboard",
		label: "Dashboard"
	},
	{
		to: "/scan",
		label: "Scanner"
	},
	{
		to: "/history",
		label: "History"
	},
	{
		to: "/admin",
		label: "Admin"
	}
];
/** Top navigation bar for authenticated surfaces. */
function AuthNav() {
	const { user, profile, signOut } = useAuth();
	const navigate = useNavigate();
	const queryClient = useQueryClient();
	const avatarUrl = useAvatarUrl(profile?.avatar_url);
	const { data: notifications } = useNotifications(20);
	const unread = (notifications ?? []).filter((n) => !n.is_read).length;
	const [menuOpen, setMenuOpen] = (0, import_react.useState)(false);
	const menuRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		function handleOutside(e) {
			if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
		}
		function handleEscape(e) {
			if (e.key === "Escape") setMenuOpen(false);
		}
		document.addEventListener("mousedown", handleOutside);
		document.addEventListener("keydown", handleEscape);
		return () => {
			document.removeEventListener("mousedown", handleOutside);
			document.removeEventListener("keydown", handleEscape);
		};
	}, []);
	async function handleSignOut() {
		setMenuOpen(false);
		await queryClient.cancelQueries();
		queryClient.clear();
		await signOut();
		navigate({
			to: "/auth",
			search: {},
			replace: true
		});
	}
	const displayName = profile?.display_name ?? user?.email?.split("@")[0] ?? "Account";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
		className: "sticky top-0 z-50 border-b border-hairline bg-deep/80 backdrop-blur-xl",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto flex h-16 max-w-[86rem] items-center justify-between gap-4 px-6 md:px-10",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-8",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/dashboard",
					className: "font-display text-lg tracking-tight",
					children: ["Shield", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-signal",
						children: "One"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
					"aria-label": "Main",
					className: "hidden items-center gap-1 md:flex",
					children: NAV.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: item.to,
						activeProps: { className: "bg-signal/15 text-signal" },
						inactiveProps: { className: "text-muted-foreground hover:text-foreground" },
						className: "rounded-pill px-4 py-2 font-mono text-[0.6875rem] uppercase tracking-[0.14em] transition-colors duration-300",
						children: item.label
					}, item.to))
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/notifications",
					"aria-label": unread > 0 ? `Notifications, ${unread} unread` : "Notifications",
					className: "relative flex size-9 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors duration-300 hover:border-signal/40 hover:text-foreground",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, {
						className: "size-4",
						"aria-hidden": true
					}), unread > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-hidden": true,
						className: "absolute right-1.5 top-1.5 size-2 rounded-full bg-signal ring-2 ring-deep"
					}) : null]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative",
					ref: menuRef,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: () => setMenuOpen((v) => !v),
						"aria-expanded": menuOpen,
						"aria-haspopup": "menu",
						className: "flex items-center gap-2.5 rounded-pill border border-border px-2 py-1.5 pr-3 transition-colors duration-300 hover:border-signal/40",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserAvatar, {
								url: avatarUrl,
								name: displayName,
								size: "size-7",
								className: "text-xs"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "hidden max-w-[12ch] truncate text-sm text-foreground sm:block",
								children: displayName
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, {
								className: cn("size-4 text-muted-foreground transition-transform duration-300", menuOpen && "rotate-180"),
								"aria-hidden": true
							})
						]
					}), menuOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						role: "menu",
						className: "glass absolute right-0 top-full mt-2 w-60 rounded-xl p-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "border-b border-hairline px-3 py-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "truncate text-sm font-medium text-foreground",
									children: displayName
								}), user?.email && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "truncate text-xs text-muted-foreground",
									children: user.email
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "py-1 md:hidden",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MenuItem, {
										icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LayoutDashboard, { className: "size-4" }),
										label: "Dashboard",
										to: "/dashboard",
										onClick: () => setMenuOpen(false)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MenuItem, {
										icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScanLine, { className: "size-4" }),
										label: "Scanner",
										to: "/scan",
										onClick: () => setMenuOpen(false)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MenuItem, {
										icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(History, { className: "size-4" }),
										label: "History",
										to: "/history",
										onClick: () => setMenuOpen(false)
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "py-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MenuItem, {
									icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(User, { className: "size-4" }),
									label: "Profile",
									to: "/profile",
									onClick: () => setMenuOpen(false)
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MenuItem, {
									icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Settings, { className: "size-4" }),
									label: "Settings",
									to: "/settings",
									onClick: () => setMenuOpen(false)
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "border-t border-hairline pt-1",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									role: "menuitem",
									onClick: () => void handleSignOut(),
									className: "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-danger transition-colors duration-200 hover:bg-danger/10",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, {
										className: "size-4",
										"aria-hidden": true
									}), "Sign out"]
								})
							})
						]
					})]
				})]
			})]
		})
	});
}
function MenuItem({ icon, label, to, onClick }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
		to,
		role: "menuitem",
		onClick,
		className: "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-foreground/80 transition-colors duration-200 hover:bg-surface-raised hover:text-foreground",
		children: [icon, label]
	});
}
function AuthenticatedLayout() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-[100svh] bg-deep",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthNav, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {})]
	});
}
//#endregion
export { AuthenticatedLayout as component };
