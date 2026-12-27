"use client";
import { useState } from "react";
import type { MiniCase } from "@/lib/runs";
import { InView } from "./InView";

function Pick({ label, items, at, on }: { label: string; items: string[]; at: number; on: (i: number) => void }) {
  return <div className="pick" role="group" aria-label={label}>{items.map((t, i) => <button key={t} type="button" aria-pressed={i === at} onClick={() => on(i)}>{t}</button>)}</div>;
}

const routes = [["A question", "Knowledge base"], ["A current fact", "Live data"], ["An action", "Platform actions"], ["It can't answer", "A person takes over"]] as const;
function Router() {
  const [at, setAt] = useState(0);
  return (
    <><svg viewBox="0 0 440 250" role="img" aria-label={`The router agent sends ${routes[at]![0].toLowerCase()} to: ${routes[at]![1]}`}>
      {routes.map((r, i) => { const y = 32 + i * 62; const d = `M128 125 C190 125 170 ${y} 232 ${y}`; return <g key={r[0]} className={i === at ? "way on" : "way"}><path d={d} />{i === at && <path key={at} className="run" d={d} pathLength={100} />}<rect x="232" y={y - 24} width="204" height="48" rx="24" /><text x="334" y={y + 6} textAnchor="middle">{r[1]}</text></g>; })}
      <circle className="core" cx="74" cy="125" r="66" /><text className="core-t" x="74" y="121" textAnchor="middle">Router</text><text className="core-t" x="74" y="142" textAnchor="middle">agent</text>
    </svg><Pick label="What the message needs" items={routes.map((r) => r[0])} at={at} on={setAt} /></>
  );
}

const loop = [["Write", "the agent writes C code"], ["Check", "against the real SDK headers, in a container"], ["Score", "scripts mark it pass or fail"], ["Fix", "the model gets the headers and the compiler's errors"]] as const;
function Loop() {
  const [at, setAt] = useState(0);
  const spots = [[150, 36], [264, 150], [150, 264], [36, 150]] as const;
  return (
    <><svg viewBox="-16 0 332 300" role="img" aria-label={`Step ${at + 1} of the loop: ${loop[at]!.join(", ")}`}>
      <circle className="ring" cx="150" cy="150" r="114" /><circle className="ring go" cx="150" cy="150" r="114" pathLength={100} style={{ strokeDashoffset: -25 * at }} />
      {spots.map(([cx, cy], i) => <g key={i} className={i === at ? "stop on" : "stop"}><circle cx={cx} cy={cy} r="32" /><text x={cx} y={cy + 7} textAnchor="middle">{i + 1}</text></g>)}
      <text className="mid" x="150" y="146" textAnchor="middle">{loop[at]![0]}</text>
    </svg><p className="say" aria-live="polite">{loop[at]![1]}</p><Pick label="Step in the loop" items={loop.map((l) => l[0])} at={at} on={setAt} /></>
  );
}

const sift = ["Gather contacts", "Find who decides", "Keep the fits", "Fill in details"];
function Sieve() {
  const [at, setAt] = useState(2);
  // An illustration: which dots stay is made up, and the caption says so.
  const decides = (i: number) => i % 3 === 0, fits = (i: number) => decides(i) && i % 2 === 0;
  return (
    <><div className="dots" role="img" aria-label={`Illustration of the step: ${sift[at]}`}>{Array.from({ length: 48 }, (_, i) => <i key={i} className={at >= 3 && fits(i) ? "full" : at >= 2 && fits(i) ? "fit" : at === 1 && decides(i) ? "fit" : at === 0 ? "in" : "out"} />)}</div>
    <Pick label="Step in the pipeline" items={sift} at={at} on={setAt} /><p className="say">An illustration of the steps, not real counts.</p></>
  );
}

function Pegs({ map }: { map: MiniCase[] }) {
  const [v, setV] = useState<"v1" | "v2">("v1");
  const n = map.filter((c) => c.runs[v].every((r) => r.pass)).length;
  return (
    <><p className="num"><b>{n}</b> of 31 cases passed</p><div className="pegs" role="img" aria-label={`${n} of 31 cases passed all three runs`}>{map.map((c, i) => { const k = c.runs[v].filter((r) => r.pass).length; return <i key={c.id} className={k === 3 ? "up" : k ? "half" : "down"} style={{ transitionDelay: `${i * 14}ms` }}><svg viewBox="0 0 12 12" aria-hidden="true"><path d={k === 3 ? "M2 6.5l2.8 2.8L10 3" : "M3 3l6 6M9 3l-6 6"} /></svg></i>; })}</div>
    <Pick label="Agent version" items={["Before the fix", "After the fix"]} at={v === "v1" ? 0 : 1} on={(i) => setV(i ? "v2" : "v1")} /></>
  );
}

const providers = ["OpenAI", "Anthropic", "DeepSeek", "OpenRouter"];
function Rack() {
  const [at, setAt] = useState(1);
  return (
    <><svg viewBox="0 0 440 236" role="img" aria-label={`Hermes Agent on victus gets its models through 9router, now set to ${providers[at]}`}>
      <rect className="case" x="4" y="4" width="238" height="228" rx="26" /><text className="cap" x="26" y="36">Victus</text>
      <rect className="unit hot" x="24" y="54" width="198" height="70" rx="16" /><text x="123" y="95" textAnchor="middle">Hermes Agent</text><path className="link" d="M123 124v24" /><rect className="unit" x="24" y="148" width="198" height="64" rx="16" /><text x="123" y="186" textAnchor="middle">9router</text>
      {providers.map((p, i) => { const y = 32 + i * 57; const d = `M222 180 C270 180 262 ${y} 306 ${y}`; return <g key={p} className={i === at ? "way on" : "way"}><path d={d} />{i === at && <path key={at} className="run" d={d} pathLength={100} />}<rect x="306" y={y - 21} width="130" height="42" rx="21" /><text x="371" y={y + 6} textAnchor="middle">{p}</text></g>; })}
    </svg><Pick label="Model provider" items={providers} at={at} on={setAt} /></>
  );
}

const trail = [["Words", "It finds out what “rental” means here."], ["Notes", "A note says: leave out test rows."], ["Tables", "It checks the table, then runs a query."], ["Answer", "It answers and names the note it used."]] as const;
function Trail() {
  const [at, setAt] = useState(0);
  return (
    <><svg viewBox="0 0 440 210" role="img" aria-label={`Step ${at + 1} of 4: ${trail[at]![1]}`}>
      <path className="join" d="M110 40H330M110 40V170M330 40V170M110 170H330" fill="none" />
      {trail.map(([name], i) => { const x = i === 0 || i === 3 ? 110 : 330, y = i < 2 ? 40 : 170; return <g key={name} className={i === at ? "dot on" : "dot"}><rect x={x - 88} y={y - 36} width="176" height="72" rx="24" /><text x={x} y={y + 6} textAnchor="middle">{i + 1}. {name}</text></g>; })}
    </svg><p className="say" aria-live="polite">{trail[at]![1]}</p><Pick label="Step to the answer" items={trail.map((t) => t[0])} at={at} on={setAt} /></>
  );
}

const place = [["The page", "A made-up shop page, copied for the demo."], ["Find", "The model sees the old box and reads its words."], ["Remove", "Code takes out the whole box, icon included."], ["Insert", "The new component goes under the button."]] as const;
function Place() {
  const [at, setAt] = useState(0);
  return (
    <><svg viewBox="0 0 440 270" role="img" aria-label={`Step ${at + 1} of 4: ${place[at]![1]}`}>
      <rect className="sheet-bg" x="2" y="2" width="436" height="266" rx="22" /><circle cx="24" cy="24" r="6" /><circle cx="44" cy="24" r="6" /><circle cx="64" cy="24" r="6" />
      <rect className="pic" x="22" y="48" width="164" height="200" rx="16" /><path className="pot" d="M70 176h68l-10 48H80zM104 176v-50M104 146c-26 0-32-18-32-34 20 0 32 12 32 34zM104 136c26 0 32-18 32-34-20 0-32 12-32 34z" />
      <text x="206" y="74">Clay pot</text><rect className="buy" x="206" y="90" width="212" height="48" rx="24" /><text className="buy-t" x="312" y="120" textAnchor="middle">Add to basket</text>
      {at < 2 && <g className={at === 1 ? "old on" : "old"}><rect x="206" y="152" width="212" height="52" rx="12" /><text x="312" y="184" textAnchor="middle">Gift wrap</text></g>}
      {at === 2 && <rect className="gap" x="206" y="152" width="212" height="52" rx="12" />}
      {at === 3 && <g className="fresh"><rect x="206" y="152" width="212" height="52" rx="12" /><text x="312" y="184" textAnchor="middle">New component</text></g>}
      <rect className="line" x="206" y="220" width="190" height="10" rx="5" /><rect className="line" x="206" y="238" width="140" height="10" rx="5" />
    </svg><p className="say" aria-live="polite">{place[at]![1]}</p><Pick label="Step in the demo builder" items={place.map((t) => t[0])} at={at} on={setAt} /></>
  );
}

export function Scene({ slug, map }: { slug: string; map: MiniCase[] }) {
  return <InView className={`scene ${slug}`}>{slug === "customer-support-agent" ? <Router /> : slug === "firmware-coding-agent" ? <Loop /> : slug === "b2b-lead-research" ? <Sieve /> : slug === "data-assistant-that-shows-its-work" ? <Trail /> : slug === "website-demo-builder" ? <Place /> : slug === "agent-evaluation-demo" ? <Pegs map={map} /> : <Rack />}</InView>;
}
