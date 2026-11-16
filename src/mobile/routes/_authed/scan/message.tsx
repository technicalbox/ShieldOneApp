import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ClipboardPaste, Lock, X } from "lucide-react";
import { useState } from "react";
import { Button, Card, PageHead, Reveal, Scanning, TopBar } from "@/mobile/components/kit";
import { runRealMobileScan } from "@/mobile/lib/scan-bridge";

export const Route = createFileRoute("/_authed/scan/message")({
  head: () => ({ meta: [{ title: "Message Safety Check — ShieldOne" }, { name: "description", content: "Paste a suspicious SMS or message to see if it may be a scam." }, { property: "og:title", content: "Message Safety Check" }, { property: "og:description", content: "Check suspicious messages." }] }),
  component: MessageScan,
});

export const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
export async function pasteInto(set: (v: string) => void) {
  try { set(await navigator.clipboard.readText()); } catch { /* permission denied */ }
}
const MAX = 2000;

function MessageScan() {
  const nav = useNavigate();
  const [text, setText] = useState(""); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  const canPaste = typeof navigator !== "undefined" && !!navigator.clipboard?.readText;
  async function scan() {
    if (!text.trim()) { setErr("Paste or type a message first."); return; }
    setBusy(true);
    try {
      const s = await runRealMobileScan({ type: "message", input: text.trim() });
      nav({ to: "/result/$id", params: { id: s.id }, replace: true });
    } catch (e: any) {
      setErr(e?.message || "Failed to complete scan. Please try again.");
      setBusy(false);
    }
  }
  if (busy) return <div><TopBar title="Message check" back={false} /><div className="mt-16"><Scanning label="Checking your message" /></div></div>;
  return (
    <div>
      <TopBar title="Message check" />
      <PageHead title="Message Safety Check" desc="Paste a suspicious SMS or message to understand whether it may be a scam." />
      <Card className="p-3">
        <label htmlFor="msg" className="sr-only">Message</label>
        <textarea id="msg" rows={7} maxLength={MAX} value={text} onChange={(e) => { setText(e.target.value); setErr(""); }} placeholder="Paste your message here..." aria-invalid={!!err}
          className="block w-full resize-none rounded-2xl bg-secondary p-4 text-[15px] leading-relaxed outline-none focus:ring-4 focus:ring-primary/15" />
        <div className="mt-2 flex items-center justify-between px-1">
          <div className="flex gap-2">
            {canPaste && <button onClick={() => pasteInto(setText)} className="press inline-flex h-10 items-center gap-1.5 rounded-full bg-primary-soft px-3 text-sm font-semibold text-primary"><ClipboardPaste className="size-4" />Paste</button>}
            {text && <button onClick={() => setText("")} className="press inline-flex h-10 items-center gap-1.5 rounded-full bg-secondary px-3 text-sm font-semibold"><X className="size-4" />Clear</button>}
          </div>
          <span className="text-xs tabular-nums text-muted-foreground">{text.length}/{MAX}</span>
        </div>
      </Card>
      {err && <p className="mt-2 px-1 text-sm text-danger" role="alert">{err}</p>}
      <Button onClick={scan} className="mt-4 w-full">Scan Message</Button>
      <Reveal className="mt-8">
        <h2 className="mb-3 text-lg font-bold">Common warning signs</h2>
        <div className="grid grid-cols-2 gap-2">
          {["Unexpected prize messages", "Requests for OTP or PIN", "Urgent banking warnings", "Unknown payment requests"].map((s) => <div key={s} className="rounded-2xl bg-card p-3 text-sm font-medium shadow-card">{s}</div>)}
        </div>
      </Reveal>
      <p className="mt-6 flex items-start gap-2 px-1 text-xs leading-relaxed text-muted-foreground"><Lock className="mt-0.5 size-3.5 shrink-0" />Your message is checked on this phone and is not shared with anyone.</p>
    </div>
  );
}
