import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/jetbrains-mono";
import "@fontsource-variable/schibsted-grotesk";
import "@/demo/theme.css";
import "./site.css";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name}, AI agent developer`, template: `%s | ${site.name}` },
  description: site.description,
  openGraph: { type: "website", siteName: site.name, description: site.description },
};

const nav = [["/projects/", "Projects"], ["/demo/", "Demo"], ["/posts/", "Posts"], ["/about/", "About"], ["/contact/", "Contact"]] as const;

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <header className="top">
          <Link className="name" href="/">{site.name}</Link>
          <nav aria-label="Main">{nav.map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}</nav>
        </header>
        <main id="main">{children}</main>
        <footer className="bottom">
          <p>AI agent developer in Ho Chi Minh City (UTC+7). English and Vietnamese.</p>
          <a href={site.upwork}>My Upwork profile</a>
        </footer>
      </body>
    </html>
  );
}
