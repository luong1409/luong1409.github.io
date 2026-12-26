import { site } from "@/lib/site";

export function Hire() {
  return (
    <section className="hire">
      <h2>Have an agent to build, or one that fails?</h2>
      <p>Send me a short note on Upwork about what you want to build. I&apos;ll reply with how I&apos;d approach it and a rough estimate.</p>
      <a className="button" href={site.upwork}>Message me on Upwork</a>
    </section>
  );
}
