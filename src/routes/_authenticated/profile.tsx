import { useEffect, useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Camera, Check } from "lucide-react";
import { Reveal } from "@/components/primitives/reveal";
import { Eyebrow } from "@/components/primitives/surfaces";
import { Action } from "@/components/primitives/action";
import { useAuth } from "@/lib/auth/auth-context";
import { useAvatarUrl } from "@/lib/dashboard/use-avatar-url";
import { doc, setDoc } from "firebase/firestore";
import { ref, uploadBytes } from "firebase/storage";
import { db, storage } from "@/lib/firebase/client";
import { UserAvatar } from "@/components/dashboard/user-avatar";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/profile")({
  head: () => ({
    meta: [
      { title: "Your profile — ShieldOne" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: ProfilePage,
});

const MAX_AVATAR_BYTES = 3 * 1024 * 1024;

function ProfilePage() {
  const { user, profile, refreshProfile } = useAuth();
  const avatarUrl = useAvatarUrl(profile?.avatar_url);
  const fileRef = useRef<HTMLInputElement>(null);

  const [displayName, setDisplayName] = useState(profile?.display_name ?? "");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setDisplayName(profile?.display_name ?? "");
  }, [profile?.display_name]);

  const joined = user?.metadata?.creationTime
    ? new Date(user.metadata.creationTime).toLocaleDateString(undefined, {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "—";

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setError(null);
    setSaved(false);
    const name = displayName.trim();
    if (name.length < 2) {
      setError("Use at least 2 characters for your display name.");
      return;
    }
    setSaving(true);
    try {
      const profileRef = doc(db, `users/${user.uid}/profile`, "main");
      await setDoc(profileRef, { display_name: name, id: user.uid }, { merge: true });
      setSaving(false);
      await refreshProfile();
      setSaved(true);
      toast.success("Profile updated successfully.");
    } catch {
      setSaving(false);
      toast.error("That change could not be saved. Please try again.");
    }
  }

  async function handleAvatar(file: File | undefined) {
    if (!file || !user) return;
    setError(null);
    setSaved(false);
    if (!file.type.startsWith("image/")) {
      setError("Choose an image file for your picture.");
      return;
    }
    if (file.size > MAX_AVATAR_BYTES) {
      setError("Pictures must be smaller than 3 MB.");
      return;
    }
    setUploading(true);
    try {
      const extension = file.name.split(".").pop()?.toLowerCase() ?? "jpg";
      const path = `users/${user.uid}/avatars/avatar-${Date.now()}.${extension}`;
      const storageRef = ref(storage, path);
      await uploadBytes(storageRef, file, { contentType: file.type });
      const profileRef = doc(db, `users/${user.uid}/profile`, "main");
      await setDoc(profileRef, { avatar_url: path, id: user.uid }, { merge: true });
      setUploading(false);
      await refreshProfile();
      setSaved(true);
      toast.success("Profile picture updated.");
    } catch {
      setUploading(false);
      toast.error("That picture could not be uploaded. Please try again.");
    }
  }

  return (
    <main className="grain relative min-h-[100svh] bg-deep">
      <div className="relative z-10 mx-auto w-full max-w-[48rem] px-4 py-6 sm:px-6 sm:py-10 md:px-10 md:py-16">
        <Reveal>
          <Eyebrow className="mb-2 sm:mb-4">Profile</Eyebrow>
          <h1 className="font-display text-2xl sm:text-3xl md:text-5xl font-medium leading-[1.05] tracking-tight text-foreground">
            How you appear here.
          </h1>
        </Reveal>

        <Reveal delay={0.08}>
          <form onSubmit={handleSave} className="glass mt-6 sm:mt-10 rounded-2xl p-4 sm:p-6 md:p-8" noValidate>
            <div className="flex flex-wrap items-center gap-4 sm:gap-6">
              <div className="relative">
                <UserAvatar
                  url={avatarUrl}
                  name={profile?.display_name ?? user?.email ?? "?"}
                  size="size-20"
                  className="text-lg"
                  alt="Your profile picture"
                />
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  disabled={uploading}
                  aria-label="Change your profile picture"
                  className="absolute -bottom-1 -right-1 flex size-9 items-center justify-center rounded-full border border-hairline bg-surface-raised text-foreground transition-colors hover:border-signal/40 hover:text-signal disabled:opacity-50 active:scale-95"
                >
                  <Camera className="size-4" aria-hidden />
                </button>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => void handleAvatar(e.target.files?.[0])}
                />
              </div>
              <div>
                <p className="text-sm text-foreground">Profile picture</p>
                <p className="mt-1 max-w-[36ch] text-xs leading-relaxed text-muted-foreground">
                  {uploading
                    ? "Uploading…"
                    : "PNG or JPG, up to 3 MB. Only you can see this image."}
                </p>
              </div>
            </div>

            <div className="mt-8 flex flex-col gap-6">
              <div>
                <label
                  htmlFor="display-name"
                  className="font-mono text-[0.625rem] uppercase tracking-[0.14em] text-muted-foreground"
                >
                  Display name
                </label>
                <input
                  id="display-name"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  disabled={saving}
                  className="mt-2 w-full rounded-xl border border-hairline bg-surface/40 px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-signal/40 focus:outline-none"
                  placeholder="What should we call you?"
                />
              </div>

              <div className="grid gap-6 sm:grid-cols-2">
                <ReadOnly label="Email" value={user?.email ?? "—"} />
                <ReadOnly label="Joined" value={joined} />
              </div>
            </div>

            {error ? (
              <p role="alert" className="mt-6 text-sm text-danger">
                {error}
              </p>
            ) : null}
            {saved && !error ? (
              <p className="mt-6 inline-flex items-center gap-2 text-sm text-safe">
                <Check className="size-4" aria-hidden />
                Saved
              </p>
            ) : null}

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Action type="submit" variant="signal" size="md" disabled={saving} className="min-h-[44px]">
                {saving ? "Saving…" : "Save changes"}
              </Action>
              <Action variant="ghost" size="md" asChild className="min-h-[44px]">
                <Link to="/settings">Account settings</Link>
              </Action>
            </div>
          </form>
        </Reveal>
      </div>
    </main>
  );
}

function ReadOnly({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="font-mono text-[0.625rem] uppercase tracking-[0.14em] text-muted-foreground">
        {label}
      </p>
      <p className="mt-2 rounded-xl border border-hairline bg-surface/20 px-4 py-3 text-sm text-foreground/80">
        {value}
      </p>
    </div>
  );
}
