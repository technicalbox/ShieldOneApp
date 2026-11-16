import { useAuth } from "@/lib/auth/auth-context";
import { ShieldGlow } from "@/components/three/shield-glow";
import { Reveal } from "@/components/primitives/reveal";
import { Eyebrow } from "@/components/primitives/surfaces";
import { WelcomeSection } from "@/components/dashboard/welcome-section";
import { SafetyStatus } from "@/components/dashboard/safety-status";
import { QuickActions } from "@/components/dashboard/quick-actions";
import { ScanHistory } from "@/components/dashboard/scan-history";
import { NotificationsPanel } from "@/components/dashboard/notifications-panel";
import { RecentActivity } from "@/components/dashboard/recent-activity";

/**
 * Dashboard shell — no scanner logic, no analytics, no fake data.
 * Every empty state points the user toward their first scan.
 * Answers: How safe am I?
 */
export function DashboardShell() {
  const { profile, loading } = useAuth();
  const displayName = profile?.display_name ?? "there";

  return (
    <main className="grain relative min-h-[100svh] overflow-hidden bg-deep">
      <ShieldGlow count={320} className="opacity-35" />

      <div className="relative z-10 mx-auto w-full max-w-[86rem] px-4 py-6 sm:px-6 sm:py-8 md:px-10 md:py-16">
        <Reveal>
          <Eyebrow className="mb-2 sm:mb-4">Dashboard</Eyebrow>
        </Reveal>

        <WelcomeSection displayName={displayName} loading={loading} />

        <div className="mt-8 sm:mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* On mobile: QuickActions first so scanning is 1 tap away */}
          <div className="flex flex-col gap-6 lg:hidden">
            <QuickActions />
          </div>

          {/* Left column: status + activity */}
          <div className="flex flex-col gap-6 lg:col-span-2">
            <SafetyStatus />
            <RecentActivity />
            <ScanHistory />
          </div>

          {/* Right column on desktop: actions + notifications */}
          <div className="flex flex-col gap-6">
            <div className="hidden lg:block">
              <QuickActions />
            </div>
            <NotificationsPanel />
          </div>
        </div>
      </div>
    </main>
  );
}
