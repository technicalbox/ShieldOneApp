import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

export const getRouter = () => {
  const queryClient = new QueryClient();

  const router = createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    defaultPreloadStaleTime: 0,
    defaultPendingComponent: () => (
      <div className="flex min-h-[100svh] items-center justify-center bg-[#05070A] text-[#B3CFE5]">
        <div className="text-center">
          <div className="w-9 h-9 border-[2.5px] border-[#B3CFE5]/20 border-t-[#B3CFE5] rounded-full mx-auto mb-3.5 animate-spin" />
          <div className="text-xs uppercase tracking-widest text-[#8E99A8]">ShieldOne</div>
        </div>
      </div>
    ),
  });

  return router;
};
