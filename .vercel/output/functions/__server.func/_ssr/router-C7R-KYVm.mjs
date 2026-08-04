import { o as __toESM } from "../_runtime.mjs";
import { o as initializeApp } from "../_libs/@firebase/app+[...].mjs";
import { a as getAuth, c as setPersistence, d as signOut, n as browserLocalPersistence, o as onAuthStateChanged } from "../_libs/firebase__auth.mjs";
import "../_libs/firebase.mjs";
import { f as doc, n as getDoc, p as getFirestore } from "../_libs/@firebase/firestore+[...].mjs";
import { n as getStorage } from "../_libs/firebase__storage.mjs";
import { t as getFunctions } from "../_libs/firebase__functions.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { _ as useRouter, c as HeadContent, d as Outlet, f as lazyRouteComponent, h as Link, k as redirect, m as createRootRouteWithContext, p as createFileRoute, s as Scripts, u as createRouter } from "../_libs/@tanstack/react-router+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@react-three/drei+[...].mjs";
import { t as QueryClient } from "../_libs/tanstack__query-core.mjs";
import { r as QueryClientProvider } from "../_libs/tanstack__react-query.mjs";
import { t as Toaster } from "../_libs/sonner.mjs";
import { t as GoogleGenAI } from "../_libs/@google/genai.mjs";
import { a as getApps, i as cert, n as getAuth$1, o as initializeApp$1, r as getFirestore$1, t as getStorage$1 } from "../_libs/firebase-admin+[...].mjs";
import { a as stringType, i as objectType, n as enumType, r as numberType, t as arrayType } from "../_libs/zod.mjs";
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
//#region node_modules/.nitro/vite/services/ssr/assets/client-CrwiC9lL.js
var app = initializeApp({
	apiKey: "AIzaSyCbP_1O-amDVgiofzPXpa-9aiYv4GAEzjc",
	authDomain: "studio-1341822056-fae2a.firebaseapp.com",
	projectId: "studio-1341822056-fae2a",
	storageBucket: "studio-1341822056-fae2a.firebasestorage.app",
	messagingSenderId: "613216628506",
	appId: "1:613216628506:web:6b67f73e915716c84f46a3"
});
var auth$1 = getAuth(app);
setPersistence(auth$1, browserLocalPersistence);
var db$1 = getFirestore(app);
var storage = getStorage(app);
getFunctions(app);
//#endregion
//#region node_modules/.nitro/vite/services/ssr/assets/router-C7R-KYVm.js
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
			const profileRef = doc(db$1, `users/${userId}/profile`, "main");
			const roleRef = doc(db$1, `users/${userId}/role`, "main");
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
		const unsubscribe = onAuthStateChanged(auth$1, async (user) => {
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
			await signOut(auth$1);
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
var $$splitComponentImporter$17 = () => import("./routes-YHbQYyL0.mjs").then((n) => n.t);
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
var $$splitComponentImporter$16 = () => import("../_authenticated-Bi2C20Ja.mjs");
var Route$18 = createFileRoute("/_authenticated")({
	ssr: false,
	head: () => ({ meta: [{
		name: "robots",
		content: "noindex, nofollow"
	}] }),
	beforeLoad: async ({ location }) => {
		await auth$1.authStateReady();
		if (!auth$1.currentUser) throw redirect({
			to: "/auth",
			search: { redirect: location.pathname },
			replace: true
		});
	},
	component: lazyRouteComponent($$splitComponentImporter$16, "component")
});
var $$splitComponentImporter$15 = () => import("./auth-DMG3RU-x.mjs");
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
		if (auth$1.currentUser) throw redirect({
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
var $$splitComponentImporter$13 = () => import("./reset-password-BWAtelsw.mjs");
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
var $$splitComponentImporter$12 = () => import("./admin-CDm1H1fA.mjs");
var Route$14 = createFileRoute("/_authenticated/admin")({
	head: () => ({ meta: [{ title: "Admin — ShieldOne" }, {
		name: "robots",
		content: "noindex, nofollow"
	}] }),
	component: lazyRouteComponent($$splitComponentImporter$12, "component")
});
var $$splitComponentImporter$11 = () => import("./dashboard-kHXp9ofx.mjs");
var Route$13 = createFileRoute("/_authenticated/dashboard")({
	head: () => ({ meta: [{ title: "Dashboard — ShieldOne" }, {
		name: "robots",
		content: "noindex, nofollow"
	}] }),
	component: lazyRouteComponent($$splitComponentImporter$11, "component")
});
var $$splitComponentImporter$10 = () => import("./history-CIDHJweo.mjs");
var Route$12 = createFileRoute("/_authenticated/history")({
	head: () => ({ meta: [{ title: "Scan history — ShieldOne" }, {
		name: "robots",
		content: "noindex, nofollow"
	}] }),
	component: lazyRouteComponent($$splitComponentImporter$10, "component")
});
var $$splitComponentImporter$9 = () => import("./intelligence-CMD_lS3T.mjs");
var Route$11 = createFileRoute("/_authenticated/intelligence")({
	head: () => ({ meta: [{ title: "Threat Intelligence — ShieldOne" }, {
		name: "description",
		content: "Community reports and global threat intelligence."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter$9, "component")
});
var $$splitComponentImporter$8 = () => import("./notifications-CvM0jnQG.mjs");
var Route$10 = createFileRoute("/_authenticated/notifications")({
	head: () => ({ meta: [{ title: "Notifications — ShieldOne" }, {
		name: "robots",
		content: "noindex, nofollow"
	}] }),
	component: lazyRouteComponent($$splitComponentImporter$8, "component")
});
var $$splitComponentImporter$7 = () => import("./profile-O_SuZQ3B.mjs");
var Route$9 = createFileRoute("/_authenticated/profile")({
	head: () => ({ meta: [{ title: "Your profile — ShieldOne" }, {
		name: "robots",
		content: "noindex, nofollow"
	}] }),
	component: lazyRouteComponent($$splitComponentImporter$7, "component")
});
var $$splitComponentImporter$6 = () => import("./scan-DuGghwqM.mjs");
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
var $$splitComponentImporter$5 = () => import("./settings-DlV4oeOb.mjs");
var Route$7 = createFileRoute("/_authenticated/settings")({
	head: () => ({ meta: [{ title: "Settings — ShieldOne" }, {
		name: "robots",
		content: "noindex, nofollow"
	}] }),
	component: lazyRouteComponent($$splitComponentImporter$5, "component")
});
if (!getApps().length) try {
	if (process.env.FIREBASE_SERVICE_ACCOUNT_KEY) {
		const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY);
		initializeApp$1({ credential: cert(serviceAccount) });
	} else initializeApp$1();
} catch (e) {
	console.warn("Failed to initialize Firebase Admin with service account, falling back to default.", e);
	initializeApp$1();
}
var db = getFirestore$1();
var auth = getAuth$1();
getStorage$1();
var Route$6 = createFileRoute("/api/health")({ server: { handlers: { GET: async () => {
	const status = {
		status: "ok",
		version: "1.0.0",
		timestamp: (/* @__PURE__ */ new Date()).toISOString(),
		services: {
			api: "up",
			firestore: "unknown",
			providers: "unknown",
			gemini: "unknown"
		}
	};
	try {
		await db.collection("health_check").limit(1).get();
		status.services.firestore = "up";
	} catch (e) {
		status.services.firestore = "down";
		status.status = "degraded";
	}
	try {
		const { registry } = await import("./ProviderRegistry-ClguRPuM.mjs");
		const providerCount = registry.getProvidersFor("domain").length + registry.getProvidersFor("ip").length;
		status.services.providers = providerCount > 0 ? "up" : "down";
	} catch (e) {
		status.services.providers = "error";
	}
	if (process.env.GEMINI_API_KEY) status.services.gemini = "configured";
	else {
		status.services.gemini = "missing_key";
		status.status = "degraded";
	}
	const statusCode = status.status === "ok" ? 200 : 503;
	return new Response(JSON.stringify(status), {
		status: statusCode,
		headers: { "Content-Type": "application/json" }
	});
} } } });
var $$splitComponentImporter$4 = () => import("./intelligence._reportId-642ovzS6.mjs");
var Route$5 = createFileRoute("/_authenticated/intelligence/$reportId")({
	head: () => ({ meta: [{ title: "Report Details — ShieldOne" }] }),
	component: lazyRouteComponent($$splitComponentImporter$4, "component")
});
var $$splitComponentImporter$3 = () => import("./intelligence.report-45CFwP_B.mjs");
var Route$4 = createFileRoute("/_authenticated/intelligence/report")({
	head: () => ({ meta: [{ title: "Report a Threat — ShieldOne" }] }),
	component: lazyRouteComponent($$splitComponentImporter$3, "component")
});
var $$splitComponentImporter$2 = () => import("./intelligence.search-Dx_899u5.mjs");
var Route$3 = createFileRoute("/_authenticated/intelligence/search")({
	head: () => ({ meta: [{ title: "Search Threat Database — ShieldOne" }] }),
	component: lazyRouteComponent($$splitComponentImporter$2, "component")
});
var $$splitComponentImporter$1 = () => import("./scan_._scanId-DXrwuPyJ.mjs");
var Route$2 = createFileRoute("/_authenticated/scan_/$scanId")({
	head: () => ({ meta: [{ title: "Scan result — ShieldOne" }, {
		name: "robots",
		content: "noindex, nofollow"
	}] }),
	component: lazyRouteComponent($$splitComponentImporter$1, "component")
});
/**
* Extracts entities from raw text.
*/
function extractEntities(text) {
	const entities = [];
	const phones = text.match(/(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/g);
	if (phones) phones.forEach((p) => entities.push({
		type: "phone",
		value: p
	}));
	const urls = text.match(/https?:\/\/(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_\+.~#?&//=]*)/g);
	if (urls) urls.forEach((u) => entities.push({
		type: "url",
		value: u
	}));
	const emails = text.match(/([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9._-]+)/gi);
	if (emails) emails.forEach((e) => entities.push({
		type: "email",
		value: e
	}));
	const upis = text.match(/[a-zA-Z0-9_.-]+@[a-zA-Z]{3,}/g);
	if (upis) upis.forEach((u) => {
		if (!emails?.includes(u)) entities.push({
			type: "upi",
			value: u
		});
	});
	return entities;
}
var VirusTotalProvider = {
	id: "virustotal",
	name: "VirusTotal",
	supports: (type) => [
		"url",
		"domain",
		"ip"
	].includes(type),
	enrich: async (type, value) => {
		const apiKey = process.env.VIRUSTOTAL_API_KEY;
		if (!apiKey) {
			console.warn("[VirusTotal] Missing API key, skipping enrichment.");
			return null;
		}
		try {
			let endpoint = "";
			if (type === "url") endpoint = `https://www.virustotal.com/api/v3/urls/${Buffer.from(value).toString("base64").replace(/=/g, "")}`;
			else if (type === "domain") endpoint = `https://www.virustotal.com/api/v3/domains/${value}`;
			else if (type === "ip") endpoint = `https://www.virustotal.com/api/v3/ip_addresses/${value}`;
			if (!endpoint) return null;
			const response = await fetch(endpoint, {
				method: "GET",
				headers: {
					"x-apikey": apiKey,
					"Accept": "application/json"
				}
			});
			if (!response.ok) {
				if (response.status === 404) return null;
				throw new Error(`VirusTotal API error: ${response.statusText}`);
			}
			const { data } = await response.json();
			const stats = data?.attributes?.last_analysis_stats || {};
			const maliciousCount = (stats.malicious || 0) + (stats.suspicious || 0);
			const totalCount = (stats.harmless || 0) + (stats.undetected || 0) + maliciousCount;
			const malicious = maliciousCount > 0;
			const score = totalCount > 0 ? Math.round(maliciousCount / totalCount * 100) : 0;
			const tags = [];
			if (malicious) tags.push("malicious_detected");
			if (data?.attributes?.categories) {
				const cats = Object.values(data.attributes.categories);
				tags.push(...Array.from(new Set(cats)).slice(0, 3));
			}
			return {
				provider: "VirusTotal",
				malicious,
				score,
				tags,
				raw_data: { stats }
			};
		} catch (error) {
			console.error("[VirusTotal] Error enriching:", error);
			return null;
		}
	}
};
var AbuseIPDBProvider = {
	id: "abuseipdb",
	name: "AbuseIPDB",
	supports: (type) => type === "ip",
	enrich: async (type, value) => {
		const apiKey = process.env.ABUSEIPDB_API_KEY;
		if (!apiKey) {
			console.warn("[AbuseIPDB] Missing API key, skipping enrichment.");
			return null;
		}
		try {
			const response = await fetch(`https://api.abuseipdb.com/api/v2/check?ipAddress=${value}&maxAgeInDays=90`, {
				method: "GET",
				headers: {
					"Key": apiKey,
					"Accept": "application/json"
				}
			});
			if (!response.ok) throw new Error(`AbuseIPDB API error: ${response.statusText}`);
			const { data } = await response.json();
			const score = data.abuseConfidenceScore || 0;
			const malicious = score >= 50;
			const tags = [];
			if (data.usageType) tags.push(data.usageType);
			if (data.isp) tags.push(data.isp);
			return {
				provider: "AbuseIPDB",
				malicious,
				score,
				tags,
				raw_data: {
					totalReports: data.totalReports,
					countryCode: data.countryCode,
					domain: data.domain
				}
			};
		} catch (error) {
			console.error("[AbuseIPDB] Error enriching:", error);
			return null;
		}
	}
};
var SafeBrowsingProvider = {
	id: "safebrowsing",
	name: "Google Safe Browsing",
	supports: (type) => type === "url",
	enrich: async (type, value) => {
		const apiKey = process.env.SAFEBROWSING_API_KEY;
		if (!apiKey) {
			console.warn("[SafeBrowsing] Missing API key, skipping enrichment.");
			return null;
		}
		try {
			const response = await fetch(`https://safebrowsing.googleapis.com/v4/threatMatches:find?key=${apiKey}`, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					client: {
						clientId: "shieldone-scanner",
						clientVersion: "1.0.0"
					},
					threatInfo: {
						threatTypes: [
							"MALWARE",
							"SOCIAL_ENGINEERING",
							"UNWANTED_SOFTWARE",
							"POTENTIALLY_HARMFUL_APPLICATION"
						],
						platformTypes: ["ANY_PLATFORM"],
						threatEntryTypes: ["URL"],
						threatEntries: [{ url: value }]
					}
				})
			});
			if (!response.ok) throw new Error(`SafeBrowsing API error: ${response.statusText}`);
			const data = await response.json();
			const isMalicious = data.matches && data.matches.length > 0;
			const tags = [];
			if (isMalicious) data.matches.forEach((match) => {
				if (!tags.includes(match.threatType)) tags.push(match.threatType.toLowerCase().replace(/_/g, " "));
			});
			return {
				provider: "Google Safe Browsing",
				malicious: isMalicious,
				score: isMalicious ? 100 : 0,
				tags,
				raw_data: { matches: data.matches || [] }
			};
		} catch (error) {
			console.error("[SafeBrowsing] Error enriching:", error);
			return null;
		}
	}
};
var WhoisProvider = {
	id: "whois_apininjas",
	name: "WHOIS (API Ninjas)",
	supports: (type) => type === "domain",
	enrich: async (type, value) => {
		const apiKey = process.env.API_NINJAS_KEY;
		if (!apiKey) {
			console.warn("[WHOIS] Missing API key, skipping enrichment.");
			return null;
		}
		try {
			const response = await fetch(`https://api.api-ninjas.com/v1/whois?domain=${value}`, {
				method: "GET",
				headers: { "X-Api-Key": apiKey }
			});
			if (!response.ok) throw new Error(`WHOIS API error: ${response.statusText}`);
			const data = await response.json();
			let score = 0;
			let malicious = false;
			const tags = [];
			if (data.creation_date) {
				const creationDate = /* @__PURE__ */ new Date(data.creation_date * 1e3);
				const ageInDays = (Date.now() - creationDate.getTime()) / 864e5;
				if (ageInDays < 30) {
					score = 80;
					malicious = true;
					tags.push("newly_registered");
				} else if (ageInDays < 90) {
					score = 40;
					tags.push("recently_registered");
				}
			}
			if (data.registrar && (data.registrar.toLowerCase().includes("namecheap") || data.registrar.toLowerCase().includes("godaddy"))) tags.push("retail_registrar");
			return {
				provider: "WHOIS",
				malicious,
				score,
				tags,
				raw_data: {
					registrar: data.registrar,
					creation_date: data.creation_date,
					expiration_date: data.expiration_date,
					emails: data.emails
				}
			};
		} catch (error) {
			console.error("[WHOIS] Error enriching:", error);
			return null;
		}
	}
};
var ProviderRegistry = class {
	providers = [];
	constructor() {
		this.register(VirusTotalProvider);
		this.register(AbuseIPDBProvider);
		this.register(SafeBrowsingProvider);
		this.register(WhoisProvider);
	}
	register(provider) {
		this.providers.push(provider);
	}
	getProvidersFor(type) {
		return this.providers.filter((p) => p.supports(type));
	}
	async enrichEntity(type, value) {
		const applicableProviders = this.getProvidersFor(type);
		if (applicableProviders.length === 0) return {};
		const results = {};
		const promises = applicableProviders.map(async (provider) => {
			try {
				const cacheRef = db.collection("enrichment_cache").doc(`${provider.id}_${value}`);
				const cachedDoc = await cacheRef.get();
				if (cachedDoc.exists) {
					const cached = cachedDoc.data();
					if ((Date.now() - new Date(cached?.created_at).getTime()) / 36e5 < 24) {
						results[provider.id] = cached?.result;
						return;
					}
				}
				const timeoutPromise = new Promise((_, reject) => setTimeout(() => reject(/* @__PURE__ */ new Error("Provider timeout")), 5e3));
				const result = await Promise.race([provider.enrich(type, value), timeoutPromise]);
				if (result) {
					results[provider.id] = result;
					await cacheRef.set({
						provider_id: provider.id,
						entity_value: value,
						result,
						created_at: (/* @__PURE__ */ new Date()).toISOString()
					});
				}
			} catch (error) {
				console.error(`Provider ${provider.id} failed to enrich ${value}:`, error);
			}
		});
		await Promise.allSettled(promises);
		return results;
	}
};
var registry = new ProviderRegistry();
/**
* Deterministic pipeline stages.
*
* Each stage is a pure function of one typed input to one typed output, so it
* can be tested alone and new stages (spam, brand verification, WHOIS,
* VirusTotal, threat intel) can be inserted without editing the others.
*/
function runInputStage(request) {
	const text = (request.text ?? "").trim();
	const url = (request.url ?? "").trim() || null;
	return {
		inputType: request.inputType,
		text,
		url,
		hasImage: Boolean(request.imageDataUrl),
		characters: text.length
	};
}
var SCRIPT_TESTS = [
	{
		script: "Devanagari",
		code: "hi",
		name: "Hindi",
		re: /[\u0900-\u097F]/
	},
	{
		script: "Arabic",
		code: "ar",
		name: "Arabic",
		re: /[\u0600-\u06FF]/
	},
	{
		script: "Han",
		code: "zh",
		name: "Chinese",
		re: /[\u4E00-\u9FFF]/
	},
	{
		script: "Cyrillic",
		code: "ru",
		name: "Russian",
		re: /[\u0400-\u04FF]/
	},
	{
		script: "Bengali",
		code: "bn",
		name: "Bengali",
		re: /[\u0980-\u09FF]/
	},
	{
		script: "Tamil",
		code: "ta",
		name: "Tamil",
		re: /[\u0B80-\u0BFF]/
	}
];
function runLanguageStage(input) {
	const text = input.text;
	if (!text) return {
		code: "und",
		name: "Undetermined",
		confidence: 0,
		script: "Unknown"
	};
	for (const test of SCRIPT_TESTS) if (test.re.test(text)) return {
		code: test.code,
		name: test.name,
		confidence: 78,
		script: test.script
	};
	return {
		code: "en",
		name: "English",
		confidence: 72,
		script: "Latin"
	};
}
var SEVERITY_WEIGHT = {
	info: 0,
	low: 6,
	medium: 14,
	high: 22,
	critical: 30
};
var RULES = [
	{
		id: "urgency",
		label: "Urgency pressure",
		severity: "medium",
		kind: "suspicious",
		detail: "Language that pushes for an immediate decision, leaving no time to verify.",
		re: /\b(urgent(?:ly)?|immediately|right now|asap|within \d+ (?:minutes|hours)|last warning|final notice|expires? (?:today|soon))\b/gi
	},
	{
		id: "money",
		label: "Money request",
		severity: "high",
		kind: "confirmed",
		detail: "An explicit amount of money is being requested or promised.",
		re: /(?:₹|rs\.?\s?|inr\s?|\$|usd\s?|€|£)\s?\d[\d,]*(?:\.\d+)?(?:\s?(?:k|lakh|lakhs|crore|million))?/gi
	},
	{
		id: "payment-rails",
		label: "Untraceable payment channel",
		severity: "high",
		kind: "confirmed",
		detail: "Payment methods that cannot be reversed once sent.",
		re: /\b(upi|gift card|google play card|itunes|bitcoin|btc|usdt|crypto|western union|wire transfer|paytm|phonepe|gpay)\b/gi
	},
	{
		id: "credentials",
		label: "Credential harvesting",
		severity: "critical",
		kind: "confirmed",
		detail: "Requests for secrets no legitimate organisation ever asks for.",
		re: /\b(otp|one[- ]time password|cvv|pin\b|password|net ?banking|aadhaar|social security|ssn|seed phrase)\b/gi
	},
	{
		id: "impersonation",
		label: "Relationship or authority impersonation",
		severity: "high",
		kind: "suspicious",
		detail: "Claims to be someone you trust, often with a reason you cannot verify them.",
		re: /\b(this is (?:your|my)? ?(?:dad|mum|mom|son|daughter|boss|manager)|new number|lost my phone|changed my number|from the bank|customs|police|income tax|courier)\b/gi
	},
	{
		id: "secrecy",
		label: "Secrecy request",
		severity: "medium",
		kind: "suspicious",
		detail: "Asking you not to involve anyone else isolates you from a sanity check.",
		re: /\b(don'?t tell|keep this (?:between us|confidential|secret)|do not inform|without telling)\b/gi
	},
	{
		id: "reward",
		label: "Unsolicited reward",
		severity: "medium",
		kind: "suspicious",
		detail: "Winnings, refunds, or offers you never applied for.",
		re: /\b(you (?:have )?won|congratulations|lucky winner|cash ?back|refund approved|claim your|free gift)\b/gi
	},
	{
		id: "threat",
		label: "Threat or consequence",
		severity: "high",
		kind: "suspicious",
		detail: "Warnings of arrest, blocking, or loss designed to trigger panic.",
		re: /\b(account (?:will be )?(?:blocked|suspended|frozen)|legal action|arrest|fine of|blacklist|kyc (?:pending|expired))\b/gi
	},
	{
		id: "shortlink",
		label: "Shortened or masked link",
		severity: "medium",
		kind: "confirmed",
		detail: "Short links hide where you actually land.",
		re: /\b(?:bit\.ly|tinyurl\.com|t\.co|goo\.gl|rb\.gy|cutt\.ly|is\.gd|shorturl\.at)\/\S+/gi
	},
	{
		id: "raw-ip",
		label: "Raw IP address link",
		severity: "high",
		kind: "confirmed",
		detail: "Legitimate services use domain names, not bare IP addresses.",
		re: /https?:\/\/\d{1,3}(?:\.\d{1,3}){3}\S*/gi
	}
];
var SUSPICIOUS_TLDS = /\.(?:zip|mov|top|xyz|click|country|gq|cf|tk|ml|rest|quest|cam|lol)(?:[/:?#]|$)/i;
function runIndicatorStage(input) {
	const haystack = [input.text, input.url ?? ""].filter(Boolean).join("\n");
	const indicators = [];
	for (const rule of RULES) {
		const matches = Array.from(haystack.matchAll(rule.re)).map((m) => m[0]);
		if (matches.length === 0) continue;
		indicators.push({
			id: rule.id,
			label: rule.label,
			kind: rule.kind,
			severity: rule.severity,
			detail: rule.detail,
			matches: Array.from(new Set(matches)).slice(0, 6)
		});
	}
	if (input.url) {
		if (SUSPICIOUS_TLDS.test(input.url)) indicators.push({
			id: "tld",
			label: "High-abuse domain ending",
			kind: "confirmed",
			severity: "medium",
			detail: "This domain ending is heavily used for throwaway phishing sites.",
			matches: [input.url]
		});
		if (/[а-яА-Я]|xn--/.test(input.url)) indicators.push({
			id: "homoglyph",
			label: "Look-alike domain characters",
			kind: "confirmed",
			severity: "high",
			detail: "The address uses characters that imitate a familiar brand name.",
			matches: [input.url]
		});
	}
	return {
		indicators,
		pressure: Math.min(100, indicators.reduce((total, item) => total + SEVERITY_WEIGHT[item.severity], 0))
	};
}
async function runCommunityStage(input) {
	const entities = extractEntities([input.text, input.url ?? ""].filter(Boolean).join("\n"));
	if (entities.length === 0) return {
		checked: true,
		matches: [],
		coverageNote: "No identifiable entities found to check against the community database."
	};
	const snapshot = await db.collection("reports").where("status", "==", "verified").limit(50).get();
	const searchValues = entities.map((e) => e.value.toLowerCase());
	const actualReports = [];
	snapshot.forEach((doc) => {
		const data = doc.data();
		const text = ((data.title || "") + " " + (data.description || "")).toLowerCase();
		if (searchValues.some((val) => text.includes(val)) && actualReports.length < 5) actualReports.push({
			id: doc.id,
			...data
		});
	});
	return {
		checked: true,
		matches: actualReports.map((r) => ({
			source: "ShieldOne Community",
			reference: `Report ${r.id} (${r.scamType || "unknown"})`,
			note: r.title || "No summary provided"
		})),
		coverageNote: actualReports.length > 0 ? `Found ${actualReports.length} related community report(s).` : "Checked community database, no known reports match this message's entities."
	};
}
async function runEnrichmentStage(input) {
	const entities = extractEntities([input.text, input.url ?? ""].filter(Boolean).join("\n"));
	if (entities.length === 0) return {
		performed: false,
		results: {},
		summaryNote: "No URLs, IPs, or domains found to enrich."
	};
	const results = {};
	let totalProviders = 0;
	for (const entity of entities) if (entity.type === "url" || entity.type === "domain" || entity.type === "ip") {
		const enrichmentData = await registry.enrichEntity(entity.type, entity.value);
		if (Object.keys(enrichmentData).length > 0) {
			results[entity.value] = enrichmentData;
			totalProviders += Object.keys(enrichmentData).length;
		}
	}
	return {
		performed: true,
		results,
		summaryNote: `Enriched ${Object.keys(results).length} entities across ${totalProviders} intelligence sources.`
	};
}
var GatewayError = class extends Error {
	status;
	constructor(status, message) {
		super(message);
		this.status = status;
		this.name = "GatewayError";
	}
};
async function callGateway(options) {
	const key = process.env.GEMINI_API_KEY;
	if (!key) throw new GatewayError(500, "GEMINI_API_KEY is missing.");
	const ai = new GoogleGenAI({ apiKey: key });
	const contents = options.messages.map((msg) => {
		let parts = [];
		if (typeof msg.content === "string") parts = [{ text: msg.content }];
		else parts = msg.content.map((part) => {
			if (part.type === "text") return { text: part.text };
			if (part.type === "image_url") {
				const match = part.image_url.url.match(/^data:(image\/\w+);base64,(.*)$/);
				if (match) return { inlineData: {
					mimeType: match[1],
					data: match[2]
				} };
				throw new Error("Unsupported image format");
			}
			return { text: "" };
		});
		return {
			role: msg.role === "system" ? "model" : "user",
			parts
		};
	});
	const response = await ai.models.generateContent({
		model: options.model,
		contents,
		config: {
			maxOutputTokens: options.maxTokens ?? 2400,
			responseMimeType: options.json ? "application/json" : "text/plain"
		}
	});
	if (!response.text) throw new GatewayError(500, "The analysis service returned an empty response.");
	return response.text;
}
/** Models tolerate fenced JSON; strip it before parsing. */
function parseJsonLoose(raw) {
	const candidate = raw.trim().replace(/^```(?:json)?/i, "").replace(/```$/, "").trim();
	try {
		return JSON.parse(candidate);
	} catch {
		const start = candidate.indexOf("{");
		const end = candidate.lastIndexOf("}");
		if (start >= 0 && end > start) return JSON.parse(candidate.slice(start, end + 1));
		throw new Error("The analysis service returned an unreadable response.");
	}
}
/**
* ShieldOne scan contract.
*
* Trust Contract — the scanner never pretends certainty. Every report separates
* confirmed indicators from suspicious patterns and from information we simply
* do not have, and states its limitations as clearly as it states risk.
*/
var SCAN_INPUT_TYPES = [
	"text",
	"url",
	"image",
	"qr"
];
var VERDICTS = [
	"safe",
	"suspicious",
	"fraud",
	"unknown"
];
var SEVERITIES = [
	"info",
	"low",
	"medium",
	"high",
	"critical"
];
/** How sure we are that a signal is real — never collapsed into the score alone. */
var EVIDENCE_KINDS = [
	"confirmed",
	"suspicious",
	"missing"
];
objectType({
	inputType: enumType(SCAN_INPUT_TYPES),
	/** Message text, or the text decoded from a QR code. */
	text: stringType().max(2e4).optional(),
	/** A URL to inspect, or the URL a QR code encodes. */
	url: stringType().max(2048).optional(),
	/** data:image/...;base64,... — used for image OCR only. */
	imageDataUrl: stringType().max(9e6).optional(),
	imageName: stringType().max(200).optional()
});
var OCR_MODEL = "google/gemini-2.5-flash";
var REASONING_MODEL = "google/gemini-2.5-pro";
async function runOcrStage(input) {
	if (!input.imageDataUrl) return {
		performed: false,
		extractedText: null,
		note: "No image was submitted, so there was nothing to read."
	};
	const text = (await callGateway({
		model: OCR_MODEL,
		maxTokens: 1200,
		messages: [{
			role: "system",
			content: "You transcribe text from screenshots exactly as written. Return only the transcription. If the image contains no readable text, return exactly: NO_TEXT_FOUND"
		}, {
			role: "user",
			content: [{
				type: "text",
				text: "Transcribe every piece of text in this image."
			}, {
				type: "image_url",
				image_url: { url: input.imageDataUrl }
			}]
		}]
	})).trim();
	if (!text || text === "NO_TEXT_FOUND") return {
		performed: true,
		extractedText: null,
		note: "No readable text was found in the image. The rest of the analysis has less to work with."
	};
	return {
		performed: true,
		extractedText: text,
		note: `Extracted ${text.length} characters of text from the image.`
	};
}
var reasoningSchema = objectType({
	verdict: enumType(VERDICTS),
	verdictLabel: stringType().min(1).max(60),
	confidence: numberType().min(0).max(100),
	summary: stringType().min(1).max(600),
	evidence: arrayType(objectType({
		quote: stringType().min(1).max(300),
		tactic: stringType().min(1).max(80),
		explanation: stringType().min(1).max(400),
		severity: enumType(SEVERITIES),
		kind: enumType(EVIDENCE_KINDS)
	})).max(12),
	reasoning: arrayType(objectType({
		step: stringType().min(1).max(80),
		detail: stringType().min(1).max(400)
	})).max(8),
	recommendation: arrayType(stringType().min(1).max(240)).max(6),
	limitations: arrayType(stringType().min(1).max(240)).max(6)
});
var SYSTEM_PROMPT = `You are ShieldOne's fraud analyst. You explain, you do not merely classify.

Trust Contract — obey it exactly:
- Never pretend certainty. If the evidence is thin, say so and lower the confidence.
- Distinguish three kinds of signal in every "kind" field:
  "confirmed"  — objectively present in the content (an amount, a link, a request for an OTP)
  "suspicious" — a pattern that suggests manipulation but needs context
  "missing"    — information you would need but do not have
- "limitations" must never be empty. State plainly what you could not verify.
- Quotes in "evidence" must be copied verbatim from the submitted content, character for character, so they can be highlighted in the original. Never paraphrase a quote.
- Recommendations are concrete actions a non-technical person can take today.
- Do not invent senders, companies, breach databases, or community reports.

Verdict values: "safe", "suspicious", "fraud", "unknown". Use "unknown" when there is genuinely not enough to judge.
Confidence is your certainty in the verdict, 0-100. Being unsure is a correct answer.

Reply with JSON only, matching this shape:
{"verdict":"","verdictLabel":"","confidence":0,"summary":"","evidence":[{"quote":"","tactic":"","explanation":"","severity":"info|low|medium|high|critical","kind":"confirmed|suspicious|missing"}],"reasoning":[{"step":"","detail":""}],"recommendation":[""],"limitations":[""]}`;
async function runReasoningStage(input) {
	const content = [input.normalized.text, input.ocr.extractedText ? `Text read from the image:\n${input.ocr.extractedText}` : ""].filter(Boolean).join("\n\n");
	const detected = input.indicators.indicators.length > 0 ? input.indicators.indicators.map((i) => `- ${i.label} (${i.kind}, ${i.severity}) matched: ${i.matches.join(", ")}`).join("\n") : "- none matched";
	const userPrompt = `SUBMITTED CONTENT (${input.normalized.inputType}):
"""
${content || "(no text)"}
"""
${input.normalized.url ? `\nLINK UNDER REVIEW: ${input.normalized.url}` : ""}

DETERMINISTIC PRE-CHECKS (facts, not conclusions):
Language: ${input.language.name} (${input.language.script} script)
Pattern pressure score: ${input.indicators.pressure}/100
Matched patterns:
${detected}
Community reports: ${input.community.checked ? `${input.community.matches.length} match(es)` : "not available — treat as missing information"}
External Intelligence (Enrichment): ${input.enrichment.performed ? JSON.stringify(input.enrichment.results) : "not available"}

Analyse this for the person who received it. Explain why, quote the exact words that carry each tactic, and be explicit about what you cannot know.`;
	const raw = await callGateway({
		model: REASONING_MODEL,
		json: true,
		maxTokens: 2600,
		messages: [{
			role: "system",
			content: SYSTEM_PROMPT
		}, {
			role: "user",
			content: userPrompt
		}]
	});
	const parsed = reasoningSchema.safeParse(parseJsonLoose(raw));
	if (!parsed.success) throw new Error("The analysis came back in an unexpected shape. Please try again.");
	const data = parsed.data;
	const limitations = data.limitations.length > 0 ? data.limitations : ["The sender's real identity cannot be confirmed from this content alone."];
	if (!input.community.checked) limitations.push(input.community.coverageNote);
	return {
		verdict: data.verdict,
		verdictLabel: data.verdictLabel,
		confidence: Math.round(data.confidence),
		summary: data.summary,
		evidence: data.evidence,
		reasoning: data.reasoning,
		recommendation: data.recommendation,
		limitations: limitations.slice(0, 8),
		model: REASONING_MODEL
	};
}
function runRecommendationStage(input) {
	const { reasoning } = input;
	return {
		primary: reasoning.recommendation[0] ?? "Verify this through a channel you already trust before acting on it.",
		steps: reasoning.recommendation.slice(1),
		uncertaintyNote: reasoning.confidence < 60 ? "This verdict is not certain. Treat it as a prompt to verify, not as proof." : "Even at high confidence, verify anything that involves money or credentials."
	};
}
function normalizeEntity(type, value) {
	if (type === "url" || type === "domain") return value.toLowerCase().replace(/^https?:\/\//, "").replace(/\/$/, "");
	return value.toLowerCase();
}
var Route$1 = createFileRoute("/api/scan/stream")({ server: { handlers: { POST: async ({ request }) => {
	const authHeader = request.headers.get("Authorization");
	if (!authHeader?.startsWith("Bearer ")) return new Response("Unauthorized", { status: 401 });
	const idToken = authHeader.split("Bearer ")[1];
	let decodedToken;
	try {
		decodedToken = await auth.verifyIdToken(idToken);
	} catch (e) {
		console.error("Auth verification failed", e);
		return new Response("Unauthorized", { status: 401 });
	}
	const encoder = new TextEncoder();
	const stream = new ReadableStream({ async start(controller) {
		const send = (event) => {
			controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`));
		};
		try {
			const body = await request.json();
			const requestPayload = {
				inputType: body.inputType || "text",
				text: body.text,
				url: body.url,
				imageDataUrl: body.imageDataUrl
			};
			const traces = [];
			const runStage = async (id, label, action, payloadMapper) => {
				const trace = {
					id,
					label,
					status: "running",
					headline: `Running ${label}...`,
					durationMs: 0,
					facts: []
				};
				send({
					type: "stage",
					stage: trace
				});
				const start = Date.now();
				const result = await action();
				const ms = Date.now() - start;
				trace.status = "done";
				trace.durationMs = ms;
				trace.headline = payloadMapper(result);
				traces.push(trace);
				send({
					type: "stage",
					stage: trace
				});
				return result;
			};
			const normalized = await runStage("input", "Input", () => Promise.resolve(runInputStage(requestPayload)), () => "Input normalized");
			const ocr = await runStage("ocr", "OCR", () => runOcrStage({
				imageDataUrl: requestPayload.imageDataUrl || null,
				inputType: normalized.inputType
			}), (res) => res.performed ? "OCR performed" : "No OCR needed");
			const combinedText = [
				normalized.text,
				ocr.extractedText,
				normalized.url
			].filter(Boolean).join("\n\n");
			const [lang, indicators, community, enrichment] = await Promise.all([
				runStage("language", "Language", () => Promise.resolve(runLanguageStage({ text: combinedText })), (res) => `Detected ${res.name}`),
				runStage("indicators", "Threat indicators", () => Promise.resolve(runIndicatorStage({
					text: combinedText,
					url: normalized.url
				})), (res) => `Found ${res.indicators.length} indicators`),
				runStage("community", "Community match", () => runCommunityStage({
					text: combinedText,
					url: normalized.url
				}), (res) => res.coverageNote),
				runStage("enrichment", "External intelligence", () => runEnrichmentStage({
					text: combinedText,
					url: normalized.url
				}), (res) => res.summaryNote)
			]);
			const reasoning = await runStage("reasoning", "AI reasoning", () => runReasoningStage({
				normalized,
				ocr,
				language: lang,
				indicators,
				community,
				enrichment
			}), () => "Reasoning complete");
			reasoning.recommendation = (await runStage("recommendation", "Recommendation", () => Promise.resolve(runRecommendationStage({ reasoning })), () => "Recommendations generated")).steps;
			const scanRef = db.collection("users").doc(decodedToken.uid).collection("scans").doc();
			const entities = extractEntities(combinedText);
			await db.runTransaction(async (transaction) => {
				const entityDocs = [];
				for (const entity of entities) {
					const normalizedVal = normalizeEntity(entity.type, entity.value);
					const entityRef = db.collection("threat_entities").doc(normalizedVal);
					const existingDoc = await transaction.get(entityRef);
					entityDocs.push({
						entity,
						normalizedVal,
						entityRef,
						existingDoc
					});
				}
				const scanData = {
					user_id: decodedToken.uid,
					input_type: normalized.inputType,
					verdict: reasoning.verdict,
					confidence: reasoning.confidence,
					input_preview: combinedText.slice(0, 4e3),
					summary: reasoning.summary,
					recommendation: reasoning.recommendation,
					limitations: reasoning.limitations,
					reasoning: reasoning.reasoning,
					stages: traces,
					model: reasoning.model,
					created_at: (/* @__PURE__ */ new Date()).toISOString()
				};
				transaction.set(scanRef, scanData);
				const findings = reasoning.evidence.map((item) => {
					const start = combinedText.toLowerCase().indexOf(item.quote.toLowerCase());
					return {
						scan_id: scanRef.id,
						finding_type: item.kind,
						label: item.tactic,
						severity: item.severity,
						evidence_span: item.quote,
						explanation: item.explanation,
						span_start: start >= 0 ? start : null,
						span_end: start >= 0 ? start + item.quote.length : null
					};
				});
				for (const finding of findings) {
					const findingRef = scanRef.collection("findings").doc();
					transaction.set(findingRef, finding);
				}
				if (entities.length > 0) {
					const riskIncrement = reasoning.verdict === "fraud" ? 20 : reasoning.verdict === "suspicious" ? 5 : 0;
					for (const { entity, normalizedVal, entityRef, existingDoc } of entityDocs) if (existingDoc.exists) {
						const existing = existingDoc.data();
						transaction.update(entityRef, {
							scan_count: (existing.scan_count || 0) + 1,
							risk_score: Math.min(100, (existing.risk_score || 0) + riskIncrement),
							last_seen: (/* @__PURE__ */ new Date()).toISOString()
						});
					} else transaction.set(entityRef, {
						entity_type: entity.type,
						entity_value: entity.value,
						normalized_value: normalizedVal,
						risk_score: riskIncrement,
						scan_count: 1,
						first_seen: (/* @__PURE__ */ new Date()).toISOString(),
						last_seen: (/* @__PURE__ */ new Date()).toISOString()
					});
				}
			});
			send({
				type: "report",
				report: {
					id: scanRef.id,
					inputType: normalized.inputType,
					inputText: combinedText,
					url: normalized.url,
					verdict: reasoning.verdict,
					verdictLabel: reasoning.verdictLabel,
					confidence: reasoning.confidence,
					summary: reasoning.summary,
					evidence: reasoning.evidence,
					reasoning: reasoning.reasoning,
					recommendation: reasoning.recommendation,
					limitations: reasoning.limitations,
					stages: traces,
					model: reasoning.model,
					createdAt: (/* @__PURE__ */ new Date()).toISOString()
				}
			});
		} catch (error) {
			console.error("Scan pipeline error:", error);
			send({
				type: "error",
				message: error?.message || "The scan could not be completed."
			});
		} finally {
			controller.close();
		}
	} });
	return new Response(stream, { headers: {
		"Content-Type": "text/event-stream; charset=utf-8",
		"Cache-Control": "no-cache, no-transform",
		"Connection": "keep-alive"
	} });
} } } });
var $$splitComponentImporter = () => import("./intelligence.entity._entityId-C_Wrachx.mjs");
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
export { Route$3 as a, Route$17 as c, db$1 as d, storage as f, Route$2 as i, useAuth as l, Route as n, Route$5 as o, __exportAll as p, registry as r, Route$8 as s, router_exports as t, auth$1 as u };
