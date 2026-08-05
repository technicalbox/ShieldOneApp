import { h as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@react-three/drei+[...].mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as Route$4, c as useAuth } from "./router-DUp5wjE5.mjs";
import { O as CircleCheck, R as ArrowLeft, l as ShieldAlert, o as ThumbsUp, s as ThumbsDown } from "../_libs/lucide-react.mjs";
import { t as Reveal } from "./reveal-BsKBjyoS.mjs";
import { o as useVoteReport, r as useThreatReport } from "./queries-D8k7PiWD.mjs";
import { t as Action } from "./action-DtxqfWCY.mjs";
import { t as Skeleton } from "./skeleton-D9W9wFsj.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/intelligence._reportId-CaGFVQbd.js
var import_jsx_runtime = require_jsx_runtime();
function ReportDetailPage() {
	const { reportId } = Route$4.useParams();
	const { user } = useAuth();
	const { data: report, isLoading } = useThreatReport(reportId);
	const voteReport = useVoteReport();
	if (isLoading) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "grain relative min-h-[100svh] bg-deep pb-24 pt-24",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-[48rem] px-6",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-12 w-3/4 rounded-xl bg-surface/20" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "mt-8 h-64 w-full rounded-3xl bg-surface/20" })]
		})
	});
	if (!report) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "grain relative flex min-h-[100svh] items-center justify-center bg-deep",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldAlert, { className: "mx-auto size-12 text-muted-foreground" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-4 text-xl font-medium text-foreground",
					children: "Report not found"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Action, {
					variant: "outline",
					className: "mt-6",
					asChild: true,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/intelligence",
						children: "Back to Intelligence"
					})
				})
			]
		})
	});
	const reporterName = report.profiles?.display_name || "Anonymous User";
	const handleVote = async (type) => {
		if (!user) return;
		try {
			await voteReport.mutateAsync({
				reportId: report.id,
				userId: user.id,
				voteType: type
			});
			toast.success("Vote recorded");
		} catch (err) {
			toast.error("Failed to vote");
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "grain relative min-h-[100svh] bg-deep pb-24 pt-12",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative z-10 mx-auto w-full max-w-[48rem] px-6 md:px-10",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Action, {
					variant: "ghost",
					size: "sm",
					className: "-ml-4 mb-8 gap-2 text-muted-foreground",
					asChild: true,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/intelligence",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "size-4" }), "Back to Hub"]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Reveal, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "inline-flex items-center rounded-full bg-signal/10 px-3 py-1 text-sm font-medium text-signal uppercase tracking-wider",
								children: report.scam_type.replace(/_/g, " ")
							}),
							report.status === "verified" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "inline-flex items-center gap-1.5 rounded-full bg-safe/10 px-3 py-1 text-sm font-medium text-safe",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "size-4" }), "Verified Community Report"]
							}),
							report.status === "pending" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "inline-flex items-center rounded-full bg-surface-raised px-3 py-1 text-sm text-muted-foreground",
								children: "Pending Verification"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "mt-6 font-display text-3xl font-medium leading-[1.1] tracking-tight text-foreground md:text-5xl",
						children: report.title
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-6 flex flex-wrap items-center gap-4 text-sm text-muted-foreground",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex size-6 items-center justify-center rounded-full bg-surface-raised border border-hairline text-[10px] uppercase",
									children: reporterName.slice(0, 2)
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-foreground",
									children: reporterName
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "hidden text-hairline sm:inline",
								children: "•"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: new Intl.DateTimeFormat("en-US", {
								month: "short",
								day: "numeric",
								year: "numeric",
								hour: "numeric",
								minute: "numeric"
							}).format(new Date(report.created_at)) }),
							report.region && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "hidden text-hairline sm:inline",
								children: "•"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Region: ", report.region] })] })
						]
					})
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reveal, {
					delay: .1,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-10 overflow-hidden rounded-3xl border border-hairline bg-surface/20",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-6 md:p-10",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "text-sm font-medium uppercase tracking-wider text-muted-foreground",
									children: "Incident Description"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mt-4 whitespace-pre-wrap text-base leading-relaxed text-foreground/90",
									children: report.description
								})]
							}),
							(report.phone_numbers.length > 0 || report.urls.length > 0 || report.email_addresses.length > 0) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "border-t border-hairline bg-surface/40 p-6 md:p-10",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "text-sm font-medium uppercase tracking-wider text-muted-foreground",
									children: "Known Threat Entities"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-6 grid gap-6 sm:grid-cols-2",
									children: [report.phone_numbers.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "mb-3 text-xs text-muted-foreground",
										children: "Phone Numbers"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
										className: "flex flex-col gap-2",
										children: report.phone_numbers.map((phone, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
											className: "flex items-center gap-2 rounded-xl border border-hairline bg-surface p-3 text-sm text-signal",
											children: phone
										}, i))
									})] }), report.urls.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "mb-3 text-xs text-muted-foreground",
										children: "Malicious URLs"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
										className: "flex flex-col gap-2",
										children: report.urls.map((url, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
											className: "flex items-center gap-2 rounded-xl border border-hairline bg-surface p-3 text-sm text-danger break-all",
											children: url
										}, i))
									})] })]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between border-t border-hairline p-6 bg-surface/10",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-muted-foreground",
									children: "Was this report helpful?"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Action, {
										variant: "outline",
										size: "sm",
										className: "gap-2",
										onClick: () => handleVote("up"),
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ThumbsUp, { className: "size-4" }), report.upvotes]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Action, {
										variant: "outline",
										size: "sm",
										className: "gap-2",
										onClick: () => handleVote("down"),
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ThumbsDown, { className: "size-4" }), report.downvotes]
									})]
								})]
							})
						]
					})
				})
			]
		})
	});
}
//#endregion
export { ReportDetailPage as component };
