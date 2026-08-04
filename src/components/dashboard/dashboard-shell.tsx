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
      <ShieldGlow count={600} className="opacity-40" />

      <div className="relative z-10 mx-auto w-full max-w-[86rem] px-6 py-12 md:px-10 md:py-16">
        <Reveal>
          <Eyebrow className="mb-4">Dashboard</Eyebrow>
        </Reveal>

        <WelcomeSection displayName={displayName} loading={loading} />

        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Left column: status + activity */}
          <div className="flex flex-col gap-6 lg:col-span-2">
            <SafetyStatus />
            <RecentActivity />
            <ScanHistory />
          </div>

          {/* Right column: actions + notifications */}
          <div className="flex flex-col gap-6">
            <QuickActions />
            <NotificationsPanel />
          </div>
        </div>
      </div>
    </main>
  );
}
