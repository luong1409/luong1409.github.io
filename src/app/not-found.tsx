import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <section className="hero lost">
      <div className="say-it"><h1>This page doesn&apos;t exist</h1><p>The address may be mistyped, or the page may have moved.</p><p className="ways"><Link className="btn" href="/">Go to the home page</Link><Link className="btn light" href="/projects/">See my projects</Link><Link className="btn light" href="/demo/">Try the demo</Link></p></div>
      <div className="phone" aria-hidden="true"><div className="log whole"><p className="bubble customer">I&apos;d like to see this page, please.</p><p className="act g">Looked for a page, found none</p><p className="bubble agent">I couldn&apos;t find it, so I won&apos;t make one up.</p></div><p className="verdict no">404: page not found</p></div>
    </section>
  );
}
