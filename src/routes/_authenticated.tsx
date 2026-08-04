import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { auth } from "@/lib/firebase/client";
import { AuthNav } from "@/components/dashboard/auth-nav";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  head: () => ({
    meta: [{ name: "robots", content: "noindex, nofollow" }],
  }),
  beforeLoad: async ({ location }) => {
    // Wait for Firebase to initialize its auth state from IndexedDB
    await auth.authStateReady();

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
    <div className="min-h-[100svh] bg-deep">
      <AuthNav />
      <Outlet />
    </div>
  );
}
