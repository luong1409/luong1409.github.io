"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Version } from "@/demo/types";
import type { Told } from "@/lib/runs";
import { Talk } from "./Talk";
import { calm } from "./useRun";

export type Scene = { id: string; ask: string } & Record<Version, Told>;

/** Home page: pick what the customer tries, and watch the recorded run play. */
export function Chat({ scenes }: { scenes: Scene[] }) {
  const [at, setAt] = useState(0);
  const [version, setVersion] = useState<Version>("v1");
  const [shown, setShown] = useState(Infinity);
  const [touched, setTouched] = useState(false);
  const log = useRef<HTMLDivElement>(null);
  const told = scenes[at]![version];
  const playing = shown <= told.run.steps.length;

  function play(nextAt: number, v: Version) {
    setAt(nextAt); setVersion(v); setTouched(true); setShown(calm() ? Infinity : 0);
  }
  useEffect(() => { if (!calm()) setShown(0); }, []);
  useEffect(() => {
    if (!playing) return;
    const t = setTimeout(() => setShown((n) => n + 1), shown === 0 ? 900 : 650);
    return () => clearTimeout(t);
  }, [shown, playing]);
  useEffect(() => { const el = log.current!; el.scrollTop = playing ? el.scrollHeight : Math.max(0, (el.querySelector<HTMLElement>(".bubble.agent")?.offsetTop ?? 0) - 150); }, [shown, at, version, playing]);

  return (
    <div className="play">
      <div className="asks" role="group" aria-label="What the customer tries">{scenes.map((s, i) => <button key={s.id} type="button" aria-pressed={i === at} onClick={() => play(i, version)}>{s.ask}</button>)}</div>
      <Talk told={told} shown={shown} live={touched} log={log} />
      <div className="ctrl">
        <div className="switch" role="group" aria-label="Agent version">{(["v1", "v2"] as const).map((v) => <button key={v} type="button" aria-pressed={v === version} onClick={() => play(at, v)}>{v === "v1" ? "Before the fix" : "After the fix"}</button>)}</div>
        <button type="button" className="again" onClick={() => playing ? setShown(Infinity) : play(at, version)}>{playing ? "Skip to the end" : "Play again"}</button>
      </div>
      <Link className="all" href={`/demo/#${scenes[at]!.id}`}>Open this case with all its runs</Link>
    </div>
  );
}
