import Link from "next/link";
import type { Entry } from "@/lib/content";

export function EntryList({ items, base }: { items: Entry[]; base: string }) {
  return (
    <ul className="list">
      {items.map((e) => (
        <li key={e.slug}>
          <h3><Link href={`${base}/${e.slug}/`}>{e.title}</Link></h3>
          <div>{e.result && <p className="result">{e.result}</p>}<p>{e.summary}</p></div>
        </li>
      ))}
    </ul>
  );
}
