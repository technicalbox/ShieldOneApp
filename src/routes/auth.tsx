import { useState, useEffect, useRef } from "react";
import { Link, useNavigate, createFileRoute, redirect } from "@tanstack/react-router";
import { MoveRight } from "lucide-react";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
} from "firebase/auth";
import { auth } from "@/lib/firebase/client";
import { friendlyAuthError } from "@/lib/auth/errors";
import { signInWithGoogle, checkRedirectAuth } from "@/lib/auth/google-auth";

const SAFE_REDIRECT = /^\/[A-Za-z0-9\-._~/]*$/;

function safeRedirect(value: unknown): string | undefined {
  if (typeof value !== "string" || !value) return undefined;
  if (value.startsWith("//") || !SAFE_REDIRECT.test(value)) return undefined;
  if (value === "/auth") return undefined;
  return value;
}

export const Route = createFileRoute("/auth")({
  ssr: false,
  validateSearch: (search: Record<string, unknown>): { redirect?: string; mode?: "signup" } => ({
    redirect: safeRedirect(search["redirect"]),
    mode: search["mode"] === "signup" ? ("signup" as const) : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Sign in — ShieldOne" },
      { name: "description", content: "Sign in or create your ShieldOne account." },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  beforeLoad: async ({ search }) => {
    if (auth.currentUser) {
      throw redirect({ to: search.redirect ?? "/dashboard", replace: true });
    }
  },
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const { redirect: redirectTo, mode: initialMode } = Route.useSearch();
  const destination = redirectTo ?? "/dashboard";
  const [mode, setMode] = useState<"login" | "signup">(initialMode === "signup" ? "signup" : "login");
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<ReturnType<typeof friendlyAuthError> | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [googlePending, setGooglePending] = useState(false);

  useEffect(() => {
    checkRedirectAuth().then((cred) => {
      if (cred?.user) {
        navigate({ to: destination, replace: true });
      }
    });
  }, [destination, navigate]);

  async function handleGoogle() {
    setError(null);
    setGooglePending(true);
    try {
      const res = await signInWithGoogle();
      if (res || auth.currentUser) {
        navigate({ to: destination, replace: true });
      }
    } catch (err: any) {
      setError(friendlyAuthError(err));
      setGooglePending(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const email = emailRef.current?.value.trim() ?? "";
    const password = passwordRef.current?.value ?? "";

    if (!email || !password) {
      setError({
        message: "Please enter both email and password.",
        dataSafe: "No information was submitted.",
        nextStep: "Fill in both fields to continue.",
      });
      return;
    }

    setSubmitting(true);
    try {
      if (mode === "signup") {
        await createUserWithEmailAndPassword(auth, email, password);
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
      navigate({ to: destination, replace: true });
    } catch (err: any) {
      setError(friendlyAuthError(err));
      setSubmitting(false);
    }
  }

  return (
    <main className="relative min-h-screen w-full bg-[#05070A] flex flex-col items-center justify-start p-4 sm:p-6 pt-6 sm:pt-16 pb-20 overflow-y-auto">
      {/* Zero-cost GPU-friendly backdrop */}
      <div aria-hidden className="pointer-events-none fixed inset-0 z-0">
        <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_50%_18%,rgba(14,165,233,0.12),transparent_62%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(90%_70%_at_50%_50%,transparent_35%,rgba(5,7,10,0.92))]" />
      </div>
      
      <div className="relative z-10 w-full max-w-md p-5 sm:p-8 rounded-2xl sm:rounded-3xl bg-surface/90 border border-hairline shadow-2xl">
        <div className="text-center mb-6 sm:mb-8">
          <Link to="/" className="inline-block mb-3 sm:mb-4">
            <span className="font-display text-2xl tracking-tight text-white">
              Shield<span className="text-signal">One</span>
            </span>
          </Link>
          <h1 className="text-2xl sm:text-3xl font-light text-white mb-2">
            {mode === "login" ? "Welcome back" : "Create account"}
          </h1>
          <p className="text-sm text-gray-400">
            {mode === "login" ? "Please enter your details to sign in" : "Sign up for a new account"}
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-left">
            <h3 className="text-sm font-medium text-red-400">{error.message}</h3>
            {error.nextStep && (
              <p className="text-sm text-red-400/80 mt-0.5">{error.nextStep}</p>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="space-y-3 sm:space-y-4 mb-6">
            <div>
              <label htmlFor="auth-email" className="sr-only">Email address</label>
              <input
                id="auth-email"
                name="email"
                type="email"
                ref={emailRef}
                defaultValue=""
                autoComplete="email"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                placeholder="Email address"
                disabled={submitting}
                className="w-full min-h-[48px] bg-white/5 border border-white/10 rounded-full px-5 sm:px-6 py-3.5 text-white placeholder-white/40 focus:outline-none focus:border-signal/60 text-base"
              />
            </div>
            <div>
              <label htmlFor="auth-password" className="sr-only">Password</label>
              <input
                id="auth-password"
                name="password"
                type="password"
                ref={passwordRef}
                defaultValue=""
                autoComplete={mode === "signup" ? "new-password" : "current-password"}
                placeholder="Password"
                disabled={submitting}
                className="w-full min-h-[48px] bg-white/5 border border-white/10 rounded-full px-5 sm:px-6 py-3.5 text-white placeholder-white/40 focus:outline-none focus:border-signal/60 text-base"
              />
            </div>
          </div>
          
          <div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full h-12 sm:h-14 rounded-full bg-white text-black hover:bg-neutral-200 border-none min-h-[48px] font-medium flex items-center justify-center transition-opacity disabled:opacity-50 cursor-pointer text-sm sm:text-base"
            >
              {mode === "login" ? "Sign in" : "Create account"}
              <MoveRight className="w-4 h-4 ml-2" />
            </button>
          </div>
        </form>

        <div className="mt-6 sm:mt-8">
          <div className="relative flex items-center gap-4 py-2 sm:py-4">
            <div className="flex-grow border-t border-white/10"></div>
            <span className="text-xs text-white/40 uppercase tracking-wider">or</span>
            <div className="flex-grow border-t border-white/10"></div>
          </div>

          <div className="space-y-3 mt-3 sm:mt-4">
            <button
              type="button"
              onClick={handleGoogle}
              disabled={googlePending || submitting}
              className="w-full h-12 sm:h-14 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-white min-h-[48px] flex items-center justify-center transition-colors disabled:opacity-50 cursor-pointer text-sm sm:text-base"
            >
              <svg viewBox="0 0 24 24" className="w-5 h-5 mr-3 shrink-0" aria-hidden>
                <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.6 5.6 0 0 1-2.4 3.7v3h3.9c2.3-2.1 3.5-5.2 3.5-8.9Z" />
                <path fill="#34A853" d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.9-3c-1.1.7-2.4 1.2-4 1.2-3.1 0-5.7-2.1-6.6-4.9H1.4v3.1A12 12 0 0 0 12 24Z" />
                <path fill="#FBBC05" d="M5.4 14.4a7.2 7.2 0 0 1 0-4.6V6.7H1.4a12 12 0 0 0 0 10.8l4-3.1Z" />
                <path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.5 1.8l3.4-3.4A12 12 0 0 0 1.4 6.7l4 3.1C6.3 6.9 8.9 4.8 12 4.8Z" />
              </svg>
              {googlePending ? "Connecting..." : "Continue with Google"}
            </button>
          </div>
        </div>

        <div className="mt-6 sm:mt-8 text-center text-sm text-white/50">
          {mode === "login" ? (
            <p>
              Don't have an account?{" "}
              <button type="button" onClick={() => setMode("signup")} className="min-h-[44px] py-2 px-1 text-white hover:underline transition-all font-medium cursor-pointer">
                Sign up
              </button>
            </p>
          ) : (
            <p>
              Already have an account?{" "}
              <button type="button" onClick={() => setMode("login")} className="min-h-[44px] py-2 px-1 text-white hover:underline transition-all font-medium cursor-pointer">
                Sign in
              </button>
            </p>
          )}
        </div>
      </div>
    </main>
  );
}
