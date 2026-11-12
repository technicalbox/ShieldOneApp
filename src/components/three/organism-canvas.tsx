import { Canvas } from "@react-three/fiber";
import { AdaptiveDpr, AdaptiveEvents, PerformanceMonitor } from "@react-three/drei";
import { useEffect, useState } from "react";
import { ThreatOrganism } from "./threat-organism";
import { usePrefersReducedMotion } from "@/lib/motion/use-reduced-motion";
import { isNativePlatform } from "@/lib/platform/platform";

/** Default export so the scene can be code-split away from the initial bundle. */
export default function OrganismCanvas() {
  const reduced = usePrefersReducedMotion();
  const isNative = isNativePlatform();
  const [isVisible, setIsVisible] = useState(
    typeof document !== "undefined" ? !document.hidden : true
  );
  const [dpr, setDpr] = useState(isNative ? 1 : 1.35);
  const [count, setCount] = useState(isNative ? 2400 : 9000);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const handleVisibility = () => {
      setIsVisible(!document.hidden);
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, []);

  const frameloop = !isVisible ? "never" : reduced ? "demand" : "always";

  return (
    <Canvas
      dpr={dpr}
      gl={{ antialias: false, powerPreference: isNative ? "default" : "high-performance", alpha: true }}
      camera={{ position: [0, 0, 5.4], fov: 42 }}
      frameloop={frameloop}
      style={{ pointerEvents: "none" }}
    >
      <PerformanceMonitor
        onDecline={() => {
          setDpr(1);
          setCount(isNative ? 1200 : 4500);
        }}
      />
      <AdaptiveDpr pixelated={false} />
      <AdaptiveEvents />
      <ThreatOrganism count={count} reduced={reduced} />
    </Canvas>
  );
}
