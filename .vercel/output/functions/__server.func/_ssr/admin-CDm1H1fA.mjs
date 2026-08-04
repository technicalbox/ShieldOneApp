import { o as __toESM } from "../_runtime.mjs";
import "../_libs/firebase.mjs";
import { a as orderBy, c as updateDoc, d as collection, f as doc, l as where, o as query, r as getDocs } from "../_libs/@firebase/firestore+[...].mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@react-three/drei+[...].mjs";
import { n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { d as db, l as useAuth, u as auth } from "./router-C7R-KYVm.mjs";
import { k as CircleCheckBig, l as ShieldAlert, w as CircleX } from "../_libs/lucide-react.mjs";
import { t as Reveal } from "./reveal-BsKBjyoS.mjs";
import { t as Eyebrow } from "./surfaces-avIefNqQ.mjs";
import { t as useGraphData } from "./queries-D8k7PiWD.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/admin-CDm1H1fA.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var ThreatGraph = import_react.lazy(() => import("./threat-graph-LFI9SFQd.mjs").then((m) => ({ default: m.ThreatGraph })));
function AdminDashboard() {
	const { profile } = useAuth();
	const [isAdmin, setIsAdmin] = import_react.useState(false);
	const [loadingAdmin, setLoadingAdmin] = import_react.useState(true);
	import_react.useEffect(() => {
		const user = auth.currentUser;
		if (user) user.getIdTokenResult().then((idTokenResult) => {
			setIsAdmin(!!idTokenResult.claims.admin);
			setLoadingAdmin(false);
		}).catch(() => setLoadingAdmin(false));
		else setLoadingAdmin(false);
	}, []);
	const { data: graphData, isLoading: graphLoading } = useGraphData();
	const { data: pendingReports, refetch } = useQuery({
		queryKey: ["admin", "pending_reports"],
		queryFn: async () => {
			const reportsRef = collection(db, "reports");
			const q = query(reportsRef, where("status", "==", "pending"), orderBy("created_at", "desc"));
			return (await getDocs(q)).docs.map((d) => ({
				id: d.id,
				...d.data()
			}));
		}
	});
	const handleStatusUpdate = async (id, status) => {
		const reportRef = doc(db, "reports", id);
		await updateDoc(reportRef, { status });
		refetch();
	};
	if (loadingAdmin) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "grain relative min-h-[100svh] bg-deep p-8 flex items-center justify-center",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-muted-foreground",
			children: "Checking authorization..."
		})
	});
	if (!isAdmin) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "grain relative min-h-[100svh] bg-deep p-8",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-danger",
			children: "Unauthorized."
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "grain relative min-h-[100svh] bg-deep",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative z-10 mx-auto w-full max-w-[86rem] px-6 py-12 md:px-10 md:py-16",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Reveal, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eyebrow, {
				className: "mb-4",
				children: "Admin Dashboard"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-3xl font-display font-medium text-foreground tracking-tight",
				children: "System Management"
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-12 grid grid-cols-1 lg:grid-cols-3 gap-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "lg:col-span-2 flex flex-col gap-6",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "glass p-6 rounded-2xl h-[500px] flex flex-col",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-lg font-medium text-foreground mb-4",
							children: "Intelligence Graph"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex-grow w-full rounded-xl overflow-hidden border border-hairline bg-black",
							children: graphLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex h-full items-center justify-center text-sm text-muted-foreground",
								children: "Loading graph data..."
							}) : graphData ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
								fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex h-full items-center justify-center text-sm text-muted-foreground",
									children: "Loading graph..."
								}),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ThreatGraph, {
									data: graphData,
									className: "w-full h-full"
								})
							}) : null
						})]
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col gap-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "glass p-6 rounded-2xl",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 mb-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldAlert, { className: "size-5 text-signal" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-lg font-medium text-foreground",
								children: "Community Moderation"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-col gap-3",
							children: pendingReports && pendingReports.length > 0 ? pendingReports.map((report) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-3 bg-surface/40 rounded-xl border border-hairline",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex justify-between items-start",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm font-medium text-foreground truncate max-w-[150px]",
											children: report.title
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[10px] uppercase font-mono tracking-wider text-muted-foreground bg-surface px-2 py-0.5 rounded",
											children: report.scam_type
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-2 text-xs text-muted-foreground line-clamp-2",
										children: report.description
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mt-3 flex gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											onClick: () => handleStatusUpdate(report.id, "verified"),
											className: "flex-1 bg-safe/10 text-safe text-xs font-medium py-1.5 rounded-lg border border-safe/20 hover:bg-safe/20 transition-colors flex items-center justify-center gap-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheckBig, { className: "size-3" }), " Approve"]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											onClick: () => handleStatusUpdate(report.id, "rejected"),
											className: "flex-1 bg-danger/10 text-danger text-xs font-medium py-1.5 rounded-lg border border-danger/20 hover:bg-danger/20 transition-colors flex items-center justify-center gap-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, { className: "size-3" }), " Reject"]
										})]
									})
								]
							}, report.id)) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted-foreground text-center py-4",
								children: "No pending reports."
							})
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "glass p-6 rounded-2xl",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-lg font-medium text-foreground mb-2",
								children: "Flag Overrides"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground mb-4",
								children: "Manage manual overrides for domains and IPs."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-surface/40 p-4 rounded-xl border border-hairline flex flex-col gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-foreground/80 font-mono flex justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "example-scam.com" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-danger",
										children: "MALICIOUS"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-foreground/80 font-mono flex justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "good-site.org" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-safe",
										children: "SAFE"
									})]
								})]
							})
						]
					})]
				})]
			})]
		})
	});
}
//#endregion
export { AdminDashboard as component };
