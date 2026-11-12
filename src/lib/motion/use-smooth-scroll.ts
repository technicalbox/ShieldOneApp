import { useEffect } from "react";
import Lenis from "lenis";
import { useExperienceStore } from "@/stores/experience-store";
import { usePrefersReducedMotion } from "./use-reduced-motion";
import { isNativePlatform } from "@/lib/platform/platform";

/**
 * Owns smooth scrolling for the cinematic surfaces and publishes a single
 * normalized progress value that every scroll-driven system reads from.
 */
export function useSmoothScroll() {
  const reduced = usePrefersReducedMotion();
  const setProgress = useExperienceStore((s) => s.setProgress);

  useEffect(() => {
    if (reduced || isNativePlatform()) {
      const onScroll = () => {
        const max = document.body.scrollHeight - window.innerHeight;
        setProgress(max > 0 ? window.scrollY / max : 0);
      };
      onScroll();
      window.addEventListener("scroll", onScroll, { passive: true });
      return () => window.removeEventListener("scroll", onScroll);
    }

    const lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    let frame = 0;

    const raf = (time: number) => {
      lenis.raf(time);
      frame = requestAnimationFrame(raf);
    };
    frame = requestAnimationFrame(raf);

    lenis.on("scroll", ({ progress }: { progress: number }) => setProgress(progress));

    return () => {
      cancelAnimationFrame(frame);
      lenis.destroy();
    };
  }, [reduced, setProgress]);
}
