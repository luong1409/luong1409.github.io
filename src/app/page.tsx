import Link from "next/link";
import { EntryList } from "@/components/EntryList";
import { HeroScores } from "@/components/HeroScores";
import { Hire } from "@/components/Hire";
import { tiles } from "@/demo/data";
import { posts, projects } from "@/lib/content";
import { site } from "@/lib/site";

export default function Home() {
  return (
    <>
      <section className="hero">
        <div>
          <h1>I build AI agents, and the tests that show they work.</h1>
          <p className="lead">AI agents, LLM automation and RAG that hold up in production, with results you can check.</p>
          <div className="actions">
            <a className="button" href={site.upwork}>Message me on Upwork</a>
            <Link className="button quiet" href="/projects/">See my projects</Link>
          </div>
        </div>
        <div className="sheet">
          <p className="recorded">Recorded runs, sample data</p>
          <h2>A support agent, tested on 31 cases</h2>
          <p>Each square is one case. Pick one to read what the agent did.</p>
          <HeroScores scores={{ v1: tiles("v1"), v2: tiles("v2") }} />
        </div>
      </section>
      <section className="section">
        <h2>Problems I&apos;ve worked on</h2>
        <EntryList base="/projects" items={projects().filter((p) => p.kind === "case")} />
      </section>
      <section className="section">
        <h2>What I build</h2>
        <dl className="offer">
          <div><dt>AI agents</dt><dd>Assistants that answer questions, call your APIs and take real actions, with a person in the loop where it matters.</dd></div>
          <div><dt>LLM automation</dt><dd>Pipelines in Python and n8n for research, content and newsletters. One cut a team&apos;s newsletter effort by about 70%.</dd></div>
          <div><dt>RAG and search</dt><dd>Answers grounded in your documents, using semantic and full-text search together on PostgreSQL.</dd></div>
        </dl>
      </section>
      <section className="section">
        <h2>Latest post</h2>
        <EntryList base="/posts" items={posts().slice(0, 1)} />
      </section>
      <Hire />
    </>
  );
}
