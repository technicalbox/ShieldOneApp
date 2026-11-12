import { Canvas } from "@react-three/fiber";
import { AdaptiveDpr, AdaptiveEvents, PerformanceMonitor } from "@react-three/drei";
import { useState } from "react";
import { ThreatOrganism } from "./threat-organism";
import { usePrefersReducedMotion } from "@/lib/motion/use-reduced-motion";

/** Default export so the scene can be code-split away from the initial bundle. */
export default function OrganismCanvas() {
  const reduced = usePrefersReducedMotion();
  const [dpr, setDpr] = useState(1.35);
  const [count, setCount] = useState(9000);

  return (
    <Canvas
      dpr={dpr}
      gl={{ antialias: false, powerPreference: "high-performance", alpha: true }}
      camera={{ position: [0, 0, 5.4], fov: 42 }}
      frameloop={reduced ? "demand" : "always"}
      style={{ pointerEvents: "none" }}
    >
      <PerformanceMonitor
        onDecline={() => {
          setDpr(1);
          setCount(4500);
        }}
      />
      <AdaptiveDpr pixelated={false} />
      <AdaptiveEvents />
      <ThreatOrganism count={count} reduced={reduced} />
    </Canvas>
  );
}
