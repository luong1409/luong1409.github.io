"use client";
import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { byId, groups, kinds, links, things, type Kind, type Thing } from "@/lib/memory";
import { radius, type Places } from "@/lib/places";

type View = { x: number; y: number; k: number };
type Box = [left: number, top: number, right: number, bottom: number];
type Props = {
  places: Places;
  together: boolean;
  off: Set<string>;
  picked: string | null;
  /** The things to keep bright while the rest fades. Null shows everything. */
  bright: Set<string> | null;
  /** The things a replay step has looked at, with the number of the step. */
  seen: Map<string, number>;
  /** The things the current step looks at. */
  look: string[];
  caption: string | null;
  onPick: (id: string | null) => void;
};

const index = new Map(things.map((t, i) => [t.id, i]));
const near = new Map(things.map((t) => [t.id, new Set<string>()]));
links.forEach((l) => { near.get(l.from)!.add(l.to); near.get(l.to)!.add(l.from); });
const rank: Record<Kind, number> = { table: 0, word: 1, howto: 2, lesson: 3, fact: 4, column: 5, database: 6, list: 7 };
const inOrder = [...things].sort((a, b) => rank[a.kind] - rank[b.kind] || b.size - a.size);
const line = 17; // the height of a label, in pixels
/** About how wide a text is, in pixels. M and W need more room than the other letters. */
const wideness = (text: string, letter = 7.1) => (text.length + (text.match(/[mw]/gi)?.length ?? 0) * 0.5) * letter;
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
/** Where the number of a replay step sits, at the top right of its dot. */
const badge = (d: { x: number; y: number; r: number }): [number, number] => [d.x + d.r * 0.7 + 4, d.y - d.r * 0.7 - 4];
const meets = (a: Box, b: Box) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];

/** Runs `draw` with a value going from 0 to 1. Without motion it jumps to 1. */
function useGlide() {
  const frame = useRef(0);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  return useCallback((draw: (t: number) => void, ms = 450) => {
    cancelAnimationFrame(frame.current);
    if (calm()) return draw(1);
    const from = performance.now();
    const tick = (now: number) => { const t = Math.min(1, Math.max(0, (now - from) / ms)); draw(1 - (1 - t) ** 3); if (t < 1) frame.current = requestAnimationFrame(tick); };
    frame.current = requestAnimationFrame(tick);
  }, []);
}

/** The memory as dots and lines. Zoom, drag, press a dot, or walk through it with the arrow keys. */
export function Graph({ places, together, off, picked, bright, seen, look, caption, onPick }: Props) {
  const svg = useRef<SVGSVGElement>(null);
  const [[w, h], setSize] = useState<[number, number]>([1300, 640]);
  const [moved, setMoved] = useState<View | null>(null); // null shows everything
  const [mix, setMix] = useState(together ? 0 : 1);
  const [pull, setPull] = useState<{ id: string; dx: number; dy: number } | null>(null);
  const [over, setOver] = useState<string | null>(null);
  const [here, setHere] = useState("rentals"); // the one dot the Tab key reaches
  const [zoomed, moveView] = [moved !== null, useGlide()];
  const [mixTo, letGo] = [useGlide(), useGlide()];

  const small = w < 600;
  const { grouped, mixed } = places[small ? "tall" : "wide"];
  const shown = useMemo(() => things.filter((t) => !off.has(t.group)), [off]);
  const tab = off.has(byId.get(here)!.group) ? shown[0]?.id : here;

  const spot = useCallback((id: string): [number, number] => {
    const i = index.get(id)!, [ax, ay] = grouped.at[i]!, [bx, by] = mixed.at[i]!;
    const drag = !pull ? 0 : pull.id === id ? 1 : near.get(pull.id)!.has(id) ? 0.35 : 0;
    return [ax + (bx - ax) * mix + drag * (pull?.dx ?? 0), ay + (by - ay) * mix + drag * (pull?.dy ?? 0)];
  }, [grouped, mixed, mix, pull]);

  /** The view that shows a set of places, with room left at the edges for labels. */
  const frame = (boxes: Box[], [left, top, right, bottom]: Box, most: number): View => {
    if (!boxes.length) return { x: 0, y: 0, k: 1 };
    const x1 = Math.min(...boxes.map((b) => b[0])), y1 = Math.min(...boxes.map((b) => b[1])), x2 = Math.max(...boxes.map((b) => b[2])), y2 = Math.max(...boxes.map((b) => b[3]));
    const k = Math.min(most, (w - left - right) / Math.max(1, x2 - x1), (h - top - bottom) / Math.max(1, y2 - y1));
    return { k, x: left + (w - left - right - k * (x2 - x1)) / 2 - k * x1, y: top + (h - top - bottom - k * (y2 - y1)) / 2 - k * y1 };
  };
  const all = useMemo(() => {
    const at = mix < 0.5 ? grouped : mixed;
    const boxes = mix < 0.5
      ? groups.flatMap((g, i): Box[] => { const c = at.rings[i]!; return off.has(g.id) ? [] : [[c.x - c.r, c.y - c.r, c.x + c.r, c.y + c.r]]; })
      : shown.map((t): Box => { const [x, y] = at.at[index.get(t.id)!]!; return [x - 14, y - 14, x + 14, y + 14]; });
    return frame(boxes, small ? [6, 30, 6, 8] : [16, 36, 16, 14], small ? 1.2 : 1.7);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [grouped, mixed, mix < 0.5, off, w, h]);
  const view = moved ?? all;
  const now = useRef({ view, all, w, h });
  now.current = { view, all, w, h };

  const glide = (to: View | null) => {
    const a = now.current.view;
    moveView((t) => {
      if (t === 1) return setMoved(to);
      const b = to ?? now.current.all;
      setMoved({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, k: a.k + (b.k - a.k) * t });
    });
  };
  const zoom = useCallback((by: number, x: number, y: number) => {
    const { view: v, all: a } = now.current, k = Math.min(a.k * 9, Math.max(a.k, v.k * by));
    setMoved(k <= a.k * 1.01 ? null : { k, x: x - ((x - v.x) / v.k) * k, y: y - ((y - v.y) / v.k) * k });
  }, []);
  const zoomStep = (by: number) => {
    const v = now.current.view, a = now.current.all, k = Math.min(a.k * 9, v.k * by);
    // Zoom around the picked dot, or the one nearest to the middle, so the view never ends up empty.
    const inView = (d?: { x: number; y: number }) => d && d.x > 0 && d.x < w && d.y > 0 && d.y < h;
    const mid = picked && inView(dotOf.get(picked)) ? dotOf.get(picked)! : dots.filter(inView).sort((p, q) => Math.hypot(p.x - w / 2, p.y - h / 2) - Math.hypot(q.x - w / 2, q.y - h / 2))[0] ?? { x: w / 2, y: h / 2 };
    glide(k <= a.k * 1.01 ? null : { k, x: mid.x - ((mid.x - v.x) / v.k) * k, y: mid.y - ((mid.y - v.y) / v.k) * k });
  };

  useEffect(() => {
    const el = svg.current!;
    const watch = new ResizeObserver(() => { setSize([el.clientWidth, el.clientHeight]); setMoved(null); });
    // The wheel zooms only with Ctrl or Command, or a pinch on a trackpad, so the page still scrolls over the graph.
    const wheel = (e: WheelEvent) => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); const r = el.getBoundingClientRect(); zoom(Math.exp(-e.deltaY * (e.ctrlKey && Math.abs(e.deltaY) < 50 ? 0.012 : 0.0025)), e.clientX - r.left, e.clientY - r.top); };
    watch.observe(el);
    el.addEventListener("wheel", wheel, { passive: false });
    return () => { watch.disconnect(); el.removeEventListener("wheel", wheel); };
  }, [zoom]);

  // Groups on or off, or mixed together: show everything again.
  const first = useRef(true);
  useEffect(() => { if (first.current) return; setMoved(null); const a = mix, b = together ? 0 : 1; mixTo((t) => setMix(a + (b - a) * t), 700); }, [together]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!first.current) setMoved(null); }, [off]);
  // A replay step moves the view to the things it has looked at.
  const trail = `${seen.size} ${look.join()}`;
  useEffect(() => {
    if (first.current) return;
    if (!seen.size) { if (now.current.view !== now.current.all) glide(null); return; }
    // A phone has room for the current step only.
    const boxes = (small && look.length ? look : [...seen.keys()]).map((id): Box => { const [x, y] = spot(id); return [x, y, x, y]; });
    glide(frame(boxes, small ? [100, 90, 100, 60] : [190, 100, 190, 60], all.k * (small ? 2.8 : 1.7)));
  }, [trail]); // eslint-disable-line react-hooks/exhaustive-deps
  // A picked dot must not sit under the details.
  useEffect(() => {
    if (first.current || !picked) return;
    setHere(picked);
    const v = now.current.view, [px, py] = spot(picked), x = px * v.k + v.x, y = py * v.k + v.y;
    const right = small ? w - 24 : w - 400, bottom = small ? h * 0.42 : h - 24;
    if (x > 24 && x < right && y > 40 && y < bottom) return;
    glide({ k: v.k, x: v.x + Math.min(right, Math.max(small ? 60 : 120, x)) - x - (x > right ? (small ? 60 : 90) : 0), y: v.y + (small ? h * 0.24 : Math.min(bottom - 40, Math.max(80, y))) - y });
  }, [picked]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { first.current = false; }, []);

  const grow = Math.sqrt(view.k);
  const dots = shown.map((t) => { const [x, y] = spot(t.id); return { t, x: x * view.k + view.x, y: y * view.k + view.y, r: radius(t.size) * grow }; });
  const dotOf = new Map(dots.map((d) => [d.t.id, d]));

  // Names of groups first, then as many labels as fit without touching each other.
  const taken: Box[] = [];
  const titles = mix > 0.5 ? [] : groups.flatMap((g, i) => {
    if (off.has(g.id)) return [];
    const c = grouped.rings[i]!, text = w < 900 ? g.name : `${g.name} · ${g.count}`, mid = c.x * view.k + view.x, half = wideness(text, small ? 6.8 : 7.8) / 2, x = mid > 0 && mid < w ? Math.min(w - half - 8, Math.max(half + 8, mid)) : mid;
    // The name goes above the circle, or under it if another name is in the way.
    const cy = c.y * view.k + view.y, r = c.r * view.k, y = [cy - r - 8, cy + r + 17].find((y) => !taken.some((b) => meets([x - half, y - 14, x + half, y + 5], b)));
    if (y !== undefined) taken.push([x - half, y - 14, x + half, y + 5]);
    return [{ id: g.id, text: y === undefined ? "" : text, x, mid, y: y ?? 0, r, cy }];
  });
  if (caption) taken.push([0, 0, 40 + caption.length * 9, 50]);
    for (const id of seen.keys()) { const d = dotOf.get(id); if (d) { const [x, y] = badge(d); taken.push([x - 10, y - 10, x + 10, y + 10]); }; }
  const labels: { t: Thing; x: number; y: number }[] = [];
  const must = [over, picked, ...(bright && (seen.size || bright.size < 15) ? bright : [])].filter((id): id is string => !!id && dotOf.has(id));
  const room = Math.round(Math.max(10, (w * h) / 21000) * Math.max(1, view.k / all.k) ** 1.3);
  const done = new Set<string>();
  const label = (id: string, forced: boolean) => {
    const isTable = byId.get(id)!.kind === "table";
    const d = dotOf.get(id);
    if (!d || done.has(id) || d.x < -20 || d.x > w + 20 || d.y < -20 || d.y > h + 20) return;
    done.add(id);
    const wide = wideness(d.t.name, id === picked || id === over ? 7.5 : undefined) + 6, out = d.r + 4;
    const tries: [number, number][] = [[d.x + out, d.y - line / 2], [d.x - out - wide, d.y - line / 2], [d.x - wide / 2, d.y + out], [d.x - wide / 2, d.y - out - line]];
    if (forced) tries.push([d.x + out, d.y + out], [d.x - out - wide, d.y + out], [d.x + out, d.y - out - line], [d.x - out - wide, d.y - out - line], [d.x - wide / 2, d.y + out + line], [d.x - wide / 2, d.y - out - line * 2]);
    let best: Box | null = null, least = forced ? 99 : isTable ? 5 : 2;
    for (const [x, y] of tries) {
      const box: Box = [x, y, x + wide, y + line];
      if (x < 2 || y < 2 || x + wide > w - 2 || y + line > h - 2 || taken.some((b) => meets(box, b))) continue;
      const covers = dots.reduce((n, o) => n + (o !== d && o.x + o.r > x && o.x - o.r < x + wide && o.y + o.r > y && o.y - o.r < y + line && (!bright || bright.has(o.t.id)) ? (o.r > 9 ? 2 : 1) : 0), 0);
      if (covers < least) { best = box; least = covers; }
    }
    if (best) { taken.push(best); labels.push({ t: d.t, x: best[0] + 3, y: best[1] + 13 }); }
  };
  must.forEach((id) => label(id, true));
  for (const t of inOrder) { if (labels.length >= room) break; if (!bright || bright.has(t.id)) if (!off.has(t.group) && (rank[t.kind] < 6 || bright || mix > 0.5)) label(t.id, false); }

  // Pointers: one drags a dot or moves the view, two zoom.
  const fingers = useRef(new Map<number, [number, number]>());
  const hold = useRef<{ id: string | null; x: number; y: number; far: boolean; view: View; gap: number } | null>(null);
  const closest = (x: number, y: number, reach: number) => {
    let best: string | null = null, least = Infinity;
    for (const d of dots) { const far = Math.hypot(d.x - x, d.y - y) - d.r; if (far < reach && far < least) { least = far; best = d.t.id; } }
    return best;
  };
  const point = (e: PointerEvent): [number, number] => { const r = svg.current!.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const down = (e: PointerEvent) => {
    if (e.button) return;
    const [x, y] = point(e);
    fingers.current.set(e.pointerId, [x, y]);
    svg.current!.setPointerCapture(e.pointerId);
    hold.current = { id: e.pointerType === "mouse" ? closest(x, y, 4) : null, x, y, far: fingers.current.size > 1, view, gap: 0 };
  };
  const move = (e: PointerEvent) => {
    const [x, y] = point(e), g = hold.current;
    if (!g || !fingers.current.has(e.pointerId)) { if (e.pointerType === "mouse") setOver(closest(x, y, 4)); return; }
    fingers.current.set(e.pointerId, [x, y]);
    const [a, b] = [...fingers.current.values()];
    if (a && b) {
      const gap = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (g.gap) zoom(gap / g.gap, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
      g.gap = gap; g.far = true;
      return;
    }
    if (!g.far && Math.hypot(x - g.x, y - g.y) < 5) return;
    g.far = true;
    if (g.id) setPull({ id: g.id, dx: (x - g.x) / view.k, dy: (y - g.y) / view.k });
    else if (!g.gap) setMoved({ k: g.view.k, x: g.view.x + x - g.x, y: g.view.y + y - g.y });
  };
  const up = (e: PointerEvent) => {
    const g = hold.current;
    fingers.current.delete(e.pointerId);
    if (fingers.current.size) return;
    hold.current = null;
    if (g && !g.far && e.type === "pointerup") onPick(closest(g.x, g.y, e.pointerType === "mouse" ? 4 : 20));
    if (pull) { const p = pull; letGo((t) => setPull(t === 1 ? null : { id: p.id, dx: p.dx * (1 - t), dy: p.dy * (1 - t) }), 500); }
  };

  const keys = (e: KeyboardEvent) => {
    if (e.key === "Escape") return onPick(null);
    if (e.key === "+" || e.key === "=") return zoomStep(1.6);
    if (e.key === "-") return zoomStep(1 / 1.6);
    if (e.key === "0") return glide(null);
    if ((e.key === "Enter" || e.key === " ") && tab) { e.preventDefault(); return onPick(tab); }
    const way = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[e.key];
    const from = tab && dotOf.get(tab);
    if (!way || !from || e.ctrlKey || e.metaKey || e.altKey) return;
    e.preventDefault();
    let best: string | null = null, least = Infinity;
    for (const d of dots) {
      const dx = d.x - from.x, dy = d.y - from.y, along = dx * way[0]! + dy * way[1]!, side = Math.abs(dx * way[1]!) + Math.abs(dy * way[0]!);
      if (d !== from && along > 0 && side <= along * 1.2 && along + side * 1.5 < least) { least = along + side * 1.5; best = d.t.id; }
    }
    if (!best) return;
    const d = dotOf.get(best)!;
    if (d.x < 30 || d.x > w - 30 || d.y < 40 || d.y > h - 30) glide({ k: view.k, x: view.x + w / 2 - d.x, y: view.y + h / 2 - d.y });
    svg.current!.querySelector<SVGGElement>(`[data-id="${best}"]`)?.focus({ preventScroll: true });
  };

  const lit = (from: string, to: string) => (picked ? from === picked || to === picked : seen.size ? seen.has(from) && seen.has(to) : false);
  return (
    <div className="canvas">
      <svg ref={svg} viewBox={`0 0 ${w} ${h}`} className={zoomed ? "zoomed" : undefined} role="group" aria-label="Map of the memory. Use the arrow keys to go from dot to dot, and Enter to read about one." onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onPointerLeave={() => setOver(null)} onDoubleClick={(e) => { const r = svg.current!.getBoundingClientRect(); zoom(1.8, e.clientX - r.left, e.clientY - r.top); }} onKeyDown={keys}>
        {titles.map((t) => <g key={t.id} className="hull" aria-hidden="true"><circle cx={t.mid} cy={t.cy} r={t.r} /><text x={t.x} y={t.y}>{t.text}</text></g>)}
        <g aria-hidden="true">{links.map((l) => {
          const a = dotOf.get(l.from), b = dotOf.get(l.to);
          if (!a || !b) return null;
          const on = lit(l.from, l.to);
          return <line key={l.from + l.how + l.to} className={`${a.t.group !== b.t.group ? "cross" : ""}${l.chat ? " chat" : ""}${on ? " lit" : bright ? " dim" : ""}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} />;
        })}</g>
        {dots.map(({ t, x, y, r }) => (
          <g key={t.id} data-id={t.id} className={`dot ${t.kind}${bright && !bright.has(t.id) ? " dim" : ""}${t.id === picked || (bright && !picked && bright.has(t.id)) ? " hit" : ""}`} role="button" tabIndex={t.id === tab ? 0 : -1} aria-pressed={t.id === picked} aria-label={`${t.name}, ${kinds[t.kind].name.toLowerCase()}${seen.has(t.id) ? `, looked at in step ${seen.get(t.id)}` : ""}`} onFocus={() => { setHere(t.id); setOver(t.id); }} onBlur={() => setOver(null)} onClick={(e) => { if (e.detail === 0) onPick(t.id); }}>
            <circle cx={x} cy={y} r={r} />
          </g>
        ))}
        <g aria-hidden="true" className="names">{labels.map(({ t, x, y }) => <text key={t.id} className={t.id === picked || t.id === over ? "main" : undefined} x={x} y={y}>{t.name}</text>)}</g>
        <g aria-hidden="true" className="badges">{[...seen].map(([id, n]) => { const d = dotOf.get(id); if (!d) return null; const [x, y] = badge(d); return <g key={id}><circle cx={x} cy={y} r={9} /><text x={x} y={y + 4.4}>{n}</text></g>; })}</g>
      </svg>
      {caption && <p className="caption" aria-hidden="true">{caption}</p>}
      <div className="zoom" role="group" aria-label="Zoom">
        <button type="button" aria-label="Zoom in" onClick={() => zoomStep(1.6)}>+</button>
        <button type="button" aria-label="Zoom out" disabled={!zoomed} onClick={() => zoomStep(1 / 1.6)}>−</button>
        <button type="button" disabled={!zoomed} onClick={() => glide(null)}>Show all</button>
        <p className="hint">Drag to move around, or pinch to zoom. With a mouse, hold Ctrl or ⌘ and scroll. With a keyboard, use the arrow keys, Enter and Esc.</p>
      </div>
    </div>
  );
}
