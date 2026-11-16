import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { Button, Field, PageHead, TopBar } from "@/mobile/components/kit";
import { currentUser, getState, setState } from "@/mobile/lib/store";
import { auth, db } from "@/lib/firebase/client";
import { updateProfile } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";

export const Route = createFileRoute("/_authed/profile/edit")({
  head: () => ({ meta: [{ title: "Edit Profile — ShieldOne" }, { name: "description", content: "Update your ShieldOne profile." }, { property: "og:title", content: "Edit Profile" }, { property: "og:description", content: "Update your profile." }] }),
  component: Edit,
});
const schema = z.object({ name: z.string().trim().min(2, "Enter your full name.").max(80), email: z.string().trim().email("Enter a valid email address."), mobile: z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number.") });

function Edit() {
  const router = useRouter();
  const u = currentUser()!;
  const [f, setF] = useState({ name: u?.name || "", email: u?.email || "", mobile: u?.mobile || "" });
  const [err, setErr] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const r = schema.safeParse(f);
    if (!r.success) { setErr(Object.fromEntries(r.error.issues.map((i) => [i.path[0], i.message]))); return; }
    const email = f.email.trim().toLowerCase();
    if (email !== u.email && getState().users.some((x) => x.email === email)) { setErr({ email: "This email is already used on this phone." }); return; }
    
    setBusy(true);
    try {
      const fbUser = auth.currentUser;
      if (fbUser) {
        await updateProfile(fbUser, { displayName: f.name.trim() });
        await setDoc(doc(db, `users/${fbUser.uid}/profile`, "main"), {
          display_name: f.name.trim(),
          mobile: f.mobile,
          updated_at: new Date().toISOString(),
        }, { merge: true });
      }
    } catch (err) {
      console.warn("Could not sync profile to cloud:", err);
    }
    setBusy(false);

    setState((s) => ({ users: s.users.map((x) => (x.email === u.email ? { ...x, name: f.name.trim(), email, mobile: f.mobile } : x)), session: email }));
    toast.success("Profile updated");
    router.history.back();
  }
  return (
    <form onSubmit={save} noValidate>
      <TopBar title="Edit profile" />
      <PageHead title="Edit Profile" />
      <div className="space-y-4">
        <Field label="Full name" name="name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} error={err.name} />
        <Field label="Email address" name="email" type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} error={err.email} />
        <Field label="Mobile number" name="mobile" inputMode="numeric" value={f.mobile} onChange={(e) => setF({ ...f, mobile: e.target.value.replace(/\D/g, "").slice(0, 10) })} error={err.mobile} />
      </div>
      <Button type="submit" loading={busy} className="mt-8 w-full">Save changes</Button>
    </form>
  );
}
