// Checks the exported folder: every local link, script, style, font and #anchor must exist,
// and nothing private may be in it.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { extname, join, relative } from "node:path";

const root = join(import.meta.dirname, "../out");
const files = readdirSync(root, { recursive: true }).map(String).filter((f) => statSync(join(root, f)).isFile());
const problems = [];
const resolve = (path) => [path, join(path, "index.html")].map((p) => join(root, p)).find((p) => existsSync(p) && statSync(p).isFile());
const caseIds = readFileSync(join(root, "../src/demo/cases.ts"), "utf8").matchAll(/\{ id: "([^"]+)"/g);
const demoIds = new Set([...caseIds].map((m) => m[1])); // the demo page reads these from the address
let links = 0;

for (const file of files) {
  const ext = extname(file);
  if (![".html", ".css", ".js", ".txt", ".xml", ".json", ".svg"].includes(ext)) continue;
  const text = readFileSync(join(root, file), "utf8");
  if (/\/Users\/|\/home\/\w+\/|BEGIN [A-Z ]*PRIVATE KEY|sk-ant-|\b(?:10|192\.168|100\.\d+)\.\d+\.\d+\b|@gmail\.com/.test(text)) problems.push(`${file}: looks like private data`);
  const interactive = file.startsWith("diagrams/"); // self-contained files with their own viewer code
  const refs = ext === ".html" && !interactive ? [...text.matchAll(/\s(?:href|src)="([^"]+)"/g)].map((m) => m[1])
    : ext === ".css" ? [...text.matchAll(/url\(["']?([^"')]+)/g)].map((m) => m[1]) : [];
  for (const ref of refs) {
    if (/^(https?:|data:|mailto:)/.test(ref)) { if (ref.startsWith("mailto:")) problems.push(`${file}: email link`); continue; }
    links++;
    const url = new URL(ref.replaceAll("&amp;", "&"), `http://x/${file}`);
    const target = resolve(decodeURIComponent(url.pathname));
    if (!target) { problems.push(`${file}: missing ${ref}`); continue; }
    const id = url.hash.slice(1);
    const known = relative(root, target) === "demo/index.html" && demoIds.has(id);
    if (id && !known && !readFileSync(target, "utf8").includes(`id="${id}"`)) problems.push(`${file}: missing anchor ${ref}`);
  }
}
if (!existsSync(join(root, "404.html"))) problems.push("404.html is missing");
if (problems.length) { console.error(problems.join("\n")); process.exit(1); }
console.log(`${files.length} files, ${links} local links and assets checked, no problems.`);
