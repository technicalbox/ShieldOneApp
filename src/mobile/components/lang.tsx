import { Check } from "lucide-react";
import { Sheet } from "./kit";
import { setState, useStore, type Lang } from "@/mobile/lib/store";
import { cn } from "@/mobile/lib/utils";

export function LanguageSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const lang = useStore((s) => s.lang);
  const opts: { v: Lang; l: string; s: string }[] = [{ v: "en", l: "English", s: "English" }, { v: "te", l: "తెలుగు", s: "Telugu" }];
  return (
    <Sheet open={open} onClose={onClose} title="Language / భాష">
      <div className="space-y-2">
        {opts.map((o) => (
          <button key={o.v} onClick={() => { setState(() => ({ lang: o.v })); onClose(); }} className={cn("press flex w-full items-center justify-between rounded-2xl border p-4 text-left", lang === o.v && "border-primary bg-primary-soft")}>
            <span><span className="block font-semibold">{o.l}</span><span className="text-sm text-muted-foreground">{o.s}</span></span>
            {lang === o.v && <Check className="size-5 text-primary" />}
          </button>
        ))}
      </div>
    </Sheet>
  );
}
