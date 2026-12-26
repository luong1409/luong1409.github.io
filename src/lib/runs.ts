import { cases } from "@/demo/cases";
import { passes } from "@/demo/checks";
import { evals } from "@/demo/data";
import type { Run, Version } from "@/demo/types";

export type MiniRun = { pass: boolean };
export type MiniCase = { id: string; title: string; held: boolean; runs: Record<Version, MiniRun[]> };
export type Told = { id: string; version: Version; title: string; held: boolean; from: string; message: string; run: Run; index: number; pass: boolean; checks: { label: string; pass: boolean }[] };

/** How every recorded run ended, small enough to send with the page. The transcripts load when asked for. */
export const map: MiniCase[] = cases.map((c) => {
  const runs = (v: Version) => evals[v].results.find((r) => r.id === c.id)!.runs.map((r) => ({ pass: passes(c.checks, r) }));
  return { id: c.id, title: c.title, held: Boolean(c.held), runs: { v1: runs("v1"), v2: runs("v2") } };
});
