"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [["/projects/", "Projects"], ["/demo/", "Demo"], ["/posts/", "Posts"], ["/about/", "About"], ["/contact/", "Contact"]] as const;

export function Nav() {
  const here = usePathname();
  return <nav aria-label="Main">{links.map(([href, label]) => <Link key={href} href={href} aria-current={here === href ? "page" : here.startsWith(href) ? "true" : undefined}>{label}</Link>)}</nav>;
}
