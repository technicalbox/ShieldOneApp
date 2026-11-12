import { o as __toESM } from "../_runtime.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { c as Canvas, l as useFrame, y as require_jsx_runtime } from "../_libs/@react-three/drei+[...].mjs";
import { t as isNativePlatform } from "./platform-C6OtflB9.mjs";
import { t as usePrefersReducedMotion } from "./use-reduced-motion-BlkZ97es.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/shield-glow-7H9Rs9-W.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* A compact, self-contained 3D particle shield for non-landing surfaces.
* Cheaper than the landing organism — fewer particles, no scroll binding,
* no postprocessing. Reads as a living protective field.
*/
function ShieldField({ count = 1200, reduced = false }) {
	const points = (0, import_react.useRef)(null);
	const group = (0, import_react.useRef)(null);
	const { positions, seeds } = (0, import_react.useMemo)(() => {
		const pos = new Float32Array(count * 3);
		const seed = new Float32Array(count);
		const golden = Math.PI * (3 - Math.sqrt(5));
		for (let i = 0; i < count; i++) {
			const y = 1 - i / (count - 1) * 2;
			const r = Math.sqrt(Math.max(0, 1 - y * y));
			const theta = golden * i;
			const shell = 1.2 + (Math.sin(i * 12.9898) * .5 + .5) * .2;
			pos[i * 3] = Math.cos(theta) * r * shell;
			pos[i * 3 + 1] = y * shell;
			pos[i * 3 + 2] = Math.sin(theta) * r * shell;
			seed[i] = (Math.sin(i * 43758.5453) * .5 + .5) % 1;
		}
		return {
			positions: pos,
			seeds: seed
		};
	}, [count]);
	const uniforms = (0, import_react.useMemo)(() => ({
		uTime: { value: 0 },
		uPixelRatio: { value: 1 }
	}), []);
	useFrame((state, delta) => {
		uniforms.uTime.value += reduced ? 0 : delta;
		uniforms.uPixelRatio.value = Math.min(state.gl.getPixelRatio(), 2);
		if (group.current) {
			const t = state.clock.elapsedTime;
			group.current.rotation.y = reduced ? .3 : t * .04;
			group.current.rotation.x = Math.sin(t * .08) * .05;
		}
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("group", {
		ref: group,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("points", {
			ref: points,
			frustumCulled: true,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("bufferGeometry", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("bufferAttribute", {
				attach: "attributes-position",
				args: [positions, 3]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("bufferAttribute", {
				attach: "attributes-aSeed",
				args: [seeds, 1]
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("shaderMaterial", {
				uniforms,
				vertexShader: `
    uniform float uTime;
    uniform float uPixelRatio;
    attribute float aSeed;
    varying float vGlow;

    void main() {
      float breathe = 1.0 + sin(uTime * 0.6 + aSeed * 6.283) * 0.03;
      vec3 pos = position * breathe;

      vec4 mv = modelViewMatrix * vec4(pos, 1.0);
      gl_Position = projectionMatrix * mv;

      float pulse = 0.55 + 0.45 * sin(uTime * 1.2 + aSeed * 14.0);
      vGlow = pulse;

      gl_PointSize = 7.0 * uPixelRatio * (2.4 / -mv.z);
    }
  `,
				fragmentShader: `
    varying float vGlow;
    void main() {
      vec2 uv = gl_PointCoord - 0.5;
      float d = length(uv);
      if (d > 0.5) discard;

      float falloff = smoothstep(0.5, 0.0, d);
      vec3 dim = vec3(0.039, 0.098, 0.192);
      vec3 steel = vec3(0.290, 0.498, 0.655);
      vec3 ice = vec3(0.702, 0.811, 0.898);

      vec3 color = mix(dim, steel, smoothstep(0.0, 0.6, vGlow));
      color = mix(color, ice, smoothstep(0.55, 1.0, vGlow));

      float alpha = falloff * (0.15 + vGlow * 0.5);
      gl_FragColor = vec4(color, alpha);
    }
  `,
				transparent: true,
				depthWrite: false,
				blending: 2
			})]
		})
	});
}
/**
* Self-contained 3D backdrop for auth and dashboard surfaces.
* Respects reduced motion.
*/
function ShieldGlow({ count = 1200, className }) {
	const reduced = usePrefersReducedMotion();
	const isNative = isNativePlatform();
	const [isVisible, setIsVisible] = (0, import_react.useState)(typeof document !== "undefined" ? !document.hidden : true);
	(0, import_react.useEffect)(() => {
		if (typeof document === "undefined") return;
		const handleVisibility = () => setIsVisible(!document.hidden);
		document.addEventListener("visibilitychange", handleVisibility);
		return () => document.removeEventListener("visibilitychange", handleVisibility);
	}, []);
	const effectiveCount = isNative ? Math.min(count, 480) : count;
	const frameloop = !isVisible ? "never" : reduced ? "demand" : "always";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		"aria-hidden": true,
		className: `pointer-events-none absolute inset-0 overflow-hidden ${className ?? ""}`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 bg-[radial-gradient(100%_70%_at_50%_30%,color-mix(in_oklab,var(--signal)_12%,transparent),transparent_60%)]" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Canvas, {
				dpr: isNative ? 1 : [1, 1.5],
				gl: {
					antialias: false,
					alpha: true,
					powerPreference: isNative ? "default" : "high-performance"
				},
				camera: {
					position: [
						0,
						0,
						4.2
					],
					fov: 42
				},
				frameloop,
				style: {
					width: "100%",
					height: "100%"
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldField, {
					count: effectiveCount,
					reduced
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 bg-[radial-gradient(80%_60%_at_50%_50%,transparent_40%,var(--deep)_90%)]" })
		]
	});
}
//#endregion
export { ShieldGlow as t };
