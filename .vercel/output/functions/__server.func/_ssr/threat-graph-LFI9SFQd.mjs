import { o as __toESM } from "../_runtime.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { a as OrbitControls, c as Canvas, g as Vector3, i as Sphere, l as useFrame, o as Line, s as Html, y as require_jsx_runtime } from "../_libs/@react-three/drei+[...].mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/threat-graph-LFI9SFQd.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function GraphSimulation({ data }) {
	(0, import_react.useRef)(null);
	const nodePositions = (0, import_react.useMemo)(() => {
		const positions = /* @__PURE__ */ new Map();
		data.nodes.forEach((node) => {
			const theta = Math.random() * Math.PI * 2;
			const phi = Math.acos(Math.random() * 2 - 1);
			const radius = 10 + Math.random() * 10;
			const x = radius * Math.sin(phi) * Math.cos(theta);
			const y = radius * Math.sin(phi) * Math.sin(theta);
			const z = radius * Math.cos(phi);
			positions.set(node.id, new Vector3(x, y, z));
		});
		return positions;
	}, [data.nodes]);
	const links = (0, import_react.useMemo)(() => {
		return data.links.map((link) => {
			const sourcePos = nodePositions.get(link.source);
			const targetPos = nodePositions.get(link.target);
			if (sourcePos && targetPos) return {
				source: sourcePos,
				target: targetPos
			};
			return null;
		}).filter(Boolean);
	}, [data.links, nodePositions]);
	const groupRef = (0, import_react.useRef)(null);
	useFrame((state) => {
		if (groupRef.current) {
			groupRef.current.rotation.y += .001;
			groupRef.current.rotation.x += 5e-4;
		}
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("group", {
		ref: groupRef,
		children: [data.nodes.map((node) => {
			const pos = nodePositions.get(node.id);
			const isReport = node.type === "report";
			const color = isReport ? "#ff4040" : "#ffb700";
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("group", {
				position: pos,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sphere, {
					args: [
						isReport ? .6 : .4,
						16,
						16
					],
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("meshStandardMaterial", {
						color,
						emissive: color,
						emissiveIntensity: .5,
						roughness: .2
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Html, {
					distanceFactor: 15,
					center: true,
					zIndexRange: [100, 0],
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "pointer-events-none text-xs font-mono text-white/50 bg-background/50 px-1 py-0.5 rounded backdrop-blur-sm opacity-0 hover:opacity-100 transition-opacity",
						children: node.label
					})
				})]
			}, node.id);
		}), links.map((link, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Line, {
			points: [link.source, link.target],
			color: "#ffb700",
			opacity: .15,
			transparent: true,
			lineWidth: 1
		}, i))]
	});
}
function ThreatGraph({ data, className }) {
	if (data.nodes.length === 0) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: cn("flex items-center justify-center bg-deep border-hairline border rounded-2xl", className),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-muted-foreground font-mono text-sm",
			children: "No threat relations available."
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: cn("relative w-full rounded-2xl overflow-hidden bg-deep border-hairline border", className),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Canvas, {
			camera: {
				position: [
					0,
					0,
					35
				],
				fov: 45
			},
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("color", {
					attach: "background",
					args: ["#030712"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ambientLight", { intensity: .5 }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("pointLight", {
					position: [
						10,
						10,
						10
					],
					intensity: 1,
					color: "#ffb700"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("pointLight", {
					position: [
						-10,
						-10,
						-10
					],
					intensity: .5,
					color: "#4338ca"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GraphSimulation, { data }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(OrbitControls, {
					enablePan: false,
					enableZoom: true,
					maxDistance: 60,
					minDistance: 10,
					autoRotate: false
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "absolute top-4 left-4 pointer-events-none",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-mono text-xs text-muted-foreground uppercase tracking-wider",
				children: "Intelligence Graph (3D)"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex gap-4 mt-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-2 h-2 rounded-full bg-[#ff4040]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-[10px] text-foreground/70 font-mono",
						children: "Reports"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-2 h-2 rounded-full bg-[#ffb700]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-[10px] text-foreground/70 font-mono",
						children: "Entities"
					})]
				})]
			})]
		})]
	});
}
//#endregion
export { ThreatGraph };
