import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ChevronRight, CircleHelp, Info, LogOut, Mail, Phone, Settings, ShieldCheck, UserPen } from "lucide-react";
import { useState } from "react";
import { Button, Card, PageHead, Reveal, RowLink, Sheet } from "@/mobile/components/kit";
import { currentUser, logout, useStore } from "@/mobile/lib/store";
import { useT } from "@/mobile/lib/i18n";

export const Route = createFileRoute("/_authed/profile/")({
  head: () => ({ meta: [{ title: "My Profile — ShieldOne" }, { name: "description", content: "Your ShieldOne profile and settings." }, { property: "og:title", content: "My Profile" }, { property: "og:description", content: "Your ShieldOne profile." }] }),
  component: Profile,
});

function Profile() {
  const t = useT(); const nav = useNavigate();
  const u = useStore((s) => currentUser(s));
  const [confirm, setConfirm] = useState(false);
  if (!u) return null;
  const rows = [
    { to: "/profile/edit", i: <UserPen className="size-5" />, t: "Edit Profile", d: "Change your name, email or mobile" },
    { to: "/settings", i: <Settings className="size-5" />, t: "Account Settings", d: "Language, text size, voice" },
    { to: "/settings", i: <ShieldCheck className="size-5" />, t: "Privacy & Security", d: "How your data is handled" },
    { to: "/learn", i: <CircleHelp className="size-5" />, t: "Help & Support", d: "Lessons and the 1930 helpline" },
    { to: "/settings", i: <Info className="size-5" />, t: "About ShieldOne", d: "Version and information" },
  ];
  return (
    <div className="pt-safe">
      <PageHead title={t("My Profile")} />
      <Reveal>
        <Card className="flex flex-col items-center text-center">
          <div className="grid size-20 place-items-center rounded-full bg-primary text-3xl font-bold text-primary-foreground">{u.name.charAt(0).toUpperCase()}</div>
          <p className="mt-3 text-xl font-bold">{u.name}</p>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground"><Mail className="size-3.5" />{u.email}</p>
          <p className="flex items-center gap-1.5 text-sm text-muted-foreground"><Phone className="size-3.5" />+91 {u.mobile}</p>
        </Card>
      </Reveal>
      <Reveal className="mt-4"><Card className="p-2">{rows.map((r) => <div key={r.t} className="flex items-center"><div className="min-w-0 flex-1"><RowLink to={r.to} icon={r.i} title={r.t} desc={r.d} /></div><ChevronRight className="mr-3 size-4 text-muted-foreground" /></div>)}</Card></Reveal>
      <Button variant="secondary" className="mt-4 w-full text-danger" onClick={() => setConfirm(true)}><LogOut className="size-5" />Logout</Button>
      <Sheet open={confirm} onClose={() => setConfirm(false)} title="Log out?">
        <p className="mb-5 text-sm text-muted-foreground">You can log back in any time. Your scan history stays on this phone.</p>
        <div className="grid grid-cols-2 gap-3"><Button variant="secondary" onClick={() => setConfirm(false)}>Cancel</Button><Button variant="danger" onClick={() => { logout(); nav({ to: "/welcome", replace: true }); }}>Logout</Button></div>
      </Sheet>
    </div>
  );
}
