import Link from "next/link";

export default function NotFound() {
  return <div className="page-head"><h1>This page doesn&apos;t exist</h1><p className="lead">The address may be mistyped, or the page may have moved.</p><p><Link href="/">Go to the home page</Link> or <Link href="/projects/">see my projects</Link>.</p></div>;
}
