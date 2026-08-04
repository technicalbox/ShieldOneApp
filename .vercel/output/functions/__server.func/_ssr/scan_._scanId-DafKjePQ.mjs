import "../_libs/firebase.mjs";
import { d as collection, f as doc, n as getDoc, r as getDocs } from "../_libs/@firebase/firestore+[...].mjs";
import { h as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@react-three/drei+[...].mjs";
import { n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { l as auth, r as Route$2, u as db } from "./router-CM8MS-o3.mjs";
import { R as ArrowLeft } from "../_libs/lucide-react.mjs";
import { t as Reveal } from "./reveal-BsKBjyoS.mjs";
import { t as Eyebrow } from "./surfaces-avIefNqQ.mjs";
import { t as Action } from "./action-DtxqfWCY.mjs";
import { t as ScanResult } from "./scan-result-pzbomQqb.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/scan_._scanId-DafKjePQ.js
var import_jsx_runtime = require_jsx_runtime();
async function fetchScan(scanId) {
	const userId = auth.currentUser?.uid;
	if (!userId) throw new Error("Not authenticated.");
	const scanRef = doc(db, `users/${userId}/scans`, scanId);
	const scanSnap = await getDoc(scanRef);
	if (!scanSnap.exists()) throw new Error("That scan could not be found.");
	const scan = scanSnap.data();
	const findingsRef = collection(db, `users/${userId}/scans/${scanId}/findings`);
	const evidence = ((await getDocs(findingsRef)).docs.map((d) => d.data()) ?? []).map((finding) => ({
		quote: finding.evidence_span ?? "",
		tactic: finding.label ?? finding.finding_type,
		explanation: finding.explanation ?? "",
		severity: finding.severity,
		kind: [
			"confirmed",
			"suspicious",
			"missing"
		].includes(finding.finding_type) ? finding.finding_type : "suspicious"
	}));
	return {
		id: scan.id,
		inputType: scan.input_type,
		inputText: scan.input_preview ?? "",
		url: null,
		verdict: scan.verdict,
		verdictLabel: verdictLabel(scan.verdict),
		confidence: Number(scan.confidence),
		summary: scan.summary ?? "",
		evidence,
		reasoning: scan.reasoning ?? [],
		recommendation: scan.recommendation ?? [],
		limitations: scan.limitations ?? [],
		stages: scan.stages ?? [],
		model: scan.model ?? "",
		createdAt: scan.created_at
	};
}
function verdictLabel(verdict) {
	if (verdict === "fraud") return "Likely scam";
	if (verdict === "suspicious") return "Suspicious";
	if (verdict === "safe") return "No fraud signals found";
	return "Not enough information";
}
function ScanDetailPage() {
	const { scanId } = Route$2.useParams();
	const { data, isPending, error } = useQuery({
		queryKey: ["scan", scanId],
		queryFn: () => fetchScan(scanId)
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "grain relative min-h-[100svh] bg-deep",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative z-10 mx-auto w-full max-w-[64rem] px-6 py-12 md:px-10 md:py-16",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Reveal, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/history",
				className: "inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, {
					className: "size-4",
					"aria-hidden": true
				}), "Back to scan history"]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eyebrow, {
				className: "mb-6 mt-6",
				children: "Saved scan"
			})] }), isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "glass rounded-2xl p-8 text-sm text-muted-foreground",
				children: "Loading this scan…"
			}) : error ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				role: "alert",
				className: "glass rounded-2xl p-8",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "label-mono text-danger",
					children: "Unavailable"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-foreground/90",
					children: error instanceof Error ? error.message : "That scan could not be loaded."
				})]
			}) : data ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScanResult, { report: data }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reveal, {
				delay: .1,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "glass mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl p-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "max-w-[42ch] text-sm leading-relaxed text-muted-foreground",
						children: "Got something else you are unsure about? Run another scan, or head back to your dashboard for an overview."
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Action, {
							variant: "signal",
							size: "md",
							asChild: true,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/scan",
								search: { mode: void 0 },
								children: "Scan something else"
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Action, {
							variant: "ghost",
							size: "md",
							asChild: true,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/dashboard",
								children: "Dashboard"
							})
						})]
					})]
				})
			})] }) : null]
		})
	});
}
//#endregion
export { ScanDetailPage as component };
