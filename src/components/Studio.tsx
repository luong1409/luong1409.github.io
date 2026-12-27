"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { byId, groups, kinds, links, things, type Kind } from "@/lib/memory";
import type { Places } from "@/lib/places";
import { chats } from "@/lib/studio";
import { Graph } from "./Graph";

const allKinds = Object.keys(kinds) as Kind[];
const groupOf = new Map(groups.map((g) => [g.id, g]));
const notes = things.filter((t) => ["fact", "lesson", "howto"].includes(t.kind)).length;
const none = new Set<string>();

/** For each kind, what its links are called, what they lead to and how many there are. */
const uses = new Map(allKinds.map((k) => {
  const count = new Map<string, number>();
  for (const l of links) if (byId.get(l.from)!.kind === k) { const key = `${l.how}|${byId.get(l.to)!.kind}`; count.set(key, (count.get(key) ?? 0) + 1); }
  return [k, [...count].map(([key, n]) => { const [how, to] = key.split("|") as [string, Kind]; return { how, to, n }; }).sort((a, b) => b.n - a.n)];
}));

/** Everything about one thing, with its links as buttons. */
function Details({ id, onPick }: { id: string; onPick: (id: string | null) => void }) {
  const head = useRef<HTMLHeadingElement>(null);
  useEffect(() => { head.current?.focus({ preventScroll: true }); head.current?.parentElement?.scrollTo(0, 0); }, [id]);
  const t = byId.get(id)!, home = groupOf.get(t.group)!;
  const out = links.filter((l) => l.from === id), back = links.filter((l) => l.to === id);
  const isNote = ["fact", "lesson", "howto"].includes(t.kind);
  const other = (to: string) => { const o = byId.get(to)!; return <span className="to"><i className={`dot-of ${o.kind}`} /><span><b>{o.name}</b> <small>{kinds[o.kind].name.toLowerCase()}{o.group !== t.group && `, ${groupOf.get(o.group)!.name}`}</small></span></span>; };
  return (
    <section className="details" aria-label="Details" onKeyDown={(e) => e.key === "Escape" && onPick(null)}>
      <button type="button" className="close" aria-label="Close details" onClick={() => onPick(null)}>×</button>
      <h4 ref={head} tabIndex={-1}>{t.name}</h4>
      <p className="kind-of"><i className={`dot-of ${t.kind}`} />{kinds[t.kind].name}{t.group !== t.id && ` in ${home.name}`}</p>
      <p>{t.about}</p>
      <p className={t.chat ? "trust open" : "trust"}>{t.chat ? "Saved from a chat. Nobody has checked it yet." : isNote || t.kind === "word" ? `Checked by ${home.team} in ${home.checked}.` : t.kind === "list" ? `Looked after by ${home.team}.` : "Read from the database itself."}</p>
      {out.length > 0 && <><h5>From here ({out.length})</h5><ul>{out.map((l) => <li key={l.how + l.to}><button type="button" onClick={() => onPick(l.to)}><em>{l.how}</em>{other(l.to)}</button></li>)}</ul></>}
      {back.length > 0 && <><h5>To here ({back.length})</h5><ul>{back.map((l) => <li key={l.how + l.from}><button type="button" onClick={() => onPick(l.from)}>{other(l.from)}<em>{l.how} this</em></button></li>)}</ul></>}
    </section>
  );
}

/** A knowledge graph to explore, and three chats that show which parts of it the assistant looks at. All of it is sample data, from src/lib/memory.ts and src/lib/studio.ts. */
export function Studio({ places }: { places: Places }) {
  const [at, setAt] = useState(0);
  const [step, setStep] = useState(0); // 0 is the question, the last one is the answer
  const [playing, setPlaying] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [only, setOnly] = useState<Kind | null>(null);
  const [off, setOff] = useState<Set<string>>(none);
  const [together, setTogether] = useState(true);
  const [tab, setTab] = useState<"map" | "kinds">("map");
  const box = useRef<HTMLDivElement>(null);
  const chat = chats[at]!;
  const end = chat.steps.length + 1;

  useEffect(() => {
    if (!playing) return;
    if (step >= end) { setPlaying(false); return; }
    const t = setTimeout(() => setStep(step + 1), 2600);
    return () => clearTimeout(t);
  }, [playing, step, end]);

  const clear = () => { setPicked(null); setQuery(""); setOnly(null); setOff(none); setTab("map"); };
  const go = (n: number) => { setPlaying(false); clear(); setStep(n); };
  const open = (i: number) => { setAt(i); go(0); };
  const pick = (id: string | null) => {
    if (id && off.has(byId.get(id)!.group)) setOff(new Set([...off].filter((g) => g !== byId.get(id)!.group)));
    if (!id && picked && box.current?.querySelector(".details")?.contains(document.activeElement)) box.current.querySelector<SVGGElement>(`[data-id="${picked}"]`)?.focus({ preventScroll: true });
    setPlaying(false); setPicked(id);
  };

  const now = chat.steps[step - 1];
  const seen = useMemo(() => {
    const m = new Map<string, number>();
    chats[at]!.steps.slice(0, step).forEach((s, i) => s.touches.forEach((id) => m.has(id) || m.set(id, i + 1)));
    return m;
  }, [at, step]);
  const words = query.trim().toLowerCase();
  const found = useMemo(() => (words ? things.filter((t) => !off.has(t.group) && `${t.name} ${kinds[t.kind].name} ${t.about}`.toLowerCase().includes(words)).sort((a, b) => Number(b.name.toLowerCase().includes(words)) - Number(a.name.toLowerCase().includes(words)) || b.size - a.size) : []), [words, off]);
  const bright = useMemo(() => {
    if (picked) return new Set([picked, ...links.flatMap((l) => (l.from === picked ? [l.to] : l.to === picked ? [l.from] : []))]);
    if (words) return new Set(found.map((t) => t.id));
    if (only) return new Set(things.filter((t) => t.kind === only).map((t) => t.id));
    return step ? new Set(seen.keys()) : null;
  }, [picked, words, found, only, step, seen]);
  const replay = !words && !only ? seen : new Map<string, number>();
  const caption = !step || words || only || picked ? null : now ? `Step ${step}: ${now.title}${now.touches.length ? "" : ". Nothing found"}` : seen.size ? "The answer came from these" : "Nothing in the memory helped";

  return (
    <section className="trybox studio" aria-label="Try the assistant on sample data">
      <div className="graph-side" ref={box}>
        <div className="graph-top">
          <div><p className="tag">Sample data: made-up bike hire</p><h3>What is in its memory</h3></div>
          <div className="switch" role="group" aria-label="View"><button type="button" aria-pressed={tab === "map"} onClick={() => setTab("map")}>Map</button><button type="button" aria-pressed={tab === "kinds"} onClick={() => { clear(); setTab("kinds"); }}>Kinds of dot</button></div>
        </div>
        <p className="how">Each dot is one thing the assistant knows, and a line shows that two things belong together. The more lines a dot has, the bigger it is. Press any dot to read about it.</p>
        {tab === "map" ? <>
          <div className="find">
            <label><span className="sr">Find something in the memory</span><input type="search" placeholder="Find something, such as “station”" value={query} onChange={(e) => { setPlaying(false); setPicked(null); setOnly(null); setQuery(e.target.value); }} onKeyDown={(e) => { if (e.key === "Enter" && found[0]) pick(found[0].id); }} /></label>
            <label className="tick"><input type="checkbox" checked={together} onChange={(e) => setTogether(e.target.checked)} /> Keep groups together</label>
            <p className="count"><b>{things.length}</b> things · <b>{links.length}</b> links · <b>{allKinds.length}</b> kinds · <b>{notes}</b> notes · <b>{groups.length}</b> groups</p>
          </div>
          <div className="chips" role="group" aria-label="Show or hide groups">{groups.map((g) => <button key={g.id} type="button" aria-pressed={!off.has(g.id)} onClick={() => { const n = new Set(off); if (!n.delete(g.id)) n.add(g.id); setOff(n); if (picked && n.has(byId.get(picked)!.group)) setPicked(null); }}>{g.name} ({g.count})</button>)}</div>
          <div className="keys">
            <div className="chips" role="group" aria-label="Show one kind">{allKinds.map((k) => <button key={k} type="button" aria-pressed={only === k} onClick={() => { setPlaying(false); setPicked(null); setQuery(""); setOnly(only === k ? null : k); }}><i className={`dot-of ${k}`} />{kinds[k].name}</button>)}</div>
            <ul className="lines"><li><i />same group</li><li><i className="cross" />between groups</li><li><i className="chat" />saved from a chat</li></ul>
          </div>
          <div className="stage">
            <Graph places={places} together={together} off={off} picked={picked} bright={bright} seen={replay} look={now?.touches ?? []} caption={caption} onPick={pick} />
            {picked ? <Details id={picked} onPick={pick} /> : words && (
              <section className="details" aria-label="Search results">
                <h4 role="status">{found.length ? `${found.length} found` : "Nothing found"}</h4>
                {found.length ? <ul>{found.map((t) => <li key={t.id}><button type="button" onClick={() => pick(t.id)}><i className={`dot-of ${t.kind}`} /><span><b>{t.name}</b> <small>{kinds[t.kind].name.toLowerCase()}, {groupOf.get(t.group)!.name}</small></span></button></li>)}</ul> : <p>Nothing in the memory uses this word. The assistant would say so too, and would not guess.</p>}
              </section>
            )}
          </div>
        </> : <ul className="kinds">{allKinds.map((k) => <li key={k}><h4><i className={`dot-of ${k}`} />{kinds[k].name} <small>{things.filter((t) => t.kind === k).length}</small></h4><p>{kinds[k].about}</p>{uses.get(k)!.length > 0 && <ul>{uses.get(k)!.map((u) => <li key={u.how + u.to}>{u.how} <i className={`dot-of ${u.to}`} /> <b>{kinds[u.to].name.toLowerCase()}</b> <small>{u.n}</small></li>)}</ul>}</li>)}</ul>}
      </div>
      <div className="chat-side">
        <div>
          <h3>Watch it answer</h3>
          <div className="pick" role="group" aria-label="Question">{chats.map((c, i) => <button key={c.title} type="button" aria-pressed={i === at} onClick={() => open(i)}>{c.title}</button>)}</div>
          <p className="bubble customer">{chat.question}</p>
          <ol className="bar" aria-label="Steps">{chat.steps.map((s, i) => <li key={i}><button type="button" className={i < step ? "done" : undefined} aria-current={i === step - 1 ? "step" : undefined} aria-label={`Step ${i + 1}: ${s.title}`} onClick={() => go(i + 1)}>{i + 1}</button></li>)}<li><button type="button" className={step === end ? "done" : undefined} aria-current={step === end ? "step" : undefined} onClick={() => go(end)}>Answer</button></li></ol>
          <div className="steps">
            <button type="button" className="btn" onClick={() => go(step === end ? 0 : step + 1)}>{step === end ? "Start again" : "Next step"}</button>
            <button type="button" className="btn light" onClick={() => { if (!playing && step === end) setStep(0); clear(); setPlaying(!playing); }}>{playing ? "Pause" : "Play"}</button>
          </div>
        </div>
        <div className="now" aria-live={playing ? "off" : "polite"}>
          {step === 0 ? <p>Press “Next step” to see what the assistant looks up before it answers. The map lights up each thing it looks at, with the number of the step.</p>
            : now ? <><h3>{step}. {now.title}</h3><p className={now.sql ? "sql" : undefined}>{now.ask}</p><p className="got">What came back</p><ul>{now.got.map((g) => <li key={g}>{g}</li>)}</ul></>
              : <><h3>The answer</h3><p>{chat.answer}</p><p className={chat.solid ? "basis" : "basis none-saved"}>{chat.basis}</p></>}
        </div>
      </div>
    </section>
  );
}
