import { useState, useEffect } from "react";
import { Link, useNavigate, createFileRoute, redirect } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { MoveRight } from "lucide-react";
import { OriginButton } from "@/components/ui/origin-button";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
} from "firebase/auth";
import { auth } from "@/lib/firebase/client";
import { friendlyAuthError } from "@/lib/auth/errors";
import { OrganismStage } from "@/components/three/organism-stage";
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
  validateSearch: (search: Record<string, unknown>) => ({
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
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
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

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        duration: 0.8,
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, ease: "easeOut" },
    },
  };

  const buttonVariants = {
    hover: {
      scale: 1.02,
      transition: { duration: 0.2 },
    },
    tap: { scale: 0.98 },
  };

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

    if (!email.trim() || !password) {
      setError({ title: "Validation Error", description: "Please enter both email and password." });
      return;
    }

    setSubmitting(true);
    try {
      if (mode === "signup") {
        await createUserWithEmailAndPassword(auth, email.trim(), password);
      } else {
        await signInWithEmailAndPassword(auth, email.trim(), password);
      }
      navigate({ to: destination, replace: true });
    } catch (err: any) {
      setError(friendlyAuthError(err));
      setSubmitting(false);
    }
  }

  return (
    <main className="relative min-h-[100svh] overflow-x-clip bg-deep">
      <OrganismStage />
      
      <div className="relative min-h-[100svh] z-10 flex items-center justify-center p-4">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="w-full max-w-md p-8 rounded-3xl bg-white/5 dark:bg-black/20 backdrop-blur-3xl border border-white/10 shadow-2xl"
        >
          <motion.div variants={itemVariants} className="text-center mb-8">
            <Link to="/" className="inline-block mb-4">
              <span className="font-display text-2xl tracking-tight text-white">
                Shield<span className="text-signal">One</span>
              </span>
            </Link>
            <h1 className="text-3xl font-light text-gray-900 dark:text-white mb-2">
              {mode === "login" ? "Welcome back" : "Create account"}
            </h1>
            <p className="text-gray-500 dark:text-gray-400">
              {mode === "login" ? "Please enter your details to sign in" : "Sign up for a new account"}
            </p>
          </motion.div>

          {error && (
            <motion.div variants={itemVariants} className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20">
              <h3 className="text-sm font-medium text-red-500">{error.title}</h3>
              <p className="text-sm text-red-500/80">{error.description}</p>
            </motion.div>
          )}

          <form onSubmit={handleSubmit}>
            <motion.div variants={itemVariants} className="space-y-4 mb-6">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email address"
                disabled={submitting}
                className="w-full bg-white/5 border border-white/10 rounded-full px-6 py-4 text-white placeholder-white/40 focus:outline-none focus:border-white/30 transition-colors"
              />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                disabled={submitting}
                className="w-full bg-white/5 border border-white/10 rounded-full px-6 py-4 text-white placeholder-white/40 focus:outline-none focus:border-white/30 transition-colors"
              />
            </motion.div>
            
            <motion.div variants={itemVariants}>
              <OriginButton
                type="submit"
                disabled={submitting}
                className="w-full h-14 rounded-full bg-white text-black hover:bg-neutral-200 dark:bg-white dark:text-black dark:hover:bg-neutral-200 border-none"
              >
                {mode === "login" ? "Sign in" : "Create account"}
                <MoveRight className="w-4 h-4 ml-2" />
              </OriginButton>
            </motion.div>
          </form>

          <motion.div variants={itemVariants} className="mt-8">
            <div className="relative flex items-center gap-4 py-4">
              <div className="flex-grow border-t border-white/10"></div>
              <span className="text-xs text-white/40 uppercase tracking-wider">or</span>
              <div className="flex-grow border-t border-white/10"></div>
            </div>

            <div className="space-y-3 mt-4">
              <OriginButton
                type="button"
                onClick={handleGoogle}
                disabled={googlePending || submitting}
                className="w-full h-14 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-white dark:bg-white/5 dark:text-white dark:hover:bg-white/10"
              >
                <svg viewBox="0 0 24 24" className="w-5 h-5 mr-3" aria-hidden>
                  <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.6 5.6 0 0 1-2.4 3.7v3h3.9c2.3-2.1 3.5-5.2 3.5-8.9Z" />
                  <path fill="#34A853" d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.9-3c-1.1.7-2.4 1.2-4 1.2-3.1 0-5.7-2.1-6.6-4.9H1.4v3.1A12 12 0 0 0 12 24Z" />
                  <path fill="#FBBC05" d="M5.4 14.4a7.2 7.2 0 0 1 0-4.6V6.7H1.4a12 12 0 0 0 0 10.8l4-3.1Z" />
                  <path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.5 1.8l3.4-3.4A12 12 0 0 0 1.4 6.7l4 3.1C6.3 6.9 8.9 4.8 12 4.8Z" />
                </svg>
                {googlePending ? "Connecting..." : "Continue with Google"}
              </OriginButton>
            </div>
          </motion.div>

          <motion.div variants={itemVariants} className="mt-8 text-center text-sm text-white/50">
            {mode === "login" ? (
              <>
                Don't have an account?{" "}
                <button type="button" onClick={() => setMode("signup")} className="text-white hover:underline transition-all">
                  Sign up
                </button>
              </>
            ) : (
              <>
                Already have an account?{" "}
                <button type="button" onClick={() => setMode("login")} className="text-white hover:underline transition-all">
                  Sign in
                </button>
              </>
            )}
          </motion.div>
        </motion.div>
      </div>
    </main>
  );
}
