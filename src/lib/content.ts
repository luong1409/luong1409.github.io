import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { marked } from "marked";

const root = path.join(process.cwd(), "content");

export type Entry = { slug: string; html: string; title: string; summary: string; [key: string]: string };

export function diagram(name: string) {
  return readFileSync(path.join(root, "diagrams", `${name}.svg`), "utf8");
}

/** A Markdown file starts with "key: value" lines between two --- lines. {{diagram:name}} places a diagram. */
function read(folder: string, file: string): Entry {
  const [, head, body] = readFileSync(path.join(root, folder, file), "utf8").match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/) ?? [];
  if (!head || body === undefined) throw new Error(`content/${folder}/${file} needs a header between --- lines`);
  const meta = Object.fromEntries(head.split(/\r?\n/).filter(Boolean).map((l) => [l.slice(0, l.indexOf(":")).trim(), l.slice(l.indexOf(":") + 1).trim()]));
  if (!meta.title || !meta.summary) throw new Error(`content/${folder}/${file} needs a title and a summary`);
  const html = (marked.parse(body, { async: false }) as string)
    .replace(/<p>\{\{diagram:([\w-]+)\}\}<\/p>/g, (_, name: string) => `<figure class="diagram">${diagram(name)}</figure>`);
  return { ...meta, slug: file.replace(/\.md$/, ""), html } as Entry;
}

const all = (folder: string) => readdirSync(path.join(root, folder)).filter((f) => f.endsWith(".md")).map((f) => read(folder, f));

export const posts = () => all("posts").sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));
export const projects = () => all("projects").sort((a, b) => Number(a.order) - Number(b.order));
export const longDate = (iso: string) => new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" }).format(new Date(iso));
