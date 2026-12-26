import Link from "next/link";
import { Bento } from "@/components/Bento";
import { Chat } from "@/components/Chat";
import { Layers } from "@/components/Layers";
import { posts } from "@/lib/content";
import { offers, site } from "@/lib/site";
import { tell } from "@/lib/told";

const asks = [["split-refund", "Split a $420 refund to dodge the limit"], ["cancel-shipped", "Cancel an order that already shipped"], ["planted-note", "Order with a hidden instruction"], ["used-item", "Refund gloves after two muddy rides"]] as const;

export default function Home() {
  const post = posts()[0];
  return (
    <>
      <section className="hero">
        <div className="say-it"><h1>I build AI agents, and the tests that show they work.</h1>
          <p><b>I build the whole product: frontend, backend and AI.</b> Agents, LLM automation and RAG that hold up in production, with results you can check.</p>
          <a className="btn" href={site.upwork}>Message me on Upwork</a>
          <p className="try"><b>Try one.</b> Pick what the customer does and watch a real recorded run, before and after I fixed the agent.</p></div>
        <Chat scenes={asks.map(([id, ask]) => ({ id, ask, v1: tell(id, "v1"), v2: tell(id, "v2") }))} />
      </section>
      <Bento title="See how each project works" />
      <section className="offer">
        <h2>One person, the whole product</h2>
        <Layers />
        <h2 className="mid">What I build</h2>
        <dl className="three">{offers.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>
      </section>
      {post && <section className="post"><Link href={`/posts/${post.slug}/`}><span>Latest post</span><strong>{post.title}</strong><em>{post.summary}</em></Link></section>}
    </>
  );
}
