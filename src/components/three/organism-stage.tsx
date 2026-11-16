import { Suspense, lazy, useEffect, useState } from "react";
import { ErrorBoundary } from "@/components/ui/error-boundary";
import { isNativePlatform } from "@/lib/platform/platform";

const OrganismCanvas = lazy(() => import("./organism-canvas"));

/**
 * Fixed backdrop shared by every chapter, so the page transforms rather than
 * switching between sections. Mounts client-side only, behind a static poster.
 */
export function OrganismStage() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // Keep native Android/iOS smooth and battery efficient by skipping heavy 3D WebGL loop
    if (isNativePlatform()) return;

    const id = window.requestIdleCallback
      ? window.requestIdleCallback(() => setMounted(true))
      : window.setTimeout(() => setMounted(true), 200);
    return () => {
      if (window.cancelIdleCallback) window.cancelIdleCallback(id as number);
      else window.clearTimeout(id as number);
    };
  }, []);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0">
      <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_50%_18%,color-mix(in_oklab,var(--signal)_14%,transparent),transparent_62%)]" />
      <div className="absolute inset-0">
        {mounted ? (
          <ErrorBoundary fallback={null}>
            <Suspense fallback={null}>
              <OrganismCanvas />
            </Suspense>
          </ErrorBoundary>
        ) : null}
      </div>
      <div className="absolute inset-0 bg-[radial-gradient(90%_70%_at_50%_50%,transparent_35%,var(--deep)_92%)]" />
      <div className="grain-overlay absolute inset-0" />
    </div>
  );
}
