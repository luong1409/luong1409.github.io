import Link from "next/link";
import { mainProjects } from "@/lib/content";
import { map } from "@/lib/runs";
import { tone } from "@/lib/site";
import { Scene } from "./Scenes";

export const Arrow = () => <svg className="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>;

/** The main projects, each as a colored block with its own small working scene. */
export function Bento({ title }: { title?: string }) {
  const Name = title ? "h3" : "h2";
  return (
    <section className={title ? "bento" : "bento bare"} aria-label={title ? undefined : "All projects"}>
      {title && <h2>{title}</h2>}
      {mainProjects().map((p) => (
        <article key={p.slug} className={`card ${tone[p.slug]}`}><div className="txt"><Name className="name"><Link href={`/projects/${p.slug}/`}>{p.title}<Arrow /></Link></Name><p className="res">{p.result}</p><p>{p.summary}</p></div><Scene slug={p.slug} map={p.kind === "showcase" ? map : []} /></article>
      ))}
    </section>
  );
}
