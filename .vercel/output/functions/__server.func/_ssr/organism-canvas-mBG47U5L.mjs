import { o as __toESM } from "../_runtime.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { c as Canvas, f as BufferAttribute, h as MathUtils, l as useFrame, m as Color, n as AdaptiveEvents, p as BufferGeometry, r as AdaptiveDpr, t as PerformanceMonitor, u as useThree, y as require_jsx_runtime } from "../_libs/@react-three/drei+[...].mjs";
import { t as isNativePlatform } from "./platform-C6OtflB9.mjs";
import { t as usePrefersReducedMotion } from "./use-reduced-motion-BlkZ97es.mjs";
import { t as useExperienceStore } from "./experience-store-C4V1UuRO.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/organism-canvas-mBG47U5L.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var organismVertex = `
uniform float uTime;
uniform float uPhase;      // 0 = core, 1 = swarm, 2 = resolve
uniform float uPixelRatio;
uniform float uSize;

attribute vec3 aTarget;
attribute float aSeed;

varying float vGlow;
varying float vDepth;

// Cheap deterministic drift — no texture fetch, no noise library.
vec3 drift(vec3 p, float seed, float t) {
  float a = sin(t * 0.6 + seed * 6.283) * 0.5;
  float b = cos(t * 0.45 + seed * 12.9) * 0.5;
  float c = sin(t * 0.33 + seed * 3.7) * 0.5;
  return vec3(a, b, c);
}

void main() {
  float swarm = clamp(uPhase, 0.0, 1.0);
  float resolve = clamp(uPhase - 1.0, 0.0, 1.0);

  // Breathing core: never static, even at rest.
  float breathe = 1.0 + sin(uTime * 0.7 + aSeed * 6.283) * 0.035;
  vec3 core = position * breathe;

  // Fragmenting threat swarm.
  vec3 scattered = aTarget + drift(aTarget, aSeed, uTime) * 0.9;

  // Resolved lattice: pulled back, tighter, ordered.
  vec3 lattice = normalize(position) * (1.55 + sin(aSeed * 30.0) * 0.05);

  vec3 pos = mix(core, scattered, smoothstep(0.0, 1.0, swarm));
  pos = mix(pos, lattice, smoothstep(0.0, 1.0, resolve));

  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mv;

  float pulse = 0.6 + 0.4 * sin(uTime * 1.6 + aSeed * 18.0);
  vGlow = mix(pulse, 1.0, resolve * 0.6);
  vDepth = clamp(-mv.z / 8.0, 0.0, 1.0);

  gl_PointSize = uSize * uPixelRatio * (1.0 + swarm * 0.35) * (2.6 / -mv.z);
}
`;
var organismFragment = `
uniform vec3 uSignal;
uniform vec3 uDim;
uniform float uPhase;

varying float vGlow;
varying float vDepth;

void main() {
  vec2 uv = gl_PointCoord - 0.5;
  float d = length(uv);
  if (d > 0.5) discard;

  float falloff = smoothstep(0.5, 0.0, d);
  float danger = clamp(uPhase, 0.0, 1.0) * (1.0 - clamp(uPhase - 1.0, 0.0, 1.0));
  // Deep navy -> steel blue -> ice blue, with a near-white nucleus at peak glow.
  vec3 color = mix(uDim, vec3(0.290, 0.498, 0.655), smoothstep(0.0, 0.65, vGlow));
  color = mix(color, uSignal, smoothstep(0.55, 1.0, vGlow));
  color = mix(color, vec3(0.965, 0.980, 0.992), smoothstep(0.88, 1.0, vGlow) * falloff);
  color = mix(color, vec3(0.78, 0.22, 0.20), danger * 0.35);

  float alpha = falloff * (0.20 + vGlow * 0.62) * (1.0 - vDepth * 0.6);
  gl_FragColor = vec4(color, alpha);

}
`;
/** Fibonacci sphere shell + scattered swarm target for each particle. */
function buildOrganismGeometry(count) {
	const positions = new Float32Array(count * 3);
	const targets = new Float32Array(count * 3);
	const seeds = new Float32Array(count);
	const golden = Math.PI * (3 - Math.sqrt(5));
	for (let i = 0; i < count; i++) {
		const y = 1 - i / (count - 1) * 2;
		const radius = Math.sqrt(Math.max(0, 1 - y * y));
		const theta = golden * i;
		const shell = 1.5 + (Math.sin(i * 12.9898) * .5 + .5) * .35;
		positions[i * 3] = Math.cos(theta) * radius * shell;
		positions[i * 3 + 1] = y * shell;
		positions[i * 3 + 2] = Math.sin(theta) * radius * shell;
		const spread = 2.6 + (Math.sin(i * 78.233) * .5 + .5) * 2.4;
		targets[i * 3] = Math.cos(theta * 1.7) * radius * spread;
		targets[i * 3 + 1] = y * spread * .8 + Math.sin(i * .37) * .6;
		targets[i * 3 + 2] = Math.sin(theta * 1.7) * radius * spread;
		seeds[i] = (Math.sin(i * 43758.5453) * .5 + .5) % 1;
	}
	return {
		positions,
		targets,
		seeds
	};
}
/** Sparse *nearest-neighbour* links — short local edges, never long streaks. */
function buildConnections(positions, linkCount) {
	const total = positions.length / 3;
	const maxLen = .34;
	const verts = [];
	const dist = (a, b) => {
		const dx = positions[a * 3] - positions[b * 3];
		const dy = positions[a * 3 + 1] - positions[b * 3 + 1];
		const dz = positions[a * 3 + 2] - positions[b * 3 + 2];
		return Math.sqrt(dx * dx + dy * dy + dz * dz);
	};
	for (let i = 0; i < linkCount * 3 && verts.length < linkCount * 6; i++) {
		const a = Math.floor((Math.sin(i * 12.9898) * .5 + .5) * (total - 1));
		let best = -1;
		let bestD = maxLen;
		for (const step of [
			1,
			2,
			3,
			5,
			8,
			13,
			21,
			34,
			55,
			89
		]) for (const s of [a + step, a - step]) {
			if (s < 0 || s >= total) continue;
			const d = dist(a, s);
			if (d < bestD) {
				bestD = d;
				best = s;
			}
		}
		if (best < 0) continue;
		verts.push(positions[a * 3], positions[a * 3 + 1], positions[a * 3 + 2], positions[best * 3], positions[best * 3 + 1], positions[best * 3 + 2]);
	}
	const geometry = new BufferGeometry();
	geometry.setAttribute("position", new BufferAttribute(new Float32Array(verts), 3));
	return geometry;
}
/** Living information: particles are data, links are reasoning, pulse is thought. */
function ThreatOrganism({ count, reduced }) {
	const points = (0, import_react.useRef)(null);
	const group = (0, import_react.useRef)(null);
	const lines = (0, import_react.useRef)(null);
	const { viewport } = useThree();
	const { positions, targets, seeds } = (0, import_react.useMemo)(() => buildOrganismGeometry(count), [count]);
	const linkGeometry = (0, import_react.useMemo)(() => buildConnections(positions, reduced ? 120 : 420), [positions, reduced]);
	const uniforms = (0, import_react.useMemo)(() => ({
		uTime: { value: 0 },
		uPhase: { value: 0 },
		uPixelRatio: { value: 1 },
		uSize: { value: 9 },
		uSignal: { value: new Color("#B3CFE5") },
		uDim: { value: new Color("#0A1931") }
	}), []);
	useFrame((state, delta) => {
		const progress = useExperienceStore.getState().progress;
		const targetPhase = progress * 2;
		uniforms.uPhase.value = MathUtils.damp(uniforms.uPhase.value, targetPhase, 3, delta);
		uniforms.uTime.value += reduced ? 0 : delta;
		uniforms.uPixelRatio.value = Math.min(state.gl.getPixelRatio(), 2);
		if (group.current) {
			const t = state.clock.elapsedTime;
			group.current.rotation.y = reduced ? .4 : t * .06 + progress * 1.2;
			group.current.rotation.x = Math.sin(t * .12) * .08 - progress * .15;
			const scale = viewport.width < 6 ? .72 : 1;
			group.current.scale.setScalar(scale);
		}
		if (lines.current) {
			const material = lines.current.material;
			material.opacity = .16 * (1 - Math.min(uniforms.uPhase.value, 1)) + .22 * Math.max(0, uniforms.uPhase.value - 1);
		}
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("group", {
		ref: group,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("points", {
			ref: points,
			frustumCulled: true,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("bufferGeometry", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("bufferAttribute", {
					attach: "attributes-position",
					args: [positions, 3]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("bufferAttribute", {
					attach: "attributes-aTarget",
					args: [targets, 3]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("bufferAttribute", {
					attach: "attributes-aSeed",
					args: [seeds, 1]
				})
			] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("shaderMaterial", {
				uniforms,
				vertexShader: organismVertex,
				fragmentShader: organismFragment,
				transparent: true,
				depthWrite: false,
				blending: 2
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("lineSegments", {
			ref: lines,
			geometry: linkGeometry,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("lineBasicMaterial", {
				color: "#B3CFE5",
				transparent: true,
				opacity: .12,
				depthWrite: false
			})
		})]
	});
}
/** Default export so the scene can be code-split away from the initial bundle. */
function OrganismCanvas() {
	const reduced = usePrefersReducedMotion();
	const isNative = isNativePlatform();
	const [isVisible, setIsVisible] = (0, import_react.useState)(typeof document !== "undefined" ? !document.hidden : true);
	const [dpr, setDpr] = (0, import_react.useState)(isNative ? 1 : 1.35);
	const [count, setCount] = (0, import_react.useState)(isNative ? 2400 : 9e3);
	(0, import_react.useEffect)(() => {
		if (typeof document === "undefined") return;
		const handleVisibility = () => {
			setIsVisible(!document.hidden);
		};
		document.addEventListener("visibilitychange", handleVisibility);
		return () => document.removeEventListener("visibilitychange", handleVisibility);
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Canvas, {
		dpr,
		gl: {
			antialias: false,
			powerPreference: isNative ? "default" : "high-performance",
			alpha: true
		},
		camera: {
			position: [
				0,
				0,
				5.4
			],
			fov: 42
		},
		frameloop: !isVisible ? "never" : reduced ? "demand" : "always",
		style: { pointerEvents: "none" },
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PerformanceMonitor, { onDecline: () => {
				setDpr(1);
				setCount(isNative ? 1200 : 4500);
			} }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdaptiveDpr, { pixelated: false }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdaptiveEvents, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ThreatOrganism, {
				count,
				reduced
			})
		]
	});
}
//#endregion
export { OrganismCanvas as default };
