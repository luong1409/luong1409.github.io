"use client";
import { useEffect, useState, type CSSProperties } from "react";
import { chats, kinds, links, things, type Kind } from "@/lib/studio";

const byId = Object.fromEntries(things.map((t) => [t.id, t]));
const spot = (id: string, view: "at" | "phone") => byId[id]![view];

/** The lines of the graph. There are two sets, because the names sit in other places on a phone. */
function Lines({ view, lit }: { view: "at" | "phone"; lit: (a: string, b: string) => boolean }) {
  return (
    <svg className={view === "at" ? "wide" : "narrow"} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      {links.map(([a, , b]) => { const [x1, y1] = spot(a, view), [x2, y2] = spot(b, view); return <line key={a + b} className={lit(a, b) ? "lit" : undefined} x1={x1} y1={y1} x2={x2} y2={y2} />; })}
    </svg>
  );
}

/** A chat to step through, and the memory it looks in. All of it is sample data from src/lib/studio.ts. */
export function Studio() {
  const [at, setAt] = useState(0);
  const [step, setStep] = useState(0); // 0 is the question, the last one is the answer
  const [playing, setPlaying] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);
  const chat = chats[at]!;
  const end = chat.steps.length + 1;

  useEffect(() => {
    if (!playing) return;
    if (step >= end) { setPlaying(false); return; }
    const t = setTimeout(() => setStep(step + 1), 1700);
    return () => clearTimeout(t);
  }, [playing, step, end]);

  const go = (n: number) => { setPlaying(false); setPicked(null); setStep(n); };
  const open = (i: number) => { setAt(i); go(0); };
  const now = chat.steps[step - 1];
  const seen = new Map<string, number>();
  chat.steps.slice(0, step).forEach((s, i) => s.touches.forEach((id) => seen.has(id) || seen.set(id, i + 1)));
  const thing = picked ? byId[picked]! : null;
  const near = thing ? links.filter(([a, , b]) => a === thing.id || b === thing.id) : [];
  const lit = (a: string, b: string) => (thing ? a === thing.id || b === thing.id : seen.has(a) && seen.has(b));

  return (
    <section className="trybox studio" aria-label="Try the assistant on sample data">
      <div className="chat-side">
        <p className="tag">Sample data: made-up bike hire</p>
        <div className="pick" role="group" aria-label="Question">{chats.map((c, i) => <button key={c.title} type="button" aria-pressed={i === at} onClick={() => open(i)}>{c.title}</button>)}</div>
        <p className="bubble customer">{chat.question}</p>
        <ol className="bar" aria-label="Steps">{chat.steps.map((s, i) => <li key={i}><button type="button" className={i < step ? "done" : undefined} aria-current={i === step - 1 ? "step" : undefined} aria-label={`Step ${i + 1}: ${s.title}`} onClick={() => go(i + 1)}>{i + 1}</button></li>)}<li><button type="button" className={step === end ? "done" : undefined} aria-current={step === end ? "step" : undefined} onClick={() => go(end)}>Answer</button></li></ol>
        <div className="now" aria-live={playing ? "off" : "polite"}>
          {step === 0 ? <p>Press “Next step” to see what the assistant looks up before it answers.</p>
            : now ? <><h3>{step}. {now.title}</h3><p className={now.sql ? "sql" : undefined}>{now.ask}</p><p className="got">What came back</p><ul>{now.got.map((g) => <li key={g}>{g}</li>)}</ul></>
              : <><h3>The answer</h3><p>{chat.answer}</p><p className={chat.solid ? "basis" : "basis none-saved"}>{chat.basis}</p></>}
        </div>
        <div className="steps">
          <button type="button" className="btn" onClick={() => go(step === end ? 0 : step + 1)}>{step === end ? "Start again" : "Next step"}</button>
          <button type="button" className="btn light" onClick={() => { if (!playing && step === end) setStep(0); setPicked(null); setPlaying(!playing); }}>{playing ? "Pause" : "Play"}</button>
        </div>
      </div>
      <div className="graph-side">
        <h3>What is in its memory</h3>
        <p>Numbers show the step that looked at each thing. Press a name to see what it means and what it is connected to.</p>
        <ul className="legend">{(Object.keys(kinds) as Kind[]).map((k) => <li key={k}><i className={k} />{kinds[k]}</li>)}</ul>
        <div className="graph" role="group" aria-label="Things in the memory">
          <Lines view="at" lit={lit} /><Lines view="phone" lit={lit} />
          {things.map((t) => (
            <button key={t.id} type="button" className={`${t.kind}${seen.has(t.id) ? " seen" : ""}`} style={{ "--x": `${t.at[0]}%`, "--y": `${t.at[1]}%`, "--px": `${t.phone[0]}%`, "--py": `${t.phone[1]}%` } as CSSProperties} aria-label={`${t.name}, ${kinds[t.kind].toLowerCase()}${seen.has(t.id) ? `, looked at in step ${seen.get(t.id)}` : ""}`} aria-pressed={t.id === picked} onClick={() => setPicked(t.id === picked ? null : t.id)}>
              {t.name}{seen.has(t.id) && <b aria-hidden="true" data-step={seen.get(t.id)} />}
            </button>
          ))}
        </div>
        <div className="card-of" aria-live="polite">
          {thing ? <><h4>{thing.name}</h4><p>{kinds[thing.kind]}. {thing.about}</p><ul>{near.map(([a, how, b]) => <li key={a + b}>{byId[a]!.name} <i>{how}</i> {byId[b]!.name}</li>)}</ul></> : <p>Press a name in the map to read about it here.</p>}
        </div>
      </div>
    </section>
  );
}
