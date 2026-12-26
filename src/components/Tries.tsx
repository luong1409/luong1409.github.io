"use client";
import { useState } from "react";

const text = [["Mia", "person"], [" needs "], ["four", "amount"], [" "], ["blue chairs", "product"], [" by "], ["Friday", "date"], [". The old ones broke."]] as const;
const labels = ["person", "amount", "product", "date"];

/** Shows what "you choose the labels" means. The words are marked by hand, not by the model. */
export function Labels() {
  const [on, setOn] = useState(["person"]);
  return (
    <section className="trybox small-try" aria-label="Try choosing labels">
      <p className="tag">Made-up example, marked by hand</p>
      <div className="pick" role="group" aria-label="Labels to look for">{labels.map((l) => <button key={l} type="button" aria-pressed={on.includes(l)} onClick={() => setOn(on.includes(l) ? on.filter((x) => x !== l) : [...on, l])}>{l}</button>)}</div>
      <p className="out" aria-live="polite">{text.map(([t, l], i) => (l && on.includes(l) ? <b key={i} className="good">{t}<small>{l}</small></b> : <span key={i}>{t}</span>))}</p>
    </section>
  );
}
