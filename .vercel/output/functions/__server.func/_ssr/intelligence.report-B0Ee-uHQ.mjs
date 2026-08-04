import { o as __toESM } from "../_runtime.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { g as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@react-three/drei+[...].mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { c as useAuth } from "./router-vyjqnnaj.mjs";
import { A as CircleAlert, l as ShieldAlert, m as Plus, t as X } from "../_libs/lucide-react.mjs";
import { t as Reveal } from "./reveal-BsKBjyoS.mjs";
import { n as useSubmitReport } from "./queries-D8k7PiWD.mjs";
import { t as Action } from "./action-DtxqfWCY.mjs";
import { a as stringType, i as objectType, n as enumType, t as arrayType } from "../_libs/zod.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/intelligence.report-B0Ee-uHQ.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var SCAM_TYPES = [
	"phishing",
	"impersonation",
	"advance_fee",
	"fake_job",
	"lottery",
	"tech_support",
	"romance",
	"investment",
	"courier",
	"custom_duty",
	"kyc",
	"other"
];
objectType({
	scam_type: enumType(SCAM_TYPES),
	title: stringType().min(5).max(100),
	description: stringType().min(20).max(2e3),
	evidence_urls: arrayType(stringType().url()).optional(),
	phone_numbers: arrayType(stringType()).optional(),
	email_addresses: arrayType(stringType().email()).optional(),
	bank_accounts: arrayType(stringType()).optional(),
	upi_ids: arrayType(stringType()).optional(),
	urls: arrayType(stringType().url()).optional(),
	region: stringType().optional(),
	language: stringType().default("en"),
	linked_scan_id: stringType().uuid().optional()
});
function ReportPage() {
	const { user } = useAuth();
	const navigate = useNavigate();
	const submitReport = useSubmitReport();
	const [scamType, setScamType] = (0, import_react.useState)("phishing");
	const [title, setTitle] = (0, import_react.useState)("");
	const [description, setDescription] = (0, import_react.useState)("");
	const [region, setRegion] = (0, import_react.useState)("");
	const [phoneNumbers, setPhoneNumbers] = (0, import_react.useState)([]);
	const [urls, setUrls] = (0, import_react.useState)([]);
	const [newPhone, setNewPhone] = (0, import_react.useState)("");
	const [newUrl, setNewUrl] = (0, import_react.useState)("");
	const addPhone = () => {
		if (newPhone.trim()) {
			setPhoneNumbers((prev) => [...prev, newPhone.trim()]);
			setNewPhone("");
		}
	};
	const addUrl = () => {
		if (newUrl.trim()) {
			setUrls((prev) => [...prev, newUrl.trim()]);
			setNewUrl("");
		}
	};
	const handleSubmit = async (e) => {
		e.preventDefault();
		if (!user) return;
		if (title.length < 5) {
			toast.error("Please provide a clearer title (at least 5 characters).");
			return;
		}
		if (description.length < 20) {
			toast.error("Please provide more details in the description (at least 20 characters).");
			return;
		}
		try {
			const result = await submitReport.mutateAsync({
				reporter_id: user.id,
				scam_type: scamType,
				title,
				description,
				region: region.trim() || void 0,
				phone_numbers: phoneNumbers,
				urls
			});
			toast.success("Report submitted successfully for verification.");
			navigate({ to: `/intelligence/${result.id}` });
		} catch (error) {
			console.error(error);
			toast.error("Failed to submit the report. Please try again.");
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "grain relative min-h-[100svh] bg-deep pb-24",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative z-10 mx-auto w-full max-w-[48rem] px-6 py-12 md:px-10 md:py-16",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Reveal, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-3 text-signal",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldAlert, { className: "size-6" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-display text-3xl font-medium tracking-tight text-foreground md:text-4xl",
					children: "Report a Scam"
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-4 text-base text-muted-foreground",
				children: "Help protect the community. Submit details about a scam, phishing attempt, or fraud you've encountered."
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reveal, {
				delay: .1,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: handleSubmit,
					className: "mt-10 flex flex-col gap-8 rounded-3xl border border-hairline bg-surface/20 p-6 sm:p-10",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-col gap-6",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "text-lg font-medium text-foreground",
									children: "Incident Details"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid gap-6 sm:grid-cols-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-col gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "text-sm font-medium text-foreground",
											children: "Scam Type"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
											value: scamType,
											onChange: (e) => setScamType(e.target.value),
											className: "h-11 w-full rounded-xl border border-hairline bg-surface/40 px-3 text-sm text-foreground focus:border-signal/40 focus:outline-none",
											children: SCAM_TYPES.map((type) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: type,
												className: "bg-deep",
												children: type.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())
											}, type))
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-col gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "text-sm font-medium text-foreground",
											children: "Region / Country (Optional)"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "text",
											value: region,
											onChange: (e) => setRegion(e.target.value),
											placeholder: "e.g. US, IN, Global",
											className: "h-11 w-full rounded-xl border border-hairline bg-surface/40 px-3 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-signal/40 focus:outline-none"
										})]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-col gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "text-sm font-medium text-foreground",
										children: "Title"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										value: title,
										onChange: (e) => setTitle(e.target.value),
										placeholder: "A short summary of the scam",
										className: "h-11 w-full rounded-xl border border-hairline bg-surface/40 px-3 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-signal/40 focus:outline-none"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-col gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "text-sm font-medium text-foreground",
										children: "Description & Evidence"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
										value: description,
										onChange: (e) => setDescription(e.target.value),
										placeholder: "Describe how the scam works, what they asked for, and any other details...",
										className: "min-h-[120px] w-full resize-y rounded-xl border border-hairline bg-surface/40 p-3 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-signal/40 focus:outline-none"
									})]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("hr", { className: "border-hairline" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-col gap-6",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "text-lg font-medium text-foreground",
									children: "Threat Entities"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 text-sm text-muted-foreground",
									children: "Attach phone numbers, URLs, or other identifiers used by the scammer."
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-col gap-4",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "text-sm font-medium text-foreground",
											children: "Phone Numbers"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "text",
												value: newPhone,
												onChange: (e) => setNewPhone(e.target.value),
												onKeyDown: (e) => {
													if (e.key === "Enter") {
														e.preventDefault();
														addPhone();
													}
												},
												placeholder: "e.g. +1 555 0100",
												className: "h-11 flex-1 rounded-xl border border-hairline bg-surface/40 px-3 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-signal/40 focus:outline-none"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Action, {
												type: "button",
												variant: "outline",
												onClick: addPhone,
												className: "h-11 px-4",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "size-4" })
											})]
										}),
										phoneNumbers.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "flex flex-wrap gap-2",
											children: phoneNumbers.map((phone, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "inline-flex items-center gap-1 rounded-full border border-hairline bg-surface/40 px-3 py-1 text-xs text-foreground",
												children: [phone, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => setPhoneNumbers((prev) => prev.filter((_, idx) => idx !== i)),
													className: "ml-1 text-muted-foreground hover:text-danger",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-3" })
												})]
											}, i))
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-col gap-4",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "text-sm font-medium text-foreground",
											children: "Malicious URLs"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "url",
												value: newUrl,
												onChange: (e) => setNewUrl(e.target.value),
												onKeyDown: (e) => {
													if (e.key === "Enter") {
														e.preventDefault();
														addUrl();
													}
												},
												placeholder: "https://",
												className: "h-11 flex-1 rounded-xl border border-hairline bg-surface/40 px-3 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-signal/40 focus:outline-none"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Action, {
												type: "button",
												variant: "outline",
												onClick: addUrl,
												className: "h-11 px-4",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "size-4" })
											})]
										}),
										urls.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "flex flex-wrap gap-2",
											children: urls.map((url, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "inline-flex items-center gap-1 rounded-full border border-hairline bg-surface/40 px-3 py-1 text-xs text-foreground",
												children: [url, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => setUrls((prev) => prev.filter((_, idx) => idx !== i)),
													className: "ml-1 text-muted-foreground hover:text-danger",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-3" })
												})]
											}, i))
										})
									]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-4 flex items-center justify-between border-t border-hairline pt-6",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-muted-foreground",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "mr-1 inline-block size-3.5" }), "Reports are visible to the community."]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Action, {
								type: "submit",
								variant: "signal",
								size: "lg",
								disabled: submitReport.isPending,
								children: submitReport.isPending ? "Submitting..." : "Submit Report"
							})]
						})
					]
				})
			})]
		})
	});
}
//#endregion
export { ReportPage as component };
