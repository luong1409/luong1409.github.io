"use client";
import { useRef, useState } from "react";
import type { Version } from "@/demo/types";
import type { Told } from "@/lib/runs";

/** The run on screen. The first one comes with the page; the other transcripts load on first use. */
export function useRun(first: Told) {
  const [picked, setPicked] = useState<{ id: string; version: Version; index?: number }>(first);
  const [told, setTold] = useState(first);
  const [failed, setFailed] = useState(false);
  const turn = useRef(0);

  async function show(id: string, version: Version, index?: number) {
    const mine = ++turn.current;
    setPicked({ id, version, index }); setFailed(false);
    try {
      const { tell } = await import("@/lib/told");
      if (mine === turn.current) setTold(tell(id, version, index));
    } catch { if (mine === turn.current) setFailed(true); }
  }
  return { picked, told, failed, show, retry: () => show(picked.id, picked.version, picked.index) };
}

export const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
/** Brings the opened run into view when it is off screen. */
export function reveal(el: HTMLElement | null) {
  if (!el) return;
  const { top } = el.getBoundingClientRect();
  if (top < 0 || top > innerHeight * 0.55) el.scrollIntoView({ behavior: calm() ? "auto" : "smooth", block: "start" });
}
