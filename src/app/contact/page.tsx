import type { Metadata } from "next";
import { services, site } from "@/lib/site";

export const metadata: Metadata = { title: "Contact", description: "Contact me through Upwork." };

export default function Contact() {
  return (
    <>
      <div className="page-head">
        <h1>Contact me on Upwork</h1>
        <p className="lead">Send a short note about what you want to build. I&apos;ll reply with how I&apos;d approach it and a rough estimate.</p>
        <a className="button" href={site.upwork}>Open my Upwork profile</a>
      </div>
      <div className="prose">
        <h2>What helps me answer well</h2>
        <ul>
          <li>What the agent or automation should do, and who will use it.</li>
          <li>The systems and documents it needs to reach.</li>
          <li>If you already have one: two or three examples where it went wrong.</li>
        </ul>
        <h2>Fixed-price projects</h2>
        <p>These are ready to order on Upwork, with prices listed there.</p>
        <ul>{services.map((s) => <li key={s.url}><a href={s.url}>{s.name}</a></li>)}</ul>
      </div>
    </>
  );
}
