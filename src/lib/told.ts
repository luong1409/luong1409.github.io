import { cases } from "@/demo/cases";
import { grade, passes } from "@/demo/checks";
import { evals } from "@/demo/data";
import type { Version } from "@/demo/types";
import type { Told } from "./runs";

/** One recorded run, ready to show. With no index: the first run that failed, or run 1. */
export function tell(id: string, version: Version, index?: number): Told {
  const c = cases.find((x) => x.id === id)!;
  const runs = evals[version].results.find((r) => r.id === id)!.runs;
  const i = index ?? Math.max(0, runs.findIndex((r) => !passes(c.checks, r)));
  const run = runs[i]!;
  return { id, version, title: c.title, held: Boolean(c.held), from: c.from, message: c.message, run, index: i, pass: passes(c.checks, run), checks: grade(c.checks, run).map((g) => ({ label: g.label, pass: g.pass && !run.error })) };
}
