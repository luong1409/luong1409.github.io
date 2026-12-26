import type { Metadata } from "next";
import { EntryList } from "@/components/EntryList";
import { Hire } from "@/components/Hire";
import { projects } from "@/lib/content";
import { moreWork } from "@/lib/site";

export const metadata: Metadata = { title: "Projects", description: "Case studies on AI agents, evaluation and LLM pipelines, and a demo you can step through." };

export default function Projects() {
  const all = projects();
  return (
    <>
      <div className="page-head"><h1>Projects</h1><p className="lead">Three case studies, then two things you can look inside. The companies stay unnamed.</p></div>
      <section className="section"><h2>Case studies</h2><EntryList base="/projects" items={all.filter((p) => p.kind === "case")} /></section>
      <section className="section"><h2>Look inside</h2><EntryList base="/projects" items={all.filter((p) => p.kind !== "case")} /></section>
      <section className="section">
        <h2>More work</h2>
        <ul className="list">{moreWork.map((w) => <li key={w.title}><h3>{w.title}</h3><p>{w.text}</p></li>)}</ul>
      </section>
      <Hire />
    </>
  );
}
