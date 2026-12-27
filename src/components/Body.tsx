import type { ComponentType } from "react";
import { places } from "@/lib/places";
import { Labels, WordList } from "./Tries";
import { Studio } from "./Studio";

/** What {{try:name}} on a line of its own puts on the page. */
const tries: Record<string, ComponentType> = { studio: () => <Studio places={places()} />, "word-list": WordList, labels: Labels };

/** The text of a page, with the parts a reader can try set between the paragraphs. */
export function Body({ html, className }: { html: string; className: string }) {
  return (
    <div className={className}>
      {html.split(/<p>\{\{try:([\w-]+)\}\}<\/p>/).map((part, i) => {
        if (i % 2 === 0) return <div key={i} dangerouslySetInnerHTML={{ __html: part }} />;
        const Try = tries[part];
        if (!Try) throw new Error(`No {{try:${part}}} in src/components/Body.tsx`);
        return <Try key={i} />;
      })}
    </div>
  );
}
