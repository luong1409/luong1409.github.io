import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import localFont from "next/font/local";
import "./site.css";
import { Nav } from "@/components/Nav";
import { site } from "@/lib/site";

// Preloaded, with a fallback of the same width, so text doesn't jump when the fonts arrive.
const head = localFont({ src: "../../node_modules/@fontsource-variable/funnel-display/files/funnel-display-latin-wght-normal.woff2", weight: "300 800", variable: "--display" });
const text = localFont({ src: "../../node_modules/@fontsource-variable/funnel-sans/files/funnel-sans-latin-wght-normal.woff2", weight: "300 800", variable: "--sans" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name}, AI agent and full-stack developer`, template: `%s | ${site.name}` },
  description: site.description,
  openGraph: { type: "website", siteName: site.name },
  twitter: { card: "summary_large_image" },
};
export const viewport = { themeColor: "#eef1f6" };

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${head.variable} ${text.variable}`}>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <header className="nav"><Link className="me" href="/">{site.name}</Link><Nav /><a className="pill" href={site.upwork}>Message me</a></header>
        <main id="main" tabIndex={-1}>{children}</main>
        <footer className="foot">
          <div className="ask"><h2>Have an agent to build, or one that fails?</h2><p>Send me a short note on Upwork. I&apos;ll reply with how I&apos;d approach it and a rough estimate.</p><a className="btn" href={site.upwork}>Message me on Upwork</a></div>
          <p className="small">{site.name}, AI agent and full-stack developer in Ho Chi Minh City (UTC+7). English and Vietnamese.</p>
        </footer>
      </body>
    </html>
  );
}
