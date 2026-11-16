import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { auth } from "@/lib/firebase/client";
import { AuthNav } from "@/components/dashboard/auth-nav";
import { MobileBottomNav } from "@/components/dashboard/mobile-bottom-nav";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  head: () => ({
    meta: [{ name: "robots", content: "noindex, nofollow" }],
  }),
  beforeLoad: async ({ location }) => {
    // Wait for Firebase to initialize its auth state from IndexedDB, with a 3s safety timeout to prevent stalling
    await Promise.race([
      auth.authStateReady(),
      new Promise((resolve) => setTimeout(resolve, 3000)),
    ]);

    if (!auth.currentUser) {
      throw redirect({
        to: "/auth",
        search: { redirect: location.pathname },
        replace: true,
      });
    }
  },
  component: AuthenticatedLayout,
});

function AuthenticatedLayout() {
  return (
    <div className="min-h-[100svh] bg-deep pb-20 md:pb-0">
      <AuthNav />
      <Outlet />
      <MobileBottomNav />
    </div>
  );
}
