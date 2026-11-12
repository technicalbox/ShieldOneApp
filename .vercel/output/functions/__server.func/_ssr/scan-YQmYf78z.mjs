import { o as __toESM } from "../_runtime.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import "../_libs/firebase.mjs";
import { C as doc, S as collection, _ as runTransaction } from "../_libs/@firebase/firestore+[...].mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { h as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { y as require_jsx_runtime } from "../_libs/@react-three/drei+[...].mjs";
import { l as auth, o as Route$6, u as db } from "./router-CuN4v-Rq.mjs";
import { I as Camera, S as History, b as Link2, f as ScanLine, p as QrCode, r as Upload, t as X, w as FileImage, z as ArrowLeft } from "../_libs/lucide-react.mjs";
import { t as Reveal } from "./reveal-BsKBjyoS.mjs";
import { t as Eyebrow } from "./surfaces-avIefNqQ.mjs";
import { n as CameraResultType, r as CameraSource, t as Camera$1 } from "../_libs/@capacitor/camera+[...].mjs";
import { t as isNativePlatform } from "./platform-C6OtflB9.mjs";
import { t as ShieldGlow } from "./shield-glow-7H9Rs9-W.mjs";
import { t as Action } from "./action-BWPlMupC.mjs";
import { t as PipelineView } from "./pipeline-view-BlqQQuMn.mjs";
import { t as ScanResult } from "./scan-result-pzbomQqb.mjs";
import { t as require_jsQR } from "../_libs/jsqr.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/scan-YQmYf78z.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var import_jsQR = /* @__PURE__ */ __toESM(require_jsQR());
/**
* Captures an image directly using the native device camera.
* Returns null if not running in a native platform or if user cancels.
*/
async function capturePhotoFromCamera() {
	if (!isNativePlatform()) return null;
	try {
		const photo = await Camera$1.getPhoto({
			quality: 85,
			allowEditing: false,
			resultType: CameraResultType.DataUrl,
			source: CameraSource.Camera
		});
		if (!photo.dataUrl) return null;
		return {
			dataUrl: photo.dataUrl,
			name: `camera-${Date.now()}.${photo.format || "jpeg"}`
		};
	} catch (err) {
		const msg = err?.message || String(err);
		if (msg.includes("User cancelled") || msg.includes("cancelled")) return null;
		throw new Error(`Camera error: ${msg}`);
	}
}
var MODES = [
	{
		id: "text",
		label: "Text",
		icon: ScanLine,
		hint: "Paste a message, email, or SMS"
	},
	{
		id: "url",
		label: "Link",
		icon: Link2,
		hint: "Check a link before you open it"
	},
	{
		id: "image",
		label: "Image",
		icon: FileImage,
		hint: "Upload a screenshot to read"
	},
	{
		id: "qr",
		label: "QR code",
		icon: QrCode,
		hint: "Upload a QR image to decode it"
	}
];
var SAMPLE = "Hi Dad, I lost my phone so this is my new number. I'm in trouble and need ₹20,000 urgently — please send it by UPI now and don't tell mum.";
var MAX_IMAGE_BYTES = 6291456;
async function downscaleAndOptimizeImage(dataUrl) {
	return new Promise((resolve) => {
		const img = new Image();
		img.onload = () => {
			const maxDim = 1600;
			if (img.width <= maxDim && img.height <= maxDim && dataUrl.length < 15e5) {
				resolve(dataUrl);
				return;
			}
			const scale = Math.min(maxDim / img.width, maxDim / img.height, 1);
			const canvas = document.createElement("canvas");
			canvas.width = Math.round(img.width * scale);
			canvas.height = Math.round(img.height * scale);
			const ctx = canvas.getContext("2d");
			if (!ctx) {
				resolve(dataUrl);
				return;
			}
			ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
			resolve(canvas.toDataURL("image/jpeg", .85));
		};
		img.onerror = () => resolve(dataUrl);
		img.src = dataUrl;
	});
}
async function fileToDataUrl(file) {
	return downscaleAndOptimizeImage(await new Promise((resolve, reject) => {
		const reader = new FileReader();
		reader.onload = () => resolve(String(reader.result));
		reader.onerror = () => reject(/* @__PURE__ */ new Error("That image could not be read."));
		reader.readAsDataURL(file);
	}));
}
async function decodeQr(dataUrl) {
	const image = new Image();
	image.src = dataUrl;
	await image.decode();
	const canvas = document.createElement("canvas");
	const width = Math.min(image.naturalWidth, 1400);
	const scale = width / image.naturalWidth;
	canvas.width = width;
	canvas.height = Math.round(image.naturalHeight * scale);
	const ctx = canvas.getContext("2d");
	if (!ctx) return null;
	ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
	const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
	return (0, import_jsQR.default)(pixels.data, pixels.width, pixels.height)?.data ?? null;
}
/** The four ways into a scan, in one composed surface. */
function ScannerPanel({ running, initialMode = "text", onScan, onReset }) {
	const [mode, setMode] = (0, import_react.useState)(initialMode);
	const [text, setText] = (0, import_react.useState)("");
	const [url, setUrl] = (0, import_react.useState)("");
	const [imageDataUrl, setImageDataUrl] = (0, import_react.useState)(null);
	const [imageName, setImageName] = (0, import_react.useState)(null);
	const [decoded, setDecoded] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)(null);
	const [dragging, setDragging] = (0, import_react.useState)(false);
	const fileRef = (0, import_react.useRef)(null);
	const clearImage = () => {
		setImageDataUrl(null);
		setImageName(null);
		setDecoded(null);
	};
	const switchMode = (next) => {
		setMode(next);
		setError(null);
		clearImage();
		onReset();
	};
	const handleFile = (0, import_react.useCallback)(async (file) => {
		if (!file) return;
		setError(null);
		if (!file.type.startsWith("image/")) {
			setError("That file is not an image.");
			return;
		}
		if (file.size > MAX_IMAGE_BYTES) {
			setError("Images must be smaller than 6 MB.");
			return;
		}
		const dataUrl = await fileToDataUrl(file);
		setImageDataUrl(dataUrl);
		setImageName(file.name);
		if (mode === "qr") try {
			const value = await decodeQr(dataUrl);
			if (!value) {
				setDecoded(null);
				setError("No QR code was found in that image.");
				return;
			}
			setDecoded(value);
		} catch {
			setError("That QR image could not be decoded.");
		}
	}, [mode]);
	const handleCamera = (0, import_react.useCallback)(async () => {
		setError(null);
		try {
			const result = await capturePhotoFromCamera();
			if (!result) return;
			const optimized = await downscaleAndOptimizeImage(result.dataUrl);
			setImageDataUrl(optimized);
			setImageName(result.name);
			if (mode === "qr") try {
				const value = await decodeQr(optimized);
				if (!value) {
					setDecoded(null);
					setError("No QR code was detected in the captured photo.");
					return;
				}
				setDecoded(value);
			} catch {
				setError("That QR photo could not be decoded.");
			}
		} catch (err) {
			const msg = err instanceof Error ? err.message : String(err);
			setError(msg);
		}
	}, [mode]);
	const submit = () => {
		setError(null);
		if (mode === "text") {
			if (text.trim().length < 8) {
				setError("Paste a little more of the message so there is something to analyse.");
				return;
			}
			onScan({
				inputType: "text",
				text: text.trim()
			});
			return;
		}
		if (mode === "url") {
			const value = url.trim();
			if (!/^https?:\/\/\S+\.\S+/i.test(value)) {
				setError("Enter a full link, starting with http:// or https://");
				return;
			}
			onScan({
				inputType: "url",
				url: value,
				text: value
			});
			return;
		}
		if (mode === "image") {
			if (!imageDataUrl) {
				setError("Upload a screenshot first.");
				return;
			}
			onScan({
				inputType: "image",
				imageDataUrl,
				...imageName ? { imageName } : {},
				...text.trim() ? { text: text.trim() } : {}
			});
			return;
		}
		if (!decoded) {
			setError("Upload a QR image so it can be decoded first.");
			return;
		}
		const isUrl = /^https?:\/\//i.test(decoded);
		onScan({
			inputType: "qr",
			text: decoded,
			...isUrl ? { url: decoded } : {}
		});
	};
	const activeMode = MODES.find((m) => m.id === mode) ?? MODES[0];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		"aria-label": "Run a scan",
		className: "glass rounded-2xl p-6 md:p-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				role: "tablist",
				"aria-label": "Scan input type",
				className: "flex flex-wrap gap-2 rounded-pill border border-hairline bg-surface/40 p-1.5",
				children: MODES.map(({ id, label, icon: Icon }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					role: "tab",
					type: "button",
					"aria-selected": mode === id,
					disabled: running,
					onClick: () => switchMode(id),
					className: cn("inline-flex flex-1 items-center justify-center gap-2 rounded-pill px-4 py-2 text-sm font-medium transition-all duration-300 ease-out-expo disabled:opacity-50", mode === id ? "bg-surface-raised text-foreground shadow-[var(--shadow-ambient)]" : "text-muted-foreground hover:text-foreground"),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
						className: "size-4",
						"aria-hidden": true
					}), label]
				}, id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-4 text-xs text-muted-foreground",
				children: activeMode.hint
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4",
				children: [
					mode === "text" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							htmlFor: "scan-text",
							className: "sr-only",
							children: "Message to scan"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							id: "scan-text",
							value: text,
							disabled: running,
							onChange: (e) => setText(e.target.value),
							rows: 7,
							placeholder: "Paste the message exactly as you received it…",
							className: "w-full resize-y rounded-xl border border-hairline bg-surface/40 p-4 text-[0.9375rem] leading-relaxed text-foreground placeholder:text-muted-foreground/60 focus:border-signal/40 focus:outline-none"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-2 flex items-center justify-between gap-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								disabled: running,
								onClick: () => setText(SAMPLE),
								className: "font-mono text-[0.625rem] uppercase tracking-[0.14em] text-signal hover:text-signal-dim disabled:opacity-50",
								children: "Try a sample message"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "font-mono text-[0.625rem] uppercase tracking-[0.14em] text-muted-foreground/70",
								children: [text.length, " chars"]
							})]
						})
					] }) : null,
					mode === "url" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							htmlFor: "scan-url",
							className: "sr-only",
							children: "Link to check"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							id: "scan-url",
							type: "url",
							inputMode: "url",
							value: url,
							disabled: running,
							onChange: (e) => setUrl(e.target.value),
							placeholder: "https://example.com/verify-account",
							className: "w-full rounded-xl border border-hairline bg-surface/40 px-4 py-3.5 text-[0.9375rem] text-foreground placeholder:text-muted-foreground/60 focus:border-signal/40 focus:outline-none"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-xs text-muted-foreground",
							children: "ShieldOne inspects the address itself. It never opens the link for you."
						})
					] }) : null,
					mode === "image" || mode === "qr" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							onDragOver: (e) => {
								e.preventDefault();
								setDragging(true);
							},
							onDragLeave: () => setDragging(false),
							onDrop: (e) => {
								e.preventDefault();
								setDragging(false);
								handleFile(e.dataTransfer.files[0]);
							},
							className: cn("flex flex-col items-center gap-3 rounded-xl border border-dashed border-hairline bg-surface/30 px-6 py-10 text-center transition-colors duration-300", dragging && "border-signal/50 bg-surface/60"),
							children: [
								imageDataUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: imageDataUrl,
									alt: imageName ?? "Uploaded image preview",
									className: "max-h-44 rounded-lg border border-hairline object-contain"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "max-w-[24ch] truncate text-xs text-muted-foreground",
										children: imageName
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: clearImage,
										disabled: running,
										className: "inline-flex items-center gap-1 font-mono text-[0.625rem] uppercase tracking-[0.14em] text-muted-foreground hover:text-foreground disabled:opacity-50",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
											className: "size-3",
											"aria-hidden": true
										}), " Remove"]
									})]
								})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "flex size-11 items-center justify-center rounded-full bg-surface-raised text-signal",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, {
											className: "size-5",
											"aria-hidden": true
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-sm text-foreground",
										children: [
											"Drop ",
											mode === "qr" ? "a QR code image" : "a screenshot",
											" here"
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-muted-foreground",
										children: "PNG or JPG, up to 6 MB"
									})
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									ref: fileRef,
									type: "file",
									accept: "image/*",
									className: "sr-only",
									onChange: (e) => void handleFile(e.target.files?.[0])
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center justify-center gap-2",
									children: [isNativePlatform() ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Action, {
										variant: "signal",
										size: "sm",
										type: "button",
										disabled: running,
										onClick: () => void handleCamera(),
										className: "flex items-center gap-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, {
											className: "size-4",
											"aria-hidden": true
										}), "Take photo"]
									}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Action, {
										variant: "glass",
										size: "sm",
										type: "button",
										disabled: running,
										onClick: () => fileRef.current?.click(),
										children: "Choose a file"
									})]
								})
							]
						}),
						mode === "qr" && decoded ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-3 rounded-xl border border-hairline bg-surface/40 p-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "label-mono",
								children: "Decoded on your device"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1.5 break-all font-mono text-xs text-foreground/90",
								children: decoded
							})]
						}) : null,
						mode === "image" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								htmlFor: "scan-image-note",
								className: "label-mono",
								children: "Context (optional)"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								id: "scan-image-note",
								value: text,
								disabled: running,
								onChange: (e) => setText(e.target.value),
								placeholder: "Who sent it, and how?",
								className: "mt-2 w-full rounded-xl border border-hairline bg-surface/40 px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-signal/40 focus:outline-none"
							})]
						}) : null
					] }) : null
				]
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "alert",
				className: "mt-4 text-sm text-danger",
				children: error
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Action, {
				variant: "signal",
				size: "lg",
				dot: true,
				type: "button",
				disabled: running,
				onClick: submit,
				className: "mt-6 w-full justify-center",
				children: running ? "Analysing…" : "Run scan"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-center text-xs leading-relaxed text-muted-foreground/80",
				children: "ShieldOne explains its reasoning and states what it could not verify. It never claims certainty it does not have."
			})
		]
	});
}
/**
* Returns the production/configured API base URL.
* In native Capacitor (Android), relative requests like `fetch('/api/...')`
* would target local asset server (`https://localhost/api/...`) which does not exist.
* Therefore, native Android builds route API calls to the deployed backend.
*/
function getApiBaseUrl() {
	if (isNativePlatform()) return "https://shieldone.vercel.app";
	return "";
}
/**
* Resolves an API path (e.g. '/api/scan/stream') to an absolute or relative URL
* depending on platform.
*/
function resolveApiUrl(path) {
	const base = getApiBaseUrl();
	const normalizedPath = path.startsWith("/") ? path : `/${path}`;
	return base ? `${base}${normalizedPath}` : normalizedPath;
}
function normalizeEntity(type, value) {
	if (type === "url" || type === "domain") return value.toLowerCase().replace(/^https?:\/\//, "").replace(/\/$/, "");
	return value.toLowerCase();
}
/** Streams the live pipeline from the server, one event per stage. */
async function streamScan(request, onEvent, signal) {
	const user = auth.currentUser;
	if (!user) throw new Error("Your session expired. Sign in again to run a scan.");
	const init = {
		method: "POST",
		headers: {
			"content-type": "application/json",
			authorization: `Bearer ${await user.getIdToken()}`
		},
		body: JSON.stringify(request)
	};
	if (signal) init.signal = signal;
	let response;
	try {
		response = await fetch(resolveApiUrl("/api/scan/stream"), init);
	} catch (err) {
		if (signal?.aborted) throw new Error("Scan was cancelled.");
		const message = err instanceof Error ? err.message : String(err);
		throw new Error(`Network connection failed (${message}). Check your internet connection and try again.`);
	}
	if (!response.ok || !response.body) {
		if (response.status === 401) throw new Error("Your session expired. Sign in again.");
		throw new Error("The scanner is unavailable right now. Please try again.");
	}
	const reader = response.body.getReader();
	const decoder = new TextDecoder();
	let buffer = "";
	for (;;) {
		const { value, done } = await reader.read();
		if (done) break;
		buffer += decoder.decode(value, { stream: true });
		let boundary = buffer.indexOf("\n\n");
		while (boundary !== -1) {
			const frame = buffer.slice(0, boundary);
			buffer = buffer.slice(boundary + 2);
			const line = frame.split("\n").find((l) => l.startsWith("data: "));
			if (line) try {
				const event = JSON.parse(line.slice(6));
				if (event.type === "report") {
					const report = event.report;
					const scanRef = doc(db, "users", user.uid, "scans", report.id);
					const entities = report.entities || [];
					await runTransaction(db, async (transaction) => {
						const entityDocs = [];
						for (const entity of entities) {
							const normalizedVal = normalizeEntity(entity.type, entity.value);
							const entityRef = doc(db, "threat_entities", normalizedVal);
							const existingDoc = await transaction.get(entityRef);
							entityDocs.push({
								entity,
								normalizedVal,
								entityRef,
								existingDoc
							});
						}
						const scanData = {
							user_id: user.uid,
							input_type: report.inputType,
							verdict: report.verdict,
							confidence: report.confidence,
							input_preview: report.inputText.slice(0, 4e3),
							summary: report.summary,
							recommendation: report.recommendation,
							limitations: report.limitations,
							reasoning: report.reasoning,
							stages: report.stages,
							model: report.model,
							created_at: report.createdAt
						};
						transaction.set(scanRef, scanData);
						const findings = report.evidence.map((item) => {
							const start = report.inputText.toLowerCase().indexOf(item.quote.toLowerCase());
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
							const findingRef = doc(collection(db, `users/${user.uid}/scans/${scanRef.id}/findings`));
							transaction.set(findingRef, finding);
						}
						if (entities.length > 0) {
							const riskIncrement = report.verdict === "fraud" ? 20 : report.verdict === "suspicious" ? 5 : 0;
							for (const { entity, normalizedVal, entityRef, existingDoc } of entityDocs) if (existingDoc.exists()) {
								const existing = existingDoc.data();
								transaction.update(entityRef, {
									scan_count: (existing["scan_count"] || 0) + 1,
									risk_score: Math.min(100, (existing["risk_score"] || 0) + riskIncrement),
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
					}).catch((err) => {
						console.error("Failed to save scan result to Firestore:", err);
					});
				}
				onEvent(event);
			} catch {}
			boundary = buffer.indexOf("\n\n");
		}
	}
}
function ScanPage() {
	const { mode } = Route$6.useSearch();
	const [traces, setTraces] = (0, import_react.useState)({});
	const [report, setReport] = (0, import_react.useState)(null);
	const [running, setRunning] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)(null);
	const abortRef = (0, import_react.useRef)(null);
	const reset = () => {
		setTraces({});
		setReport(null);
		setError(null);
	};
	const runScan = async (request) => {
		reset();
		setRunning(true);
		const controller = new AbortController();
		abortRef.current = controller;
		try {
			await streamScan(request, (event) => {
				if (event.type === "stage") setTraces((prev) => ({
					...prev,
					[event.stage.id]: event.stage
				}));
				else if (event.type === "report") setReport(event.report);
				else setError(event.message);
			}, controller.signal);
		} catch (err) {
			setError(err instanceof Error ? err.message : "The scan could not be completed.");
		} finally {
			setRunning(false);
			abortRef.current = null;
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "grain relative min-h-[100svh] overflow-hidden bg-deep",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldGlow, {
			count: 480,
			className: "opacity-30"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative z-10 mx-auto w-full max-w-[86rem] px-6 py-12 md:px-10 md:py-16",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Reveal, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/dashboard",
					className: "inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, {
						className: "size-4",
						"aria-hidden": true
					}), "Back to dashboard"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eyebrow, {
					className: "mb-4 mt-6",
					children: "Scanner"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "max-w-[22ch] font-display text-4xl font-medium leading-[1.05] tracking-tight text-foreground md:text-6xl",
					children: "Understand it before you trust it."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-5 max-w-[60ch] text-[0.9375rem] leading-relaxed text-muted-foreground md:text-base",
					children: "Paste a message, a link, a screenshot, or a QR code. ShieldOne shows every step of its reasoning, highlights the exact words that carry risk, and tells you plainly what it could not verify."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/history",
					className: "mt-6 inline-flex items-center gap-2 font-mono text-[0.625rem] uppercase tracking-[0.14em] text-signal transition-colors hover:text-signal-dim",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(History, {
						className: "size-3.5",
						"aria-hidden": true
					}), "See your scan history"]
				})
			] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-12 grid grid-cols-1 gap-6 lg:grid-cols-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col gap-6 lg:col-span-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScannerPanel, {
						running,
						...mode ? { initialMode: mode } : {},
						onScan: (r) => void runScan(r),
						onReset: reset
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PipelineView, {
						traces,
						running
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "lg:col-span-3",
					children: [error ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						role: "alert",
						className: "glass rounded-2xl border-danger/30 p-6 md:p-8",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "label-mono text-danger",
							children: "Scan failed"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-sm leading-relaxed text-foreground/90",
							children: error
						})]
					}) : null, report ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScanResult, { report }) : !error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
						className: "glass flex min-h-[24rem] flex-col items-center justify-center gap-4 rounded-2xl p-8 text-center",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "max-w-[42ch]",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "label-mono",
									children: "Result"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "mt-2 font-display text-xl font-medium tracking-tight text-foreground",
									children: running ? "Working through the evidence…" : "Nothing scanned yet"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 text-sm leading-relaxed text-muted-foreground",
									children: running ? "Each stage on the left completes as the real work finishes. Nothing here is a guess." : "Your verdict, the evidence behind it, and the things ShieldOne could not confirm will appear here."
								})
							]
						})
					}) : null]
				})]
			})]
		})]
	});
}
//#endregion
export { ScanPage as component };
