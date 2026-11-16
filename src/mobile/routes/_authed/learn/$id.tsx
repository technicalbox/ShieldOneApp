import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { AlertOctagon, BadgeCheck, CheckCircle2, ChevronLeft, ChevronRight, MessageSquareQuote, ShieldCheck, TriangleAlert, XCircle } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { Button, Card, Reveal, TopBar } from "@/mobile/components/kit";
import { LESSONS, lessonById, type Lesson } from "@/mobile/lib/lessons";
import { setState, useStore } from "@/mobile/lib/store";
import { cn } from "@/mobile/lib/utils";
import { ICONS } from "./index";

export const Route = createFileRoute("/_authed/learn/$id")({
  loader: ({ params }) => { const l = lessonById(params.id); if (!l) throw notFound(); return { title: l.title, intro: l.intro }; },
  head: ({ loaderData }) => ({ meta: [{ title: `${loaderData?.title ?? "Lesson"} — ShieldOne` }, { name: "description", content: loaderData?.intro ?? "Safety lesson" }, { property: "og:title", content: loaderData?.title ?? "Lesson" }, { property: "og:description", content: loaderData?.intro ?? "Safety lesson" }] }),
  component: LessonPage,
});

function Section({ icon, title, children, tone = "" }: { icon: ReactNode; title: string; children: ReactNode; tone?: string }) {
  return <Reveal><Card className={tone}><p className="mb-3 flex items-center gap-2 font-bold">{icon}{title}</p>{children}</Card></Reveal>;
}
const List = ({ items }: { items: string[] }) => <ul className="space-y-2.5">{items.map((s) => <li key={s} className="flex gap-2.5 text-[15px] leading-relaxed"><span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-primary" />{s}</li>)}</ul>;

function LessonPage() {
  const { id } = Route.useParams();
  const l = lessonById(id)!;
  const lang = useStore((s) => s.lang);
  const done = useStore((s) => s.completed.includes(id));
  const [quiz, setQuiz] = useState(false);
  useEffect(() => { setQuiz(false); window.scrollTo(0, 0); }, [id]);
  const idx = LESSONS.findIndex((x) => x.id === id);
  const prev = LESSONS[idx - 1]; const next = LESSONS[idx + 1];
  const I = ICONS[id];
  const toggle = () => setState((s) => ({ completed: done ? s.completed.filter((x) => x !== id) : [...s.completed, id] }));
  if (quiz) return <QuizView l={l} onExit={() => setQuiz(false)} />;
  return (
    <div>
      <TopBar title={`Lesson ${idx + 1} of ${LESSONS.length}`} />
      <div className="mb-5 mt-2 flex items-start gap-4">
        <div className="grid size-14 shrink-0 place-items-center rounded-2xl bg-primary text-primary-foreground"><I className="size-7" /></div>
        <div className="min-w-0"><h1 className="text-[26px] font-bold leading-tight">{lang === "te" ? l.titleTe : l.title}</h1>{lang === "te" && <p className="text-sm text-muted-foreground">{l.title}</p>}</div>
      </div>
      <p className="mb-5 text-[16px] leading-relaxed">{lang === "te" ? l.introTe : l.intro}</p>
      <div className="space-y-3">
        <Section icon={<TriangleAlert className="size-5 text-warn" />} title="Common warning signs"><List items={l.signs} /></Section>
        <Section icon={<MessageSquareQuote className="size-5 text-primary" />} title="Real example" tone="bg-primary-soft"><p className="text-[15px] italic leading-relaxed">{l.example}</p></Section>
        <Section icon={<ShieldCheck className="size-5 text-safe" />} title="How to protect yourself"><List items={l.protect} /></Section>
        <Section icon={<AlertOctagon className="size-5 text-danger" />} title="If you become a victim"><List items={l.victim} /></Section>
      </div>
      <div className="mt-6 grid grid-cols-2 gap-3">
        <Button variant={done ? "secondary" : "ink"} size="md" onClick={toggle}>{done ? <><BadgeCheck className="size-4 text-safe" />Completed</> : "Mark as Completed"}</Button>
        <Button size="md" onClick={() => { setQuiz(true); window.scrollTo(0, 0); }}>Take Quiz</Button>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-3">
        {prev ? <Link to="/learn/$id" params={{ id: prev.id }} className="press flex h-12 items-center gap-1 rounded-full bg-card px-4 text-sm font-semibold shadow-card"><ChevronLeft className="size-4 shrink-0" /><span className="truncate">Previous</span></Link> : <span />}
        {next ? <Link to="/learn/$id" params={{ id: next.id }} className="press flex h-12 items-center justify-end gap-1 rounded-full bg-card px-4 text-sm font-semibold shadow-card"><span className="truncate">Next Lesson</span><ChevronRight className="size-4 shrink-0" /></Link> : <span />}
      </div>
    </div>
  );
}

function QuizView({ l, onExit }: { l: Lesson; onExit: () => void }) {
  const [i, setI] = useState(0); const [pick, setPick] = useState<number | null>(null); const [score, setScore] = useState(0);
  const finished = i >= l.quiz.length;
  const q = l.quiz[i];
  return (
    <div>
      <TopBar title={`${l.title} quiz`} />
      {finished ? (
        <Card className="mt-6 text-center">
          <div className="mx-auto grid size-16 place-items-center rounded-full bg-safe-soft text-safe"><BadgeCheck className="size-8" /></div>
          <p className="mt-4 text-xl font-bold">You scored {score}/{l.quiz.length}</p>
          <p className="mt-1 text-sm text-muted-foreground">Great work learning to spot scams.</p>
          <div className="mt-6 grid gap-3">
            <Button onClick={() => { setState((s) => ({ completed: s.completed.includes(l.id) ? s.completed : [...s.completed, l.id] })); onExit(); }}>Mark lesson complete</Button>
            <Button variant="secondary" onClick={() => { setI(0); setPick(null); setScore(0); }}>Try again</Button>
          </div>
        </Card>
      ) : (
        <>
          <p className="mt-2 text-sm font-semibold text-primary">Question {i + 1} of {l.quiz.length}</p>
          <h1 className="mt-2 text-[22px] font-bold leading-snug">{q.q}</h1>
          <div className="mt-6 space-y-3" role="radiogroup">
            {q.options.map((o, k) => {
              const answered = pick !== null; const correct = k === q.correct; const chosen = pick === k;
              return (
                <button key={o} role="radio" aria-checked={chosen} disabled={answered} onClick={() => { setPick(k); if (correct) setScore((s) => s + 1); }}
                  className={cn("press flex min-h-14 w-full items-center gap-3 rounded-2xl border-2 bg-card p-4 text-left text-[15px] font-medium transition-colors",
                    answered && correct && "border-safe bg-safe-soft", answered && chosen && !correct && "border-danger bg-danger-soft", !answered && "border-transparent shadow-card")}>
                  <span className="flex-1">{o}</span>
                  {answered && correct && <CheckCircle2 className="size-5 shrink-0 text-safe" aria-label="Correct answer" />}
                  {answered && chosen && !correct && <XCircle className="size-5 shrink-0 text-danger" aria-label="Your answer, incorrect" />}
                </button>
              );
            })}
          </div>
          {pick !== null && (
            <div className="screen-in mt-5">
              <Card className={pick === q.correct ? "bg-safe-soft" : "bg-danger-soft"}><p className="font-bold">{pick === q.correct ? "Correct!" : "Not quite."}</p><p className="mt-1 text-sm leading-relaxed">{q.why}</p></Card>
              <Button className="mt-4 w-full" onClick={() => { setI(i + 1); setPick(null); }}>Continue</Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
