import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { onAuthStateChanged, User, signOut as firebaseSignOut } from "firebase/auth";
import { doc, getDoc, onSnapshot } from "firebase/firestore";
import { auth, db } from "@/lib/firebase/client";

// Define our types mapping to the Firestore structure we planned
export type UserProfile = {
  id: string;
  display_name: string | null;
  avatar_url: string | null;
  created_at: string;
};

export type UserRole = {
  role: "admin" | "user";
};

type AuthState = {
  user: User | null;
  profile: UserProfile | null;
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
    try {
      // With our nested structure: users/{userId}/profile/main and users/{userId}/settings/role
      // Or we can just store the profile directly in users/{userId} and role in users/{userId}/role/main
      // Actually let's just fetch users/{userId}/profile/main
      const profileRef = doc(db, `users/${userId}/profile`, "main");
      const roleRef = doc(db, `users/${userId}/role`, "main");

      const [profileSnap, roleSnap] = await Promise.all([
        getDoc(profileRef),
        getDoc(roleRef)
      ]);

      setState((prev) => ({
        ...prev,
        profile: profileSnap.exists() ? (profileSnap.data() as UserProfile) : null,
        role: roleSnap.exists() ? (roleSnap.data() as UserRole) : null,
      }));
    } catch (e) {
      console.error("Failed to load profile:", e);
    }
  }

  useEffect(() => {
    let mounted = true;

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!mounted) return;
      if (user) {
        setState({
          user,
          profile: null,
          role: null,
          loading: true,
        });
        await loadProfile(user.uid);
        if (mounted) {
          setState((prev) => ({ ...prev, loading: false }));
        }
      } else {
        setState(UNAUTHED_STATE);
      }
    });

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      ...state,
      signOut: async () => {
        await firebaseSignOut(auth);
        setState(UNAUTHED_STATE);
      },
      refreshProfile: async () => {
        if (state.user) await loadProfile(state.user.uid);
      },
    }),
    [state]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
