import type { Metadata } from "next";
import { Hire } from "@/components/Hire";
import { projects } from "@/lib/content";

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
  return (
    <>
      <article>
        <header className="page-head">
          <h1>{p.title}</h1>
          <p className="lead">{p.summary}</p>
          <dl className="facts">
            <dt>Result</dt><dd className="result">{p.result}</dd>
            <dt>Built with</dt><dd>{p.stack}</dd>
          </dl>
        </header>
        <div className="prose" dangerouslySetInnerHTML={{ __html: p.html }} />
        {p.interactive && <p className="after"><a href={`/diagrams/${p.interactive}.html`}>Open the interactive architecture diagram</a> (best on a wide screen)</p>}
      </article>
      <Hire />
    </>
  );
}
