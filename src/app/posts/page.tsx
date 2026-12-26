import type { Metadata } from "next";
import Link from "next/link";
import { Pegs } from "@/components/Peg";
import { longDate, minutes, posts } from "@/lib/content";

export const metadata: Metadata = { title: "Posts", description: "Notes on building and testing AI agents." };

export default function Posts() {
  const all = posts();
  return (
    <>
      <header className="head"><h1>Posts</h1><p>Notes on building AI agents and finding out why they fail.</p></header>
      {all.length ? <ul className="shelf">{all.map((p) => (
        <li key={p.slug} className={p.color ?? "coral"}><div><h2 className="name"><Link href={`/posts/${p.slug}/`}>{p.title}</Link></h2><p>{p.summary}</p><p className="when"><time dateTime={p.date}>{longDate(p.date!)}</time>, {minutes(p.html)} min read</p></div>
          {p.pass && <Pegs pass={Number(p.pass)} fail={Number(p.fail)} label={p.picture!} />}</li>
      ))}</ul> : <p className="none">No posts yet. <Link href="/projects/">See my projects</Link> instead.</p>}
    </>
  );
}
