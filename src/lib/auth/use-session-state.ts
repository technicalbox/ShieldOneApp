import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "@/lib/firebase/client";

export type SessionState = "unknown" | "signed-in" | "signed-out";

/**
 * Client-only session probe for public pages. Starts as "unknown" so the
 * server-rendered markup and the first client render always agree.
 */
export function useSessionState(): SessionState {
  const [state, setState] = useState<SessionState>("unknown");

  useEffect(() => {
    let mounted = true;
    
    // Check initial state immediately if it's already resolved
    if (auth.currentUser) {
      setState("signed-in");
    }

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (mounted) setState(user ? "signed-in" : "signed-out");
    });
    
    return () => {
      mounted = false;
      unsubscribe();
    };
  }, []);

  return state;
}
