import type { Metadata } from "next";
import { Hire } from "@/components/Hire";
import { longDate, posts } from "@/lib/content";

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
    <>
      <article>
        <header className="page-head"><h1>{p.title}</h1><p className="lead">{p.summary}</p>{p.date && <time dateTime={p.date}>{longDate(p.date)}</time>}</header>
        <div className="prose" dangerouslySetInnerHTML={{ __html: p.html }} />
      </article>
      <Hire />
    </>
  );
}
