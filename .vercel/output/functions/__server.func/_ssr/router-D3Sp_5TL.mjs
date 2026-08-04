import { o as __toESM } from "../_runtime.mjs";
import { o as initializeApp } from "../_libs/@firebase/app+[...].mjs";
import { f as signOut, i as connectAuthEmulator, l as setPersistence, n as browserLocalPersistence, o as getAuth, s as onAuthStateChanged } from "../_libs/firebase__auth.mjs";
import "../_libs/firebase.mjs";
import { f as connectFirestoreEmulator, m as getFirestore, n as getDoc, p as doc } from "../_libs/@firebase/firestore+[...].mjs";
import { r as getStorage, t as connectStorageEmulator } from "../_libs/firebase__storage.mjs";
import { n as getFunctions, t as connectFunctionsEmulator } from "../_libs/firebase__functions.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { _ as useRouter, c as HeadContent, d as Outlet, f as lazyRouteComponent, h as Link, k as redirect, m as createRootRouteWithContext, p as createFileRoute, s as Scripts, u as createRouter } from "../_libs/@tanstack/react-router+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@react-three/drei+[...].mjs";
import { t as QueryClient } from "../_libs/tanstack__query-core.mjs";
import { r as QueryClientProvider } from "../_libs/tanstack__react-query.mjs";
import { t as Toaster } from "../_libs/sonner.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/rolldown-runtime-D7D4PA-g.js
var __defProp = Object.defineProperty;
var __exportAll = (all, no_symbols) => {
	let target = {};
	for (var name in all) __defProp(target, name, {
		get: all[name],
		enumerable: true
	});
	if (!no_symbols) __defProp(target, Symbol.toStringTag, { value: "Module" });
	return target;
};
//#endregion
//#region node_modules/.nitro/vite/services/ssr/assets/client-B165y2mH.js
var app = initializeApp({
	apiKey: "AIzaSyCbP_1O-amDVgiofzPXpa-9aiYv4GAEzjc",
	authDomain: "studio-1341822056-fae2a.firebaseapp.com",
	projectId: "studio-1341822056-fae2a",
	storageBucket: "studio-1341822056-fae2a.firebasestorage.app",
	messagingSenderId: "613216628506",
	appId: "1:613216628506:web:6b67f73e915716c84f46a3"
});
var auth = getAuth(app);
setPersistence(auth, browserLocalPersistence);
var db = getFirestore(app);
var storage = getStorage(app);
var functions = getFunctions(app);
connectAuthEmulator(auth, "http://localhost:9099");
connectFirestoreEmulator(db, "localhost", 8080);
connectFunctionsEmulator(functions, "localhost", 5001);
connectStorageEmulator(storage, "localhost", 9199);
//#endregion
//#region node_modules/.nitro/vite/services/ssr/assets/router-D3Sp_5TL.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var styles_default = "/assets/styles-CTxfxqK6.css";
var AuthContext = (0, import_react.createContext)(null);
var UNAUTHED_STATE = {
	user: null,
	profile: null,
	role: null,
	loading: false
};
function AuthProvider({ children }) {
	const [state, setState] = (0, import_react.useState)({
		...UNAUTHED_STATE,
		loading: true
	});
	async function loadProfile(userId) {
		try {
			const profileRef = doc(db, `users/${userId}/profile`, "main");
			const roleRef = doc(db, `users/${userId}/role`, "main");
			const [profileSnap, roleSnap] = await Promise.all([getDoc(profileRef), getDoc(roleRef)]);
			setState((prev) => ({
				...prev,
				profile: profileSnap.exists() ? profileSnap.data() : null,
				role: roleSnap.exists() ? roleSnap.data() : null
			}));
		} catch (e) {
			console.error("Failed to load profile:", e);
		}
	}
	(0, import_react.useEffect)(() => {
		let mounted = true;
		const unsubscribe = onAuthStateChanged(auth, async (user) => {
			if (!mounted) return;
			if (user) {
				setState({
					user,
					profile: null,
					role: null,
					loading: true
				});
				await loadProfile(user.uid);
				if (mounted) setState((prev) => ({
					...prev,
					loading: false
				}));
			} else setState(UNAUTHED_STATE);
		});
		return () => {
			mounted = false;
			unsubscribe();
		};
	}, []);
	const value = (0, import_react.useMemo)(() => ({
		...state,
		signOut: async () => {
			await signOut(auth);
			setState(UNAUTHED_STATE);
		},
		refreshProfile: async () => {
			if (state.user) await loadProfile(state.user.uid);
		}
	}), [state]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthContext.Provider, {
		value,
		children
	});
}
function useAuth() {
	const ctx = (0, import_react.useContext)(AuthContext);
	if (!ctx) throw new Error("useAuth must be used within AuthProvider");
	return ctx;
}
var Toaster$1 = ({ ...props }) => {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Toaster, {
		className: "toaster group",
		toastOptions: { classNames: {
			toast: "group toast group-[.toaster]:bg-background group-[.toaster]:text-foreground group-[.toaster]:border-border group-[.toaster]:shadow-lg",
			description: "group-[.toast]:text-muted-foreground",
			actionButton: "group-[.toast]:bg-primary group-[.toast]:text-primary-foreground",
			cancelButton: "group-[.toast]:bg-muted group-[.toast]:text-muted-foreground"
		} },
		...props
	});
};
function NotFoundComponent() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex min-h-screen items-center justify-center bg-background px-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-md text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-7xl font-bold text-foreground",
					children: "404"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mt-4 text-xl font-semibold text-foreground",
					children: "Page not found"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted-foreground",
					children: "The page you're looking for doesn't exist or has been moved."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-6",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/",
						className: "inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90",
						children: "Go home"
					})
				})
			]
		})
	});
}
function ErrorComponent({ error, reset }) {
	console.error(error);
	const router = useRouter();
	(0, import_react.useEffect)(() => {
		console.error("Root boundary caught:", error);
	}, [error]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex min-h-screen items-center justify-center bg-background px-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-md text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-xl font-semibold tracking-tight text-foreground",
					children: "This page didn't load"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted-foreground",
					children: "Something went wrong on our end. You can try refreshing or head back home."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 flex flex-wrap justify-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => {
							router.invalidate();
							reset();
						},
						className: "inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90",
						children: "Try again"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: "/",
						className: "inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent",
						children: "Go home"
					})]
				})
			]
		})
	});
}
var Route$20 = createRootRouteWithContext()({
	head: () => ({
		meta: [
			{ charSet: "utf-8" },
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1"
			},
			{
				name: "theme-color",
				content: "#05070A"
			}
		],
		links: [
			{
				rel: "stylesheet",
				href: styles_default
			},
			{
				rel: "preconnect",
				href: "https://fonts.googleapis.com"
			},
			{
				rel: "preconnect",
				href: "https://fonts.gstatic.com",
				crossOrigin: "anonymous"
			},
			{
				rel: "stylesheet",
				href: "https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400;12..96,500;12..96,600&family=DM+Sans:wght@400;500&family=JetBrains+Mono:wght@400;500&display=swap"
			},
			{
				rel: "icon",
				href: "/favicon.ico",
				type: "image/x-icon"
			}
		]
	}),
	shellComponent: RootShell,
	component: RootComponent,
	notFoundComponent: NotFoundComponent,
	errorComponent: ErrorComponent
});
function RootShell({ children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("html", {
		lang: "en",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("head", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeadContent, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("body", { children: [children, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scripts, {})] })]
	});
}
function RootComponent() {
	const { queryClient } = Route$20.useRouteContext();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QueryClientProvider, {
		client: queryClient,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AuthProvider, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Toaster$1, { position: "top-center" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				"aria-live": "polite",
				"aria-atomic": "true",
				className: "sr-only",
				id: "global-live-region"
			})
		] })
	});
}
var $$splitComponentImporter$17 = () => import("./routes-CQWU8Tk_.mjs").then((n) => n.t);
var TITLE$1 = "ShieldOne — Know what to trust before you tap";
var DESCRIPTION$1 = "ShieldOne is an AI companion that detects phishing, UPI fraud, QR scams and fake offers — and explains the exact signals behind every verdict.";
var Route$19 = createFileRoute("/")({
	head: () => ({ meta: [
		{ title: TITLE$1 },
		{
			name: "description",
			content: DESCRIPTION$1
		},
		{
			property: "og:title",
			content: TITLE$1
		},
		{
			property: "og:description",
			content: DESCRIPTION$1
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary_large_image"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$17, "component")
});
var $$splitComponentImporter$16 = () => import("../_authenticated-Dt0SYNH6.mjs");
var Route$18 = createFileRoute("/_authenticated")({
	ssr: false,
	head: () => ({ meta: [{
		name: "robots",
		content: "noindex, nofollow"
	}] }),
	beforeLoad: async ({ location }) => {
		await auth.authStateReady();
		if (!auth.currentUser) throw redirect({
			to: "/auth",
			search: { redirect: location.pathname },
			replace: true
		});
	},
	component: lazyRouteComponent($$splitComponentImporter$16, "component")
});
var $$splitComponentImporter$15 = () => import("./auth-B6zYtR2l.mjs");
var SAFE_REDIRECT = /^\/[A-Za-z0-9\-._~/]*$/;
function safeRedirect(value) {
	if (typeof value !== "string" || !value) return void 0;
	if (value.startsWith("//") || !SAFE_REDIRECT.test(value)) return void 0;
	if (value === "/auth") return void 0;
	return value;
}
var Route$17 = createFileRoute("/auth")({
	ssr: false,
	validateSearch: (search) => ({
		redirect: safeRedirect(search["redirect"]),
		mode: search["mode"] === "signup" ? "signup" : void 0
	}),
	head: () => ({ meta: [
		{ title: "Sign in — ShieldOne" },
		{
			name: "description",
			content: "Sign in or create your ShieldOne account."
		},
		{
			name: "robots",
			content: "noindex, nofollow"
		}
	] }),
	beforeLoad: async ({ search }) => {
		if (auth.currentUser) throw redirect({
			to: search.redirect ?? "/dashboard",
			replace: true
		});
	},
	component: lazyRouteComponent($$splitComponentImporter$15, "component")
});
var $$splitComponentImporter$14 = () => import("./demo-CIzCHpLC.mjs");
var TITLE = "See ShieldOne read a real scam — Demo";
var DESCRIPTION = "Walk through four real scam messages and see the exact evidence, reasoning and recommendation ShieldOne produced for each one. No sign-in needed.";
var Route$16 = createFileRoute("/demo")({
	head: () => ({ meta: [
		{ title: TITLE },
		{
			name: "description",
			content: DESCRIPTION
		},
		{
			property: "og:title",
			content: TITLE
		},
		{
			property: "og:description",
			content: DESCRIPTION
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary_large_image"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$14, "component")
});
var $$splitComponentImporter$13 = () => import("./reset-password-B1O-P5_5.mjs");
var Route$15 = createFileRoute("/reset-password")({
	head: () => ({ meta: [
		{ title: "Reset password — ShieldOne" },
		{
			name: "description",
			content: "Reset your ShieldOne account password."
		},
		{
			name: "robots",
			content: "noindex, nofollow"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$13, "component")
});
var $$splitComponentImporter$12 = () => import("./admin-D2exiU94.mjs");
var Route$14 = createFileRoute("/_authenticated/admin")({
	head: () => ({ meta: [{ title: "Admin — ShieldOne" }, {
		name: "robots",
		content: "noindex, nofollow"
	}] }),
	component: lazyRouteComponent($$splitComponentImporter$12, "component")
});
var $$splitComponentImporter$11 = () => import("./dashboard-BrhX1EiK.mjs");
var Route$13 = createFileRoute("/_authenticated/dashboard")({
	head: () => ({ meta: [{ title: "Dashboard — ShieldOne" }, {
		name: "robots",
		content: "noindex, nofollow"
	}] }),
	component: lazyRouteComponent($$splitComponentImporter$11, "component")
});
var $$splitComponentImporter$10 = () => import("./history-nNDwyRCL.mjs");
var Route$12 = createFileRoute("/_authenticated/history")({
	head: () => ({ meta: [{ title: "Scan history — ShieldOne" }, {
		name: "robots",
		content: "noindex, nofollow"
	}] }),
	component: lazyRouteComponent($$splitComponentImporter$10, "component")
});
var $$splitComponentImporter$9 = () => import("./intelligence-BuejoD_4.mjs");
var Route$11 = createFileRoute("/_authenticated/intelligence")({
	head: () => ({ meta: [{ title: "Threat Intelligence — ShieldOne" }, {
		name: "description",
		content: "Community reports and global threat intelligence."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter$9, "component")
});
var $$splitComponentImporter$8 = () => import("./notifications-C_ttL6fm.mjs");
var Route$10 = createFileRoute("/_authenticated/notifications")({
	head: () => ({ meta: [{ title: "Notifications — ShieldOne" }, {
		name: "robots",
		content: "noindex, nofollow"
	}] }),
	component: lazyRouteComponent($$splitComponentImporter$8, "component")
});
var $$splitComponentImporter$7 = () => import("./profile-BLdXyIme.mjs");
var Route$9 = createFileRoute("/_authenticated/profile")({
	head: () => ({ meta: [{ title: "Your profile — ShieldOne" }, {
		name: "robots",
		content: "noindex, nofollow"
	}] }),
	component: lazyRouteComponent($$splitComponentImporter$7, "component")
});
var $$splitComponentImporter$6 = () => import("./scan-B_gk2YUm.mjs");
var MODES = [
	"text",
	"url",
	"image",
	"qr"
];
var Route$8 = createFileRoute("/_authenticated/scan")({
	validateSearch: (search) => ({ mode: MODES.includes(search["mode"]) ? search["mode"] : void 0 }),
	head: () => ({ meta: [
		{ title: "Scan a message — ShieldOne" },
		{
			name: "description",
			content: "Check a message, link, screenshot, or QR code and see exactly why ShieldOne considers it risky."
		},
		{
			name: "robots",
			content: "noindex, nofollow"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$6, "component")
});
var $$splitComponentImporter$5 = () => import("./settings-B70CVi83.mjs");
var Route$7 = createFileRoute("/_authenticated/settings")({
	head: () => ({ meta: [{ title: "Settings — ShieldOne" }, {
		name: "robots",
		content: "noindex, nofollow"
	}] }),
	component: lazyRouteComponent($$splitComponentImporter$5, "component")
});
var Route$6 = createFileRoute("/api/health")({ server: { handlers: { GET: async () => {
	const endpoint = `http://127.0.0.1:5001/studio-1341822056-fae2a/us-central1/health`;
	try {
		const proxyRes = await fetch(endpoint, { method: "GET" });
		return new Response(proxyRes.body, {
			status: proxyRes.status,
			headers: { "Content-Type": "application/json" }
		});
	} catch (error) {
		console.error("Failed to proxy health endpoint", error);
		return new Response(JSON.stringify({ error: "Health proxy failed" }), {
			status: 500,
			headers: { "Content-Type": "application/json" }
		});
	}
} } } });
var $$splitComponentImporter$4 = () => import("./intelligence._reportId-ljLSAin7.mjs");
var Route$5 = createFileRoute("/_authenticated/intelligence/$reportId")({
	head: () => ({ meta: [{ title: "Report Details — ShieldOne" }] }),
	component: lazyRouteComponent($$splitComponentImporter$4, "component")
});
var $$splitComponentImporter$3 = () => import("./intelligence.report-CN5cVLJD.mjs");
var Route$4 = createFileRoute("/_authenticated/intelligence/report")({
	head: () => ({ meta: [{ title: "Report a Threat — ShieldOne" }] }),
	component: lazyRouteComponent($$splitComponentImporter$3, "component")
});
var $$splitComponentImporter$2 = () => import("./intelligence.search-yYsUEAyu.mjs");
var Route$3 = createFileRoute("/_authenticated/intelligence/search")({
	head: () => ({ meta: [{ title: "Search Threat Database — ShieldOne" }] }),
	component: lazyRouteComponent($$splitComponentImporter$2, "component")
});
var $$splitComponentImporter$1 = () => import("./scan_._scanId-Ddzhuzl3.mjs");
var Route$2 = createFileRoute("/_authenticated/scan_/$scanId")({
	head: () => ({ meta: [{ title: "Scan result — ShieldOne" }, {
		name: "robots",
		content: "noindex, nofollow"
	}] }),
	component: lazyRouteComponent($$splitComponentImporter$1, "component")
});
var Route$1 = createFileRoute("/api/scan/stream")({ server: { handlers: { POST: async ({ request }) => {
	const endpoint = `http://127.0.0.1:5001/studio-1341822056-fae2a/us-central1/scanStream`;
	try {
		const proxyRes = await fetch(endpoint, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				Authorization: request.headers.get("Authorization") || ""
			},
			body: await request.text()
		});
		return new Response(proxyRes.body, {
			status: proxyRes.status,
			headers: {
				"Content-Type": "text/event-stream; charset=utf-8",
				"Cache-Control": "no-cache, no-transform",
				Connection: "keep-alive"
			}
		});
	} catch (error) {
		console.error("Failed to proxy scanStream", error);
		return new Response("Scan pipeline proxy failed", { status: 500 });
	}
} } } });
var $$splitComponentImporter = () => import("./intelligence.entity._entityId-ChfCIVW4.mjs");
var Route = createFileRoute("/_authenticated/intelligence/entity/$entityId")({
	head: () => ({ meta: [{ title: "Entity Details — ShieldOne" }] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
var IndexRoute = Route$19.update({
	id: "/",
	path: "/",
	getParentRoute: () => Route$20
});
var AuthenticatedRoute = Route$18.update({
	id: "/_authenticated",
	getParentRoute: () => Route$20
});
var AuthRoute = Route$17.update({
	id: "/auth",
	path: "/auth",
	getParentRoute: () => Route$20
});
var DemoRoute = Route$16.update({
	id: "/demo",
	path: "/demo",
	getParentRoute: () => Route$20
});
var ResetPasswordRoute = Route$15.update({
	id: "/reset-password",
	path: "/reset-password",
	getParentRoute: () => Route$20
});
var AuthenticatedAdminRoute = Route$14.update({
	id: "/admin",
	path: "/admin",
	getParentRoute: () => AuthenticatedRoute
});
var AuthenticatedDashboardRoute = Route$13.update({
	id: "/dashboard",
	path: "/dashboard",
	getParentRoute: () => AuthenticatedRoute
});
var AuthenticatedHistoryRoute = Route$12.update({
	id: "/history",
	path: "/history",
	getParentRoute: () => AuthenticatedRoute
});
var AuthenticatedIntelligenceRoute = Route$11.update({
	id: "/intelligence",
	path: "/intelligence",
	getParentRoute: () => AuthenticatedRoute
});
var AuthenticatedNotificationsRoute = Route$10.update({
	id: "/notifications",
	path: "/notifications",
	getParentRoute: () => AuthenticatedRoute
});
var AuthenticatedProfileRoute = Route$9.update({
	id: "/profile",
	path: "/profile",
	getParentRoute: () => AuthenticatedRoute
});
var AuthenticatedScanRoute = Route$8.update({
	id: "/scan",
	path: "/scan",
	getParentRoute: () => AuthenticatedRoute
});
var AuthenticatedSettingsRoute = Route$7.update({
	id: "/settings",
	path: "/settings",
	getParentRoute: () => AuthenticatedRoute
});
var ApiHealthRoute = Route$6.update({
	id: "/api/health",
	path: "/api/health",
	getParentRoute: () => Route$20
});
var AuthenticatedIntelligenceReportIdRoute = Route$5.update({
	id: "/$reportId",
	path: "/$reportId",
	getParentRoute: () => AuthenticatedIntelligenceRoute
});
var AuthenticatedIntelligenceReportRoute = Route$4.update({
	id: "/report",
	path: "/report",
	getParentRoute: () => AuthenticatedIntelligenceRoute
});
var AuthenticatedIntelligenceSearchRoute = Route$3.update({
	id: "/search",
	path: "/search",
	getParentRoute: () => AuthenticatedIntelligenceRoute
});
var AuthenticatedScanScanIdRoute = Route$2.update({
	id: "/scan_/$scanId",
	path: "/scan/$scanId",
	getParentRoute: () => AuthenticatedRoute
});
var ApiScanStreamRoute = Route$1.update({
	id: "/api/scan/stream",
	path: "/api/scan/stream",
	getParentRoute: () => Route$20
});
var AuthenticatedIntelligenceRouteChildren = {
	AuthenticatedIntelligenceReportIdRoute,
	AuthenticatedIntelligenceReportRoute,
	AuthenticatedIntelligenceSearchRoute,
	AuthenticatedIntelligenceEntityEntityIdRoute: Route.update({
		id: "/entity/$entityId",
		path: "/entity/$entityId",
		getParentRoute: () => AuthenticatedIntelligenceRoute
	})
};
var AuthenticatedRouteChildren = {
	AuthenticatedAdminRoute,
	AuthenticatedDashboardRoute,
	AuthenticatedHistoryRoute,
	AuthenticatedIntelligenceRoute: AuthenticatedIntelligenceRoute._addFileChildren(AuthenticatedIntelligenceRouteChildren),
	AuthenticatedNotificationsRoute,
	AuthenticatedProfileRoute,
	AuthenticatedScanRoute,
	AuthenticatedSettingsRoute,
	AuthenticatedScanScanIdRoute
};
var rootRouteChildren = {
	IndexRoute,
	AuthenticatedRoute: AuthenticatedRoute._addFileChildren(AuthenticatedRouteChildren),
	AuthRoute,
	DemoRoute,
	ResetPasswordRoute,
	ApiHealthRoute,
	ApiScanStreamRoute
};
var routeTree = Route$20._addFileChildren(rootRouteChildren)._addFileTypes();
var router_exports = /* @__PURE__ */ __exportAll({ getRouter: () => getRouter });
var getRouter = () => {
	const queryClient = new QueryClient();
	return createRouter({
		routeTree,
		context: { queryClient },
		scrollRestoration: true,
		defaultPreloadStaleTime: 0
	});
};
//#endregion
export { Route$5 as a, useAuth as c, storage as d, __exportAll as f, Route$3 as i, auth as l, Route as n, Route$8 as o, Route$2 as r, Route$17 as s, router_exports as t, db as u };
