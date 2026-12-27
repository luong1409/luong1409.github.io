import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { marked } from "marked";

const root = path.join(process.cwd(), "content");

export type Entry = { slug: string; html: string; title: string; summary: string; [key: string]: string };

/** A drawing. If there is a second one named "-phone", narrow screens get that one. */
export function diagram(name: string) {
  const file = (n: string) => path.join(root, "diagrams", `${n}.svg`);
  const svg = readFileSync(file(name), "utf8");
  return existsSync(file(`${name}-phone`)) ? `<div class="wide">${svg}</div><div class="narrow">${readFileSync(file(`${name}-phone`), "utf8")}</div>` : svg;
}

const anchor = (text: string) => text.toLowerCase().replace(/<[^>]+>|&[^;]+;/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const plain = (html: string) => html.replace(/<[^>]+>/g, "").replaceAll("&quot;", '"').replaceAll("&#39;", "'").replaceAll("&amp;", "&");
/** The h2 headings of a page, for its list of contents. */
export const headings = (html: string) => [...html.matchAll(/<h2 id="([^"]+)">(.*?)<\/h2>/g)].map((m) => ({ id: m[1]!, text: plain(m[2]!) }));
export const minutes = (html: string) => Math.max(1, Math.round(plain(html).split(/\s+/).length / 220));

/** A Markdown file starts with "key: value" lines between two --- lines. {{diagram:name}} places a diagram. */
function read(folder: string, file: string): Entry {
  const [, head, body] = readFileSync(path.join(root, folder, file), "utf8").match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/) ?? [];
  if (!head || body === undefined) throw new Error(`content/${folder}/${file} needs a header between --- lines`);
  const meta = Object.fromEntries(head.split(/\r?\n/).filter(Boolean).map((l) => [l.slice(0, l.indexOf(":")).trim(), l.slice(l.indexOf(":") + 1).trim()]));
  if (!meta.title || !meta.summary) throw new Error(`content/${folder}/${file} needs a title and a summary`);
  const html = (marked.parse(body, { async: false }) as string)
    .replace(/<h2>(.*?)<\/h2>/g, (_, t: string) => `<h2 id="${anchor(t)}">${t}</h2>`)
    .replace(/<p>\{\{diagram:([\w-]+)\}\}<\/p>/g, (_, name: string) => `<figure class="diagram">${diagram(name)}</figure>`);
  if (meta.tools) meta.toolsHtml = marked.parseInline(meta.toolsText ?? "", { async: false }) as string;
  return { ...meta, slug: file.replace(/\.md$/, ""), html } as Entry;
}

const all = (folder: string) => readdirSync(path.join(root, folder)).filter((f) => f.endsWith(".md")).map((f) => read(folder, f));

export const posts = () => all("posts").sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));
export const projects = () => all("projects").sort((a, b) => Number(a.order) - Number(b.order));
/** The five on the home page. The others, marked "kind: more", are linked from "More work". */
export const mainProjects = () => projects().filter((p) => p.kind !== "more");
export const longDate = (iso: string) => new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" }).format(new Date(iso));
