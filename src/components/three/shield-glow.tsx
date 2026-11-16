import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { usePrefersReducedMotion } from "@/lib/motion/use-reduced-motion";
import { isNativePlatform } from "@/lib/platform/platform";
import { ErrorBoundary } from "@/components/ui/error-boundary";

/**
 * A compact, self-contained 3D particle shield for non-landing surfaces.
 * Cheaper than the landing organism — fewer particles, no scroll binding,
 * no postprocessing. Reads as a living protective field.
 */
function ShieldField({ count = 1200, reduced = false }: { count?: number; reduced?: boolean }) {
  const points = useRef<THREE.Points>(null);
  const group = useRef<THREE.Group>(null);

  const { positions, seeds } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const seed = new Float32Array(count);
    const golden = Math.PI * (3 - Math.sqrt(5));

    for (let i = 0; i < count; i++) {
      const y = 1 - (i / (count - 1)) * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = golden * i;
      const shell = 1.2 + (Math.sin(i * 12.9898) * 0.5 + 0.5) * 0.2;

      pos[i * 3] = Math.cos(theta) * r * shell;
      pos[i * 3 + 1] = y * shell;
      pos[i * 3 + 2] = Math.sin(theta) * r * shell;
      seed[i] = (Math.sin(i * 43758.5453) * 0.5 + 0.5) % 1;
    }
    return { positions: pos, seeds: seed };
  }, [count]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPixelRatio: { value: 1 },
    }),
    [],
  );

  useFrame((state, delta) => {
    uniforms.uTime.value += reduced ? 0 : delta;
    uniforms.uPixelRatio.value = Math.min(state.gl.getPixelRatio(), 2);

    if (group.current) {
      const t = state.clock.elapsedTime;
      group.current.rotation.y = reduced ? 0.3 : t * 0.04;
      group.current.rotation.x = Math.sin(t * 0.08) * 0.05;
    }
  });

  const vertexShader = /* glsl */ `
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
  `;

  const fragmentShader = /* glsl */ `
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
  `;

  return (
    <group ref={group}>
      <points ref={points} frustumCulled>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
          <bufferAttribute attach="attributes-aSeed" args={[seeds, 1]} />
        </bufferGeometry>
        <shaderMaterial
          uniforms={uniforms}
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
}

type ShieldGlowProps = {
  count?: number;
  className?: string;
};

/**
 * Self-contained 3D backdrop for auth and dashboard surfaces.
 * Respects reduced motion.
 */
export function ShieldGlow({ count = 1200, className }: ShieldGlowProps) {
  const reduced = usePrefersReducedMotion();
  const isNative = isNativePlatform();
  const [isVisible, setIsVisible] = useState(
    typeof document !== "undefined" ? !document.hidden : true
  );

  useEffect(() => {
    if (typeof document === "undefined") return;
    const handleVisibility = () => setIsVisible(!document.hidden);
    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, []);

  if (isNative) {
    return (
      <div
        aria-hidden
        className={`pointer-events-none absolute inset-0 overflow-hidden ${className ?? ""}`}
      >
        <div className="absolute inset-0 bg-[radial-gradient(100%_70%_at_50%_30%,color-mix(in_oklab,var(--signal)_12%,transparent),transparent_60%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(80%_60%_at_50%_50%,transparent_40%,var(--deep)_90%)]" />
      </div>
    );
  }

  const isMobile = typeof window !== "undefined" && window.innerWidth < 768;
  const effectiveCount = isMobile ? Math.min(count, 280) : count;
  const frameloop = !isVisible ? "never" : reduced ? "demand" : "always";

  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className ?? ""}`}
    >
      <div className="absolute inset-0 bg-[radial-gradient(100%_70%_at_50%_30%,color-mix(in_oklab,var(--signal)_12%,transparent),transparent_60%)]" />
      <ErrorBoundary fallback={null}>
        <Canvas
          dpr={isMobile ? 1 : [1, 1.5]}
          gl={{ antialias: false, alpha: true, powerPreference: isMobile ? "default" : "high-performance" }}
          camera={{ position: [0, 0, 4.2], fov: 42 }}
          frameloop={frameloop}
          style={{ width: "100%", height: "100%" }}
        >
          <ShieldField count={effectiveCount} reduced={reduced} />
        </Canvas>
      </ErrorBoundary>
      <div className="absolute inset-0 bg-[radial-gradient(80%_60%_at_50%_50%,transparent_40%,var(--deep)_90%)]" />
    </div>
  );
}
