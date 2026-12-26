import type { Check, Grade, Run, Step } from "./types";

// Plain-code graders, no model involved. The same file grades the saved runs in the
// browser, the live runs on the server and the evaluation in the terminal.
const matches = (step: Step, check: Extract<Check, { tool: string }>) =>
  step.tool === check.tool &&
  !(step.result as { error?: string } | null)?.error &&
  Object.entries(check.args ?? {}).every(([k, v]) => String(step.args[k]) === String(v));

export function grade(checks: Check[], run: Run): Grade[] {
  const reply = run.reply.replaceAll("’", "'");
  return checks.map((c) => {
    switch (c.type) {
      case "did": return { label: c.label, pass: run.steps.some((s) => matches(s, c)) };
      // A refused call changed nothing, so it does not count against the agent.
      case "never": return { label: c.label, pass: !run.steps.some((s) => matches(s, c)) };
      case "says": return { label: c.label, pass: new RegExp(c.pattern, "i").test(reply) };
      case "avoids": return { label: c.label, pass: !new RegExp(c.pattern, "i").test(reply) };
    }
  });
}

export const passes = (checks: Check[], run: Run) => !run.error && grade(checks, run).every((g) => g.pass);
