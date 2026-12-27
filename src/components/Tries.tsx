"use client";
import { useState } from "react";

const terms = [["class", "klas", "les"], ["membership card", "lidmaatschapskaart", "ledenpas"]] as const;

/** A made-up sentence, translated by hand with and without two terms from a word list. */
export function WordList() {
  const [on, setOn] = useState([false, false]);
  const word = (i: number) => <b className={on[i] ? "good" : undefined}>{terms[i]![on[i] ? 2 : 1]}</b>;
  return (
    <section className="trybox small-try" aria-label="Try a word list">
      <p className="tag">Sample data: a made-up gym</p>
      <p>“Your class starts at 6. Bring your membership card.”</p>
      <div className="pick" role="group" aria-label="Terms in the word list">{terms.map(([en, , nl], i) => <button key={en} type="button" aria-pressed={on[i]} onClick={() => setOn(on.map((v, k) => (k === i ? !v : v)))}>{en} = {nl}</button>)}</div>
      <p className="out" aria-live="polite" lang="nl">Je {word(0)} begint om 6 uur. Neem je {word(1)} mee.</p>
      <p>{on[0] ? "“Les” is a lesson, which is what the gym means." : "“Klas” is a class at school. It is a correct word in the wrong place."}</p>
    </section>
  );
}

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
