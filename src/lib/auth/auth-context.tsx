import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase, isSupabaseConfigured } from "@/lib/supabase/client";
import type { Profile, UserRole } from "@/lib/supabase/types";

type AuthState = {
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  role: UserRole | null;
  loading: boolean;
};

type AuthContextValue = AuthState & {
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

const UNAUTHED_STATE: AuthState = {
  user: null,
  session: null,
  profile: null,
  role: null,
  loading: false,
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({
    ...UNAUTHED_STATE,
    loading: true,
  });

  async function loadProfile(userId: string) {
    const [profileResult, roleResult] = await Promise.all([
      supabase.from("profiles").select("*").eq("id", userId).maybeSingle(),
      supabase.from("user_roles").select("*").eq("user_id", userId).maybeSingle(),
    ]);
    setState((prev) => ({
      ...prev,
      profile: (profileResult.data as Profile | null) ?? null,
      role: (roleResult.data as UserRole | null) ?? null,
    }));
  }

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      setState(UNAUTHED_STATE);
      return;
    }

    let mounted = true;

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!mounted) return;
      if (session) {
        setState({
          user: session.user,
          session,
          profile: null,
          role: null,
          loading: true,
        });
        loadProfile(session.user.id);
      } else {
        setState(UNAUTHED_STATE);
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      (async () => {
        if (session) {
          setState({
            user: session.user,
            session,
            profile: null,
            role: null,
            loading: true,
          });
          await loadProfile(session.user.id);
          setState((prev) => ({ ...prev, loading: false }));
        } else {
          setState(UNAUTHED_STATE);
        }
      })();
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      ...state,
      signOut: async () => {
        if (isSupabaseConfigured()) await supabase.auth.signOut();
        setState(UNAUTHED_STATE);
      },
      refreshProfile: async () => {
        if (state.user) await loadProfile(state.user.id);
      },
    }),
    [state],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
