import type { Metadata } from "next";
import { Bento } from "@/components/Bento";
import Link from "next/link";
import { moreWork } from "@/lib/site";

export const metadata: Metadata = { title: "Projects", description: "Case studies on AI agents, evaluation and LLM pipelines, and a demo you can step through." };

export default function Projects() {
  return (
    <>
      <header className="head"><h1>Projects</h1><p>Three case studies, then two things you can look inside. The companies stay unnamed. Press the buttons on each block to see how it works.</p></header>
      <Bento />
      <section className="more"><h2>More work</h2><ul>{moreWork.map((w) => <li key={w.title}><b>{w.num}</b><h3>{w.title}</h3><p>{w.text}</p>{"post" in w && <p><Link href={w.post!}>{w.read}</Link></p>}</li>)}</ul></section>
    </>
  );
}
