import type { Metadata } from "next";
import Link from "next/link";
import { Body } from "@/components/Body";
import { Pegs } from "@/components/Peg";
import { headings, longDate, minutes, posts } from "@/lib/content";

export const dynamicParams = false;
export const generateStaticParams = () => posts().map(({ slug }) => ({ slug }));

type Props = { params: Promise<{ slug: string }> };
const find = async ({ params }: Props) => { const { slug } = await params; return posts().find((p) => p.slug === slug)!; };

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { title, summary } = await find(props);
  return { title, description: summary };
}

export default async function Post(props: Props) {
  const p = await find(props);
  return (
    <article className="case">
      <header className={`top ${p.color ?? "coral"}`}><div className="txt"><h1>{p.title}</h1><p>{p.summary}</p><p className="when"><time dateTime={p.date}>{longDate(p.date!)}</time>, {minutes(p.html)} min read</p></div>
        {p.pass && <div><Pegs pass={Number(p.pass)} fail={Number(p.fail)} label={p.picture!} /><p className="when">{p.picture}</p></div>}</header>
      <div className="sheet">
        <nav className="toc" aria-labelledby="toc"><h2 id="toc">On this page</h2><ol>{headings(p.html).map((h) => <li key={h.id}><a href={`#${h.id}`}>{h.text}</a></li>)}</ol></nav>
        <Body className="prose long" html={p.html} />
      </div>
      {p.next && <Link className={`next${p.color === "sun" ? " white" : ""}`} href={p.next}><span>{p.nextLabel ?? "Read next"}</span><strong>{p.nextTitle}</strong></Link>}
    </article>
  );
}
