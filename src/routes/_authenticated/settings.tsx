import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { Check, LogOut, TriangleAlert } from "lucide-react";
import { Reveal } from "@/components/primitives/reveal";
import { Eyebrow } from "@/components/primitives/surfaces";
import { Action } from "@/components/primitives/action";
import { useAuth } from "@/lib/auth/auth-context";
import { updatePassword } from "firebase/auth";
import { friendlyAuthError } from "@/lib/auth/errors";

export const Route = createFileRoute("/_authenticated/settings")({
  head: () => ({
    meta: [
      { title: "Settings — ShieldOne" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: SettingsPage,
});

function SettingsPage() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [pwError, setPwError] = useState<string | null>(null);
  const [pwSaved, setPwSaved] = useState(false);
  const [pwSaving, setPwSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleteText, setDeleteText] = useState("");

  async function handleSignOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await signOut();
    navigate({ to: "/auth", search: {}, replace: true });
  }

  async function handlePassword(e: React.FormEvent) {
    e.preventDefault();
    setPwError(null);
    setPwSaved(false);
    if (password.length < 8) {
      setPwError("Use at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      setPwError("Those two passwords do not match.");
      return;
    }
    setPwSaving(true);
    try {
      if (user) {
        await updatePassword(user, password);
      }
      setPwSaving(false);
    } catch (error: any) {
      setPwSaving(false);
      setPwError(friendlyAuthError(error).message);
      return;
    }
    setPassword("");
    setConfirm("");
    setPwSaved(true);
  }

  return (
    <main className="grain relative min-h-[100svh] bg-deep">
      <div className="relative z-10 mx-auto w-full max-w-[48rem] px-4 py-6 sm:px-6 sm:py-10 md:px-10 md:py-16">
        <Reveal>
          <Eyebrow className="mb-2 sm:mb-4">Settings</Eyebrow>
          <h1 className="font-display text-2xl sm:text-3xl md:text-5xl font-medium leading-[1.05] tracking-tight text-foreground">
            Your account.
          </h1>
        </Reveal>

        <div className="mt-8 sm:mt-10 flex flex-col gap-6">
          <Reveal delay={0.06}>
            <section className="glass rounded-2xl p-4 sm:p-6 md:p-8">
              <p className="label-mono">Account</p>
              <h2 className="mt-2 font-display text-xl font-medium tracking-tight text-foreground">
                Signed in as {user?.email ?? "—"}
              </h2>
              <p className="mt-2 max-w-[52ch] text-sm leading-relaxed text-muted-foreground">
                Your display name and picture live on your profile. ShieldOne keeps your scans
                private to your account.
              </p>
              <Action variant="glass" size="md" asChild className="mt-5 min-h-[44px]">
                <Link to="/profile">Edit profile</Link>
              </Action>
            </section>
          </Reveal>

          <Reveal delay={0.1}>
            <form onSubmit={handlePassword} className="glass rounded-2xl p-4 sm:p-6 md:p-8" noValidate>
              <p className="label-mono">Security</p>
              <h2 className="mt-2 font-display text-xl font-medium tracking-tight text-foreground">
                Change your password
              </h2>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="new-password"
                    className="font-mono text-[0.625rem] uppercase tracking-[0.14em] text-muted-foreground"
                  >
                    New password
                  </label>
                  <input
                    id="new-password"
                    type="password"
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={pwSaving}
                    placeholder="At least 8 characters"
                    className="mt-2 w-full rounded-xl border border-hairline bg-surface/40 px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-signal/40 focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="confirm-password"
                    className="font-mono text-[0.625rem] uppercase tracking-[0.14em] text-muted-foreground"
                  >
                    Confirm
                  </label>
                  <input
                    id="confirm-password"
                    type="password"
                    autoComplete="new-password"
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                    disabled={pwSaving}
                    placeholder="Repeat it"
                    className="mt-2 w-full rounded-xl border border-hairline bg-surface/40 px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-signal/40 focus:outline-none"
                  />
                </div>
              </div>

              {pwError ? (
                <p role="alert" className="mt-5 text-sm text-danger">
                  {pwError}
                </p>
              ) : null}
              {pwSaved ? (
                <p className="mt-5 inline-flex items-center gap-2 text-sm text-safe">
                  <Check className="size-4" aria-hidden />
                  Password updated
                </p>
              ) : null}

              <Action type="submit" variant="signal" size="md" disabled={pwSaving} className="mt-6">
                {pwSaving ? "Updating…" : "Update password"}
              </Action>
            </form>
          </Reveal>

          <Reveal delay={0.14}>
            <section className="glass rounded-2xl p-4 sm:p-6 md:p-8">
              <p className="label-mono">Session</p>
              <h2 className="mt-2 font-display text-xl font-medium tracking-tight text-foreground">
                Sign out of ShieldOne
              </h2>
              <p className="mt-2 max-w-[52ch] text-sm leading-relaxed text-muted-foreground">
                Your scan history stays saved to your account and will be here when you return.
              </p>
              <button
                type="button"
                onClick={() => void handleSignOut()}
                className="mt-5 inline-flex min-h-[44px] items-center gap-3 rounded-pill border border-danger/30 px-5 py-2.5 text-sm font-medium text-danger transition-colors duration-300 hover:bg-danger/10 active:scale-95"
              >
                <LogOut className="size-4" aria-hidden />
                Sign out
              </button>
            </section>
          </Reveal>

          <Reveal delay={0.18}>
            <section className="glass rounded-2xl border-danger/20 p-4 sm:p-6 md:p-8">
              <p className="label-mono text-danger">Danger zone</p>
              <h2 className="mt-2 font-display text-xl font-medium tracking-tight text-foreground">
                Delete your account
              </h2>
              <p className="mt-2 max-w-[52ch] text-sm leading-relaxed text-muted-foreground">
                This removes your profile, scans, and notifications permanently. Deletion is not
                available yet — the confirmation below is here so you can see exactly what it
                will ask for.
              </p>

              {!confirmDelete ? (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="mt-5 inline-flex min-h-[44px] items-center gap-3 rounded-pill border border-hairline px-5 py-2.5 text-sm font-medium text-muted-foreground transition-colors duration-300 hover:border-danger/40 hover:text-danger active:scale-95"
                >
                  <TriangleAlert className="size-4" aria-hidden />
                  Delete account
                </button>
              ) : (
                <div className="mt-5 rounded-xl border border-danger/25 bg-danger/[0.06] p-5">
                  <label
                    htmlFor="delete-confirm"
                    className="text-sm leading-relaxed text-foreground"
                  >
                    Type <span className="font-mono text-danger">DELETE</span> to confirm you
                    understand this cannot be undone.
                  </label>
                  <input
                    id="delete-confirm"
                    value={deleteText}
                    onChange={(e) => setDeleteText(e.target.value)}
                    placeholder="DELETE"
                    className="mt-3 w-full rounded-xl border border-hairline bg-surface/40 px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-danger/40 focus:outline-none sm:max-w-xs"
                  />
                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      disabled
                      aria-disabled
                      title="Account deletion is not available yet"
                      className="inline-flex cursor-not-allowed items-center gap-3 rounded-pill border border-danger/30 px-5 py-2.5 text-sm font-medium text-danger opacity-50"
                    >
                      Permanently delete
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setConfirmDelete(false);
                        setDeleteText("");
                      }}
                      className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                    >
                      Cancel
                    </button>
                  </div>
                  <p className="mt-3 text-xs text-muted-foreground">
                    Deletion arrives in a later release. Until then, contact support and your
                    account will be removed manually.
                  </p>
                </div>
              )}
            </section>
          </Reveal>
        </div>
      </div>
    </main>
  );
}
