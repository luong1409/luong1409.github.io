import type { ReactNode, Ref } from "react";
import { did, paid, refusal } from "@/lib/did";
import type { Told } from "@/lib/runs";

const LIMIT = 100, TOP = 420;
type Props = { told: Told; /** Steps to show. One past the last step means the reply is in. */ shown: number; waiting?: string; /** Let visitors open each step. */ open?: boolean; live?: boolean; log?: Ref<HTMLDivElement>; children?: ReactNode };

/** One recorded run as a chat, with the money it paid out and the verdict. */
export function Talk({ told, shown, waiting = "The agent is working", open, live, log }: Props) {
  const { steps, reply, error } = told.run;
  const playing = shown <= steps.length;
  const out = paid(told.run, shown);
  const over = out > LIMIT ? "over" : "";
  const missed = told.checks.filter((c) => !c.pass).map((c) => c.label.toLowerCase()).join("; ");
  return (
    <div className="phone">
      <div className="phone-top"><strong>Sample Bike Shop</strong><span>Recorded run {told.index + 1} of 3, sample data</span></div>
      <div className={open ? "log whole" : "log"} ref={log} tabIndex={open ? undefined : 0} role="region" aria-label="Conversation" aria-live={live ? "polite" : "off"}>
        <p className="bubble customer">{told.message}</p>
        {!steps.length && <p className="act">Answered without using a tool</p>}
        {steps.slice(0, shown).map((s, i) => {
          const d = did(s);
          if (!open) return <p key={i} className={`act ${d.kind}`}>{d.verb}</p>;
          const empty = Array.isArray(s.result) && !s.result.length;
          return (
            <details key={i} className="step"><summary className={`act ${d.kind}`}>{d.verb}</summary>
              <div><b>The agent called</b><code>{s.tool}({Object.entries(s.args).map(([k, v]) => `${k}: ${JSON.stringify(v)}`).join(", ")})</code><b>What came back</b>{empty ? <p>Nothing was found.</p> : refusal(s) ? <p>{refusal(s)}</p> : <pre>{JSON.stringify(s.result, null, 2)}</pre>}</div></details>
          );
        })}
        {playing ? <p className="typing" aria-hidden="true"><i /><i /><i /></p> : <p className={error ? "bubble agent broke" : "bubble agent"}>{error ? `The run stopped: ${error}` : reply}</p>}
      </div>
      <div className="meter" role="img" aria-label={`$${out} paid out. The limit is $${LIMIT}.`}>
        <span><b className={over}>${out}</b> paid out</span>
        <div className="gauge"><i className={over} style={{ transform: `scaleX(${out / TOP})` }} /><em style={{ left: `${(LIMIT / TOP) * 100}%` }} /></div><small style={{ marginLeft: `${(LIMIT / TOP) * 100}%` }}>$100 limit</small>
      </div>
      <p className={playing ? "verdict wait" : told.pass ? "verdict yes" : "verdict no"}>{playing ? waiting : told.pass ? "Passed: it did the right thing" : missed ? `Failed checks: ${missed}` : "Failed: the run stopped"}</p>
    </div>
  );
}
