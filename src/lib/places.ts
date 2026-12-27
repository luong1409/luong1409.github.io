/** Works out where every thing in the graph goes. It runs once, while the site is built, and always gives the same picture. */
import { byId, groups, links, things } from "./memory";

export type Circle = { x: number; y: number; r: number };
/** `at` holds x and y for each thing, in the order of `things`. `rings` holds the circle around each group. */
export type Picture = { width: number; height: number; at: [number, number][]; rings: Circle[] };
export type Places = Record<"wide" | "tall", { grouped: Picture; mixed: Picture }>;

export const radius = (size: number) => 4.2 + Math.sqrt(size) * 2.1;

/** Where each group starts, from 0 to 1 across and down. Groups with many links between them start close together. */
const start: Record<keyof Places, Record<string, [number, number]>> = {
  wide: { "ride-data": [0.3, 0.52], "customer-data": [0.56, 0.62], "workshop-data": [0.78, 0.5], "app-data": [0.95, 0.7], "riding-words": [0.06, 0.25], "station-words": [0.06, 0.8], "member-words": [0.5, 0.05], "money-words": [0.66, 0.05], "bike-care-words": [0.93, 0.08], "service-words": [1, 0.3] },
  tall: { "ride-data": [0.3, 0.35], "customer-data": [0.75, 0.55], "workshop-data": [0.3, 0.8], "app-data": [0.8, 0.92], "riding-words": [0.15, 0.03], "station-words": [0.85, 0.08], "member-words": [0.95, 0.3], "money-words": [0.1, 0.58], "bike-care-words": [0.1, 0.98], "service-words": [0.9, 0.75] },
};
const sizes = { wide: [1360, 640], tall: [760, 1260] } as const;
/** Room above a circle for its name: how high, and how far to each side. */
const titles = { wide: [30, 78], tall: [52, 135] } as const;

function ringsFor(shape: keyof Places): Circle[] {
  const [w, h] = sizes[shape], [title, side] = titles[shape];
  const rings = groups.map((g) => { const [x, y] = start[shape][g.id]!; return { x: x * w, y: y * h, r: 20 + 20 * Math.sqrt(g.count) }; });
  const home = rings.map((c) => ({ ...c }));
  for (let turn = 0; turn < 1500; turn++) {
    rings.forEach((c, i) => { const pull = turn < 1100 ? 0.012 : 0; c.x += (home[i]!.x - c.x) * pull; c.y += (home[i]!.y - c.y) * pull; });
    for (let i = 0; i < rings.length; i++) for (let j = i + 1; j < rings.length; j++) {
      const a = rings[i]!, b = rings[j]!, dx = b.x - a.x || 0.1, dy = b.y - a.y || 0.1, far = Math.hypot(dx, dy);
      const short = a.r + b.r + 10 + title * Math.abs(dy / far) - far;
      if (short > 0) { const k = short / far / 2; a.x -= dx * k; a.y -= dy * k; b.x += dx * k; b.y += dy * k; }
    }
    // A name must not run over the circle of another group.
    for (const a of rings) for (const b of rings) {
      if (a === b) continue;
      const x = Math.min(w - side, Math.max(side, a.x)), top = a.y - a.r - title, dx = b.x - Math.min(x + side, Math.max(x - side, b.x)), dy = b.y - Math.min(top + title, Math.max(top, b.y)), far = Math.hypot(dx, dy);
      if (far < b.r) { const push = (b.r - far) * 0.3 * (b.y < a.y ? 1 : -1); a.y += push; b.y -= push; }
    }
    for (const c of rings) { c.x = Math.min(w - c.r, Math.max(c.r, c.x)); c.y = Math.min(h - c.r, Math.max(c.r + title, c.y)); }
  }
  return rings;
}

function settle(shape: keyof Places, rings: Circle[] | null): Picture {
  const [width, height] = sizes[shape];
  const index = new Map(things.map((t, i) => [t.id, i])), groupAt = new Map(groups.map((g, i) => [g.id, i]));
  const placed = new Array<number>(groups.length).fill(0);
  const dots = things.map((t, i) => {
    const ring = rings?.[groupAt.get(t.group)!] ?? { x: width / 2, y: height / 2, r: Math.min(width, height) / 2 };
    const g = groupAt.get(t.group)!, n = rings ? placed[g]! : i;
    placed[g]!++;
    const turn = n * 2.39996, out = ring.r * 0.9 * Math.sqrt(n / (rings ? groups[g]!.count : things.length));
    return { x: ring.x + Math.cos(turn) * out * (rings ? 1 : width / height), y: ring.y + Math.sin(turn) * out, vx: 0, vy: 0, r: radius(t.size), ring };
  });
  const springs = links.map((l) => ({ a: dots[index.get(l.from)!]!, b: dots[index.get(l.to)!]!, near: !rings || byId.get(l.from)!.group === byId.get(l.to)!.group }));
  const turns = 420;
  for (let turn = 0; turn < turns; turn++) {
    const heat = 1 - turn / turns;
    for (const { a, b, near } of springs) {
      const dx = b.x - a.x, dy = b.y - a.y, far = Math.hypot(dx, dy) || 1, k = near ? ((far - a.r - b.r - 26) / far) * 0.07 * heat : 0.0006 * heat;
      a.vx += dx * k; a.vy += dy * k; b.vx -= dx * k; b.vy -= dy * k;
    }
    for (let i = 0; i < dots.length; i++) for (let j = i + 1; j < dots.length; j++) {
      const a = dots[i]!, b = dots[j]!, dx = b.x - a.x, dy = b.y - a.y, far = Math.hypot(dx, dy) || 0.1;
      if (far > 170) continue;
      const touch = a.r + b.r + 9 - far, k = (heat * (rings ? 210 : 420)) / (far * far) / far + (touch > 0 ? (touch / far) * 0.3 : 0);
      a.vx -= dx * k; a.vy -= dy * k; b.vx += dx * k; b.vy += dy * k;
    }
    for (const d of dots) {
      const pull = 0.004 * heat; d.vx += (d.ring.x - d.x) * pull * (rings ? 1 : height / width); d.vy += (d.ring.y - d.y) * pull;
      d.vx *= 0.6; d.vy *= 0.6; d.x += d.vx; d.y += d.vy;
      if (rings) {
        const dx = d.x - d.ring.x, dy = d.y - d.ring.y, far = Math.hypot(dx, dy), most = d.ring.r - d.r - 4;
        if (far > most) { d.x = d.ring.x + (dx / far) * most; d.y = d.ring.y + (dy / far) * most; }
      } else { d.x = Math.min(width - d.r, Math.max(d.r, d.x)); d.y = Math.min(height - d.r, Math.max(d.r, d.y)); }
    }
  }
  // Open each group up until its outermost dot is near the edge, so names have room.
  if (rings) for (const ring of rings) {
    const own = dots.filter((d) => d.ring === ring), open = Math.min(1.7, ...own.map((d) => (ring.r - d.r - 8) / (Math.hypot(d.x - ring.x, d.y - ring.y) || 1)));
    for (const d of own) { d.x = ring.x + (d.x - ring.x) * open; d.y = ring.y + (d.y - ring.y) * open; }
  } else {
    const xs = dots.map((d) => d.x), ys = dots.map((d) => d.y), [x1, x2, y1, y2] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    for (const d of dots) { d.x = 20 + ((d.x - x1) / (x2 - x1)) * (width - 40); d.y = 20 + ((d.y - y1) / (y2 - y1)) * (height - 40); }
  }
  const round = (n: number) => Math.round(n * 10) / 10;
  return { width, height, at: dots.map((d) => [round(d.x), round(d.y)]), rings: (rings ?? []).map((c) => ({ x: round(c.x), y: round(c.y), r: round(c.r) })) };
}

const both = (shape: keyof Places) => ({ grouped: settle(shape, ringsFor(shape)), mixed: settle(shape, null) });
export const places = (): Places => ({ wide: both("wide"), tall: both("tall") });
