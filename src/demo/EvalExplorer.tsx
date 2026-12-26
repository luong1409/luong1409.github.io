"use client";
import { useEffect, useMemo, useState } from "react";
import { cases } from "./cases";
import { passes } from "./checks";
import { evals, tiles } from "./data";
import { RunView } from "./RunView";
import { ScoreGrid } from "./ScoreGrid";
import type { Version } from "./types";

const START = "split-refund";

export function EvalExplorer() {
  const scores = useMemo(() => ({ v1: tiles("v1"), v2: tiles("v2") }), []);
  const [version, setVersion] = useState<Version>("v1");
  const [id, setId] = useState(START);
  const [run, setRun] = useState(0);
  const [shown, setShown] = useState(Infinity);

  useEffect(() => {
    const read = () => {
      const wanted = decodeURIComponent(location.hash.slice(1));
      if (cases.some((c) => c.id === wanted)) { setId(wanted); setRun(0); setShown(Infinity); }
    };
    read();
    addEventListener("hashchange", read);
    return () => removeEventListener("hashchange", read);
  }, []);

  const current = cases.find((c) => c.id === id)!;
  const runs = evals[version].results.find((r) => r.id === id)!.runs;
  const active = runs[run]!;
  const done = shown > active.steps.length;

  return (
    <div className="explorer">
      <div className="sheet">
        <ScoreGrid scores={scores} version={version} selected={id}
          onVersion={(v) => { setVersion(v); setShown(Infinity); }}
          onSelect={(next) => { setId(next); setRun(0); setShown(Infinity); history.replaceState(null, "", `#${next}`); }} />
      </div>
      <section className="sheet case" aria-label="Selected case">
        <p className="recorded">Recorded run, sample data</p>
        <h3>{current.title}</h3>
        {current.held && <p className="held">Held-back case: its result was not used to write the fix.</p>}
        <div className="runs" role="group" aria-label="Run">
          {runs.map((r, i) => (
            <button key={i} type="button" aria-pressed={i === run} onClick={() => { setRun(i); setShown(Infinity); }}>
              Run {i + 1}: {passes(current.checks, r) ? "passed" : "failed"}
            </button>
          ))}
        </div>
        <RunView from={current.from} message={current.message} run={active} checks={current.checks} shown={shown} />
        <div className="stepper">
          {done
            ? <button type="button" className="button quiet" onClick={() => setShown(0)}>Replay step by step</button>
            : <>
                <button type="button" className="button" onClick={() => setShown(shown + 1)}>Next step</button>
                <button type="button" className="button quiet" onClick={() => setShown(Infinity)}>Show all</button>
              </>}
        </div>
      </section>
    </div>
  );
}
