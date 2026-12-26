import type { Metadata } from "next";
import Link from "next/link";
import { solid, tiles } from "@/demo/data";
import { EvalExplorer } from "@/demo/EvalExplorer";

export const metadata: Metadata = { title: "Demo", description: "Step through recorded runs of an AI support agent, before and after a fix. Sample data." };

export default function Demo() {
  const [before, after] = [solid(tiles("v1")), solid(tiles("v2"))];
  return (
    <>
      <div className="page-head">
        <h1>Watch an agent pass and fail</h1>
        <p className="lead">A support agent for a made-up bike shop took 31 test cases, three times each. The first version passed {before}. After the fix, it passed {after}.</p>
        <p className="lead">These are recordings of real runs, so nothing here calls a model. The customers, orders and policies are sample data.</p>
      </div>
      <EvalExplorer />
      <p className="after">Read <Link href="/posts/why-ai-agents-fail/">how I found the causes</Link>, or see <Link href="/projects/agent-evaluation-demo/">how the demo is built</Link>.</p>
    </>
  );
}
