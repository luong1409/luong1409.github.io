import type { Metadata } from "next";
import { Arrow } from "@/components/Bento";
import { services, site } from "@/lib/site";

export const metadata: Metadata = { title: "Contact", description: "Contact me through Upwork." };

const colors = ["sky", "mint", "coral", "white"];

export default function Contact() {
  return (
    <div className="contact">
      <header className="top sun"><div className="txt"><h1>Contact me on Upwork</h1><p>Send a short note about what you want to build. I&apos;ll reply with how I&apos;d approach it and a rough estimate.</p><a className="btn" href={site.upwork}>Open my Upwork profile</a></div>
        <div className="note"><h2>What helps me answer well</h2><ul>
          <li>What the agent or automation should do, and who will use it.</li><li>The systems and documents it needs to reach.</li><li>If you already have one: two or three examples where it went wrong.</li></ul></div></header>
      <section className="offer"><h2>Fixed-price projects</h2><p className="lead">These are ready to order on Upwork, with prices listed there.</p>
        <ul className="order">{services.map((s, i) => <li key={s.url}><a className={colors[i]} href={s.url}>{s.name}<Arrow /></a></li>)}</ul></section>
    </div>
  );
}
