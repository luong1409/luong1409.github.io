"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Version } from "@/demo/types";
import type { MiniCase, Told } from "@/lib/runs";
import { Mark } from "./Peg";
import { Talk } from "./Talk";
import { reveal, useRun } from "./useRun";

const passed = (c: MiniCase, v: Version) => c.runs[v].filter((r) => r.pass).length;
const solid = (c: MiniCase, v: Version) => passed(c, v) === 3;
const names: Record<Version, string> = { v1: "Before the fix", v2: "After the fix" };
const versions = ["v1", "v2"] as const;
const filters: [string, (c: MiniCase) => boolean][] = [
  ["All", () => true], ["Changed by the fix", (c) => solid(c, "v1") !== solid(c, "v2")], ["Still failing", (c) => !solid(c, "v2")], ["Held back", (c) => c.held],
];

/** Demo page: all 31 cases and all 186 recorded runs. The address keeps the open case, as in /demo/#split-refund. */
export function Explorer({ map, first, children }: { map: MiniCase[]; first: Told; children: ReactNode }) {
  const { picked, told, failed, show, retry } = useRun(first);
  const [shown, setShown] = useState(Infinity);
  const [filter, setFilter] = useState(0);
  const [touched, setTouched] = useState(false);
  const box = useRef<HTMLElement>(null);

  function open(id: string, v: Version, index?: number) {
    setShown(Infinity); setTouched(true); show(id, v, index);
    history.replaceState(null, "", `#${id}`);
  }
  useEffect(() => {
    const read = () => {
      const id = decodeURIComponent(location.hash.slice(1));
      if (map.some((c) => c.id === id)) { setShown(Infinity); show(id, "v1"); box.current?.scrollIntoView({ block: "start" }); }
    };
    read();
    addEventListener("hashchange", read);
    return () => removeEventListener("hashchange", read);
  }, []); // the address is read once, then on change

  const mini = map.find((c) => c.id === told.id)!;
  const at = map.indexOf(mini);
  const go = (n: number) => { open(map[(at + n + map.length) % map.length]!.id, told.version); reveal(box.current); };
  const done = shown > told.run.steps.length;
  const total = map.filter((c) => solid(c, picked.version)).length;

  return (
    <>
      <section className="hero board">
        <div className="say-it">{children}</div>
        <div className="play">
          <div className="switch" role="group" aria-label="Agent version">{versions.map((v) => <button key={v} type="button" aria-pressed={v === picked.version} onClick={() => open(picked.id, v)}>{names[v]}</button>)}</div>
          <div className="phone tally">
            <p className="num"><b>{total}</b> of {map.length} cases passed all three runs</p>
            <ul className="pegs">{map.map((c) => { const n = passed(c, picked.version); return <li key={c.id}><button type="button" className={n === 3 ? "up" : n ? "half" : "down"} aria-pressed={c.id === picked.id} title={c.title} aria-label={`${c.title}: ${n}/3 runs passed`} onClick={() => { open(c.id, picked.version); reveal(box.current); }}>{n && n < 3 ? <span>{n}/3</span> : <Mark ok={n === 3} />}</button></li>; })}</ul>
            <ul className="key"><li><i className="up"><Mark ok /></i>all 3 runs passed</li><li><i className="half">1/3</i>some passed</li><li><i className="down"><Mark ok={false} /></i>none passed</li></ul>
          </div>
        </div>
      </section>
      <p className="sr" role="status">{touched ? `Open: ${told.title}, ${names[told.version].toLowerCase()}, run ${told.index + 1}, ${told.pass ? "passed" : "failed"}` : ""}</p>
      <div className="bench">
        <section className={`open-case ${failed ? "white" : !done ? "sky" : told.pass ? "mint" : "coral"}`} aria-label="Open case" ref={box}>
          {failed ? <div className="missing" role="alert"><h2>That run didn&apos;t load</h2><p>Check your connection, then try again.</p><button type="button" className="btn" onClick={retry}>Try again</button></div> : <>
            <header><p>Case {at + 1} of {map.length}</p><h2>{told.title}</h2>{told.held && <p>Held back: I didn&apos;t use this result to write the fix.</p>}</header>
            <div className="six">{versions.map((v) => <div key={v} role="group" aria-label={names[v]}><b>{names[v]}</b><div className="pick">{mini.runs[v].map((r, i) => <button key={i} type="button" aria-pressed={v === told.version && i === told.index} onClick={() => open(told.id, v, i)}>Run {i + 1} {r.pass ? "passed" : "failed"}</button>)}</div></div>)}</div>
            <Talk key={`${told.id}${told.version}${told.index}`} told={told} shown={shown} open live={touched} waiting="Paused between steps" />
            {done && <ul className="checks" aria-label="Checks">{told.checks.map((c) => <li key={c.label}><i className={c.pass ? "up" : "down"}><Mark ok={c.pass} /></i><span><b>{c.pass ? "Met" : "Missed"}</b> {c.label}</span></li>)}</ul>}
            <div className="steps">
              {/* One button for both, so keyboard focus stays put when the replay starts or ends. */}
              <button type="button" className="btn" onClick={() => setShown(done ? 0 : shown + 1)}>{done ? "Replay step by step" : "Next step"}</button>
              {!done && <button type="button" className="btn light" onClick={() => setShown(Infinity)}>Show all</button>}
              <button type="button" className="btn light" onClick={() => go(-1)}>Previous case</button><button type="button" className="btn light" onClick={() => go(1)}>Next case</button>
            </div>
          </>}
        </section>
        <section className="index white" aria-label="All cases">
          <h2>All 31 cases</h2>
          <div className="pick" role="group" aria-label="Show">{filters.map(([name, test], i) => <button key={name} type="button" aria-pressed={i === filter} onClick={() => setFilter(i)}>{name} ({map.filter(test).length})</button>)}</div>
          <p className="cap" aria-hidden="true"><span>Before</span><span>After</span></p>
          <ul>{map.filter(filters[filter]![1]).map((c) => <li key={c.id}><button type="button" aria-pressed={c.id === picked.id} onClick={() => { open(c.id, picked.version); reveal(box.current); }}>{c.title}<span className="sr">{`: passed ${passed(c, "v1")} of 3 before the fix, ${passed(c, "v2")} of 3 after`}</span>{versions.map((v) => <span key={v} className="marks" aria-hidden="true">{c.runs[v].map((r, i) => <i key={i} className={r.pass ? "up" : "down"}><Mark ok={r.pass} /></i>)}</span>)}</button></li>)}</ul>
        </section>
      </div>
    </>
  );
}
