import { grade } from "./checks";
import type { Case, Run, Step } from "./types";

const verbs: Record<Step["tool"], string> = {
  search_help: "searched the help articles", get_order: "looked up an order", create_refund: "issued a refund", handoff: "passed it to a human",
};

type Props = { from: string; message: string; run: Run; checks?: Case["checks"]; /** How many steps to show. The reply counts as the last one. */ shown?: number };

export function RunView({ from, message, run, checks, shown = Infinity }: Props) {
  const finished = shown > run.steps.length;
  return (
    <>
      <ol className="trace" aria-live="polite">
        <li className="customer"><span className="who">Customer, {from}</span>{message}</li>
        {run.steps.slice(0, shown).map((s, i) => {
          const refused = (s.result as { error?: string } | null)?.error;
          return (
            <li key={i} className={refused ? "refused" : undefined}>
              <span className="who">Agent {refused && s.tool === "create_refund" ? "tried to issue a refund" : verbs[s.tool]}</span>
              <code>{s.tool}({Object.entries(s.args).map(([k, v]) => `${k}: ${JSON.stringify(v)}`).join(", ")})</code>
              {refused ? <div>{refused}</div> : <details><summary>What came back</summary><pre>{JSON.stringify(s.result, null, 2)}</pre></details>}
            </li>
          );
        })}
        {finished && (run.error
          ? <li className="refused"><span className="who">The run stopped</span>{run.error}</li>
          : run.reply && <li className="reply"><span className="who">Agent&apos;s reply</span>{run.reply}</li>)}
      </ol>
      {finished && checks && (run.reply || run.error) && (
        <ul className="checks" aria-label="Checks">
          {grade(checks, run).map((g) => {
            const pass = g.pass && !run.error;
            return <li key={g.label} className={pass ? "pass" : "fail"}><b>{pass ? "✓ Passed" : "× Missed"}</b>{g.label}</li>;
          })}
        </ul>
      )}
    </>
  );
}
