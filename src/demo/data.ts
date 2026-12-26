import { cases } from "./cases";
import { passes } from "./checks";
import v1 from "./runs/v1.json";
import v2 from "./runs/v2.json";
import type { EvalFile, Version } from "./types";

export const evals: Record<Version, EvalFile> = { v1: v1 as unknown as EvalFile, v2: v2 as unknown as EvalFile };
export const labels: Record<Version, string> = { v1: "First version", v2: "After the fix" };

export type Tile = { id: string; title: string; held: boolean; passed: number; total: number };

/** One small row per case, so a page can show the scores without loading the transcripts. */
export function tiles(version: Version): Tile[] {
  return cases.map((c) => {
    const runs = evals[version].results.find((r) => r.id === c.id)?.runs ?? [];
    return { id: c.id, title: c.title, held: Boolean(c.held), passed: runs.filter((r) => passes(c.checks, r)).length, total: runs.length };
  });
}
export const solid = (list: Tile[]) => list.filter((t) => t.total > 0 && t.passed === t.total).length;
