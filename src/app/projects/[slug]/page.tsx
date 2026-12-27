import type { Metadata } from "next";
import Link from "next/link";
import { Arrow } from "@/components/Bento";
import { Body } from "@/components/Body";
import { Scene } from "@/components/Scenes";
import { diagram, projects } from "@/lib/content";
import { map } from "@/lib/runs";
import { tone } from "@/lib/site";

export const dynamicParams = false;
export const generateStaticParams = () => projects().map(({ slug }) => ({ slug }));

type Props = { params: Promise<{ slug: string }> };
const find = async ({ params }: Props) => { const { slug } = await params; return projects().find((p) => p.slug === slug)!; };

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { title, summary } = await find(props);
  return { title, description: summary };
}

export default async function Project(props: Props) {
  const p = await find(props);
  const all = projects();
  const next = all[(all.findIndex((x) => x.slug === p.slug) + 1) % all.length]!;
  return (
    <article className="case">
      <header className={`top ${tone[p.slug]}`}><div className="txt"><h1>{p.title}</h1><p>{p.summary}</p><p className="res">{p.result}</p></div><Scene slug={p.slug} map={p.kind === "showcase" ? map : []} /></header>
      <div className={p.diagram ? "read" : p.html.includes("{{try:studio}}") ? "read deep split" : "read deep"}>
        <Body className="prose" html={p.html} />
        <aside>
          {p.diagram && <div className="plan"><h2>How it fits together</h2><div dangerouslySetInnerHTML={{ __html: diagram(p.diagram) }} />{p.interactive && <p><a href={`/diagrams/${p.interactive}.html`}>Open the interactive diagram</a> (best on a wide screen)</p>}</div>}
          <div className="kit"><h2>Built with</h2><ul>{p.stack!.split(", ").map((s) => <li key={s}>{s}</li>)}</ul></div>
        </aside>
      </div>
      {p.tools && <section className="tools"><h2>What it is built with</h2><p dangerouslySetInnerHTML={{ __html: p.toolsHtml! }} /><figure className="diagram" dangerouslySetInnerHTML={{ __html: diagram(p.tools) }} /></section>}
      <Link className={`next ${tone[next.slug]}`} href={`/projects/${next.slug}/`}><span>Next project</span><strong>{next.title}<Arrow /></strong></Link>
    </article>
  );
}
