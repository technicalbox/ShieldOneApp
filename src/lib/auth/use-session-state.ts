import { useEffect, useState } from "react";
import { supabase, isSupabaseConfigured } from "@/lib/supabase/client";

export type SessionState = "unknown" | "signed-in" | "signed-out";

/**
 * Client-only session probe for public pages. Starts as "unknown" so the
 * server-rendered markup and the first client render always agree.
 */
export function useSessionState(): SessionState {
  const [state, setState] = useState<SessionState>("unknown");

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      setState("signed-out");
      return;
    }
    let mounted = true;
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (mounted) setState(session ? "signed-in" : "signed-out");
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (mounted) setState(session ? "signed-in" : "signed-out");
    });
    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  return state;
}
