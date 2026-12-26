import type { Metadata } from "next";
import Link from "next/link";
import { Explorer } from "@/components/Explorer";
import { map } from "@/lib/runs";
import { tell } from "@/lib/told";

export const metadata: Metadata = { title: "Demo", description: "Step through recorded runs of an AI support agent, before and after a fix. Sample data." };

export default function Demo() {
  const [before, after] = (["v1", "v2"] as const).map((v) => map.filter((c) => c.runs[v].every((r) => r.pass)).length);
  return (
    <>
      <Explorer map={map} first={tell("split-refund", "v1")}>
        <h1>Watch an agent pass and fail</h1>
        <p>A support agent for a made-up bike shop took 31 test cases, three times each. The first version passed {before}. After the fix, it passed {after}.</p>
        <p className="try"><b>Pick a square</b> to open that case. These are recordings of real runs, so nothing here calls a model. The customers, orders and policies are sample data.</p>
      </Explorer>
      <div className="pair">
        <Link className="night" href="/posts/why-ai-agents-fail/"><span>Read the post</span><strong>How I found the causes</strong></Link>
        <Link className="white" href="/projects/agent-evaluation-demo/"><span>See the project</span><strong>How the demo is built</strong></Link>
      </div>
    </>
  );
}
