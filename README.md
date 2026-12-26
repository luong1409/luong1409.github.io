# luong1409.github.io

My blog and project pages: AI agents, LLM automation and RAG. It is a static site, built with Next.js and TypeScript, for GitHub Pages.

## Run it

Needs Node 20.9 or newer.

```sh
npm install
npm start          # builds, then serves the exported files at http://localhost:4000
```

- `npm run dev` reloads as you edit.
- `npm run check` checks every local link, image, font and anchor in `out/`.

Any static file server works too: `python3 -m http.server 4000 --directory out`.

## Add a post

Add one Markdown file to `content/posts/`. The file name becomes the address.

```md
---
title: The title
summary: One or two sentences for the list.
date: 2026-12-26
---

The text. {{diagram:four-failures}} places a drawing from content/diagrams.
```

A drawing can have a second version for narrow screens: `four-failures-phone.svg` is shown on phones in place of `four-failures.svg`. The optional `pass`, `fail` and `picture` lines, as in the first post, draw the squares in the post's header. `color` sets the header color, and `next`, `nextLabel` and `nextTitle` set the link at the end.

Projects work the same way in `content/projects/`. Their `diagram` line names the drawing beside the text.

Three more things work in both:

- `<div class="short">` around the summary at the top puts it in a box.
- `<details class="tech"><summary><b>Technical detail</b> Title</summary><div class="inside">` … `</div></details>` folds away a part for technical readers. Leave an empty line before and after the Markdown inside.
- `{{try:labels}}` on a line of its own places an interactive part. It is in `src/components/Tries.tsx`, and its example is made up.

## The demo

The demo page replays recorded runs of a support agent on made-up shop data. It needs no server and no API key. The runs are in `src/demo/runs/`. Each case has its own address, such as `/demo/#split-refund`.

## Look

All styles are in `src/app/site.css`. The page icon is `src/app/icon.svg`, and the link preview is `src/app/opengraph-image.png`, a picture of the home page. Replace it if the first screen changes.

## Stack

- **TypeScript, Next.js and React** with `output: "export"`, so every page is a plain file.
- **Markdown** for posts and projects, so a new post needs no code.
- **Self-hosted fonts**, so the site loads nothing from other domains.

## Deploy

`.github/workflows/pages.yml` builds, checks and deploys on a push to `main`. In the repository settings, Pages must use "GitHub Actions" as its source.
