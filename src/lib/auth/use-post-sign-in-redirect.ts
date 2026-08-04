import { useEffect } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useSessionState } from "@/lib/auth/use-session-state";

const KEY = "shieldone:redirect";
const SAFE = /^\/[A-Za-z0-9\-._~/]*$/;

/**
 * Google sign-in returns to the site origin. If the visitor was originally
 * heading somewhere protected, send them on the moment the session exists.
 */
export function usePostSignInRedirect() {
  const session = useSessionState();
  const navigate = useNavigate();

  useEffect(() => {
    if (session !== "signed-in") return;
    let stored: string | null = null;
    try {
      stored = window.sessionStorage.getItem(KEY);
      window.sessionStorage.removeItem(KEY);
    } catch {
      return;
    }
    if (!stored || stored.startsWith("//") || !SAFE.test(stored)) return;
    navigate({ to: stored, replace: true });
  }, [session, navigate]);
}
