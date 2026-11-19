import { RU_ICON_POINTS, RU_ICON_STROKES, RuIconData, decodeStrokes } from './format';

/** One drawn stroke: RU_ICON_POINTS points as a flat [x, y, …] list, and its opacity. */
export interface Stroke {
  readonly pts: Float64Array;
  readonly alpha: number;
}

/** An icon or a morph frame: always RU_ICON_STROKES strokes. Empty strokes have alpha 0. */
export type Shape = readonly Stroke[];

const EMPTY: Stroke = { pts: new Float64Array(RU_ICON_POINTS * 2), alpha: 0 };
const shapes = new WeakMap<RuIconData, Shape>();

export function iconShape(icon: RuIconData): Shape {
  let shape = shapes.get(icon);
  if (!shape) {
    const used = decodeStrokes(icon.data);
    shape = Array.from({ length: RU_ICON_STROKES }, (_, i) =>
      used[i] ? { pts: used[i], alpha: 1 } : EMPTY,
    );
    shapes.set(icon, shape);
  }
  return shape;
}

const r = (v: number) => Math.round(v * 100) / 100;

/** SVG path data for one stroke. */
export function pathData(pts: Float64Array): string {
  let d = `M${r(pts[0])} ${r(pts[1])}C`;
  for (let i = 2; i < pts.length; i += 2) d += `${r(pts[i])} ${r(pts[i + 1])} `;
  return d.trimEnd();
}

// Anchors are every third point: the start, then the end of each segment. Strokes in a morph may
// have twice the segments of the format (see `align`), so helpers read the count from the array.
const ax = (pts: Float64Array, k: number) => pts[k * 6];
const ay = (pts: Float64Array, k: number) => pts[k * 6 + 1];
const segments = (pts: Float64Array) => (pts.length / 2 - 1) / 3;

const isClosed = (pts: Float64Array) =>
  Math.hypot(pts[0] - pts.at(-2)!, pts[1] - pts.at(-1)!) < 0.01;

/**
 * Where a stroke shrinks to when it disappears (and grows from when it appears): the middle
 * anchor of an open stroke, the centre of a closed one.
 */
function collapsePoint(pts: Float64Array): [number, number] {
  const n = segments(pts);
  if (!isClosed(pts)) return [ax(pts, n / 2), ay(pts, n / 2)];
  let x = 0;
  let y = 0;
  for (let k = 0; k < n; k++) {
    x += ax(pts, k);
    y += ay(pts, k);
  }
  return [x / n, y / n];
}

const collapsed = ([x, y]: [number, number], length = RU_ICON_POINTS * 2) =>
  Float64Array.from({ length }, (_, i) => (i % 2 ? y : x));

function reversed(pts: Float64Array): Float64Array {
  const out = new Float64Array(pts.length);
  for (let i = 0; i < pts.length; i += 2) {
    out[i] = pts[pts.length - 2 - i];
    out[i + 1] = pts[pts.length - 1 - i];
  }
  return out;
}

/** A closed stroke started k segments later. */
function shifted(pts: Float64Array, k: number): Float64Array {
  const n = segments(pts);
  const out = new Float64Array(pts.length);
  out[0] = ax(pts, k);
  out[1] = ay(pts, k);
  for (let s = 0; s < n; s++)
    out.set(pts.subarray(((s + k) % n) * 6 + 2, ((s + k) % n) * 6 + 8), s * 6 + 2);
  return out;
}

/** The same curve with every segment split in half (exact, by de Casteljau). */
function upsampled(pts: Float64Array): Float64Array {
  const mid = (p: number[], q: number[]) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const out = [pts[0], pts[1]];
  for (let s = 0; s < segments(pts); s++) {
    const [p0, p1, p2, p3] = [0, 1, 2, 3].map((i) => [pts[s * 6 + i * 2], pts[s * 6 + i * 2 + 1]]);
    const a = mid(p0, p1);
    const b = mid(p1, p2);
    const c = mid(p2, p3);
    const d = mid(a, b);
    const e = mid(b, c);
    out.push(...a, ...d, ...mid(d, e), ...e, ...c, ...p3);
  }
  return Float64Array.from(out);
}

/** An open stroke drawn there and back: the same picture, as a closed loop of twice the segments. */
function doubled(pts: Float64Array): Float64Array {
  const out = new Float64Array(pts.length * 2 - 2);
  out.set(pts);
  out.set(reversed(pts).subarray(2), pts.length);
  return out;
}

/** Mean distance an anchor travels between two strokes of the same length. */
function travel(a: Float64Array, b: Float64Array): number {
  const n = segments(a);
  let sum = 0;
  for (let k = 0; k <= n; k++) sum += Math.hypot(ax(a, k) - ax(b, k), ay(a, k) - ay(b, k));
  return sum / (n + 1);
}

/** Both directions of a stroke, and for a closed one every start anchor. */
function variants(pts: Float64Array): Float64Array[] {
  const both = [pts, reversed(pts)];
  if (!isClosed(pts)) return both;
  return both.flatMap((p) => Array.from({ length: segments(p) }, (_, k) => shifted(p, k)));
}

type Pair = { from: Float64Array; to: Float64Array; cost: number };

/** Two strokes at the same segment count, splitting the coarser one (exact). */
function pair(from: Float64Array, to: Float64Array): Pair {
  while (from.length < to.length) from = upsampled(from);
  while (to.length < from.length) to = upsampled(to);
  return { from, to, cost: travel(from, to) };
}

const cheapest = (pairs: Pair[]) => pairs.reduce((a, b) => (b.cost < a.cost ? b : a));

/**
 * Picks start point and direction so the stroke travels least, which avoids flips and crossings.
 * A closed loop meeting an open stroke either opens up along it or flattens onto it (the open
 * stroke drawn there and back, a loop of twice the segments), whichever travels less. Either way
 * the first and last frames look exactly like the icons.
 */
function align(from: Float64Array, to: Float64Array): Pair {
  const closedFrom = isClosed(from);
  const closedTo = isClosed(to);
  if (closedFrom && !closedTo)
    return cheapest(variants(from).flatMap((v) => [pair(v, doubled(to)), pair(v, to)]));
  if (closedTo && !closedFrom)
    return cheapest(variants(to).flatMap((v) => [pair(doubled(from), v), pair(from, v)]));
  return cheapest(variants(from).map((v) => pair(v, to)));
}

/** A flat cost for growing or shrinking a stroke, so near matches beat appearing and vanishing. */
const COLLAPSE_COST = 1;

/** Cost of shrinking a stroke to nothing (or growing it from nothing): its anchors' travel. */
const collapseCost = (pts: Float64Array) =>
  COLLAPSE_COST + travel(pts, collapsed(collapsePoint(pts), pts.length));

/** Minimum-cost assignment of rows to columns (Hungarian algorithm), for a square matrix. */
function assign(cost: number[][]): number[] {
  const n = cost.length;
  const u = new Array(n + 1).fill(0);
  const v = new Array(n + 1).fill(0);
  const p = new Array(n + 1).fill(0);
  const way = new Array(n + 1).fill(0);
  for (let i = 1; i <= n; i++) {
    p[0] = i;
    let j0 = 0;
    const minv = new Array(n + 1).fill(Infinity);
    const used = new Array(n + 1).fill(false);
    do {
      used[j0] = true;
      const i0 = p[j0];
      let delta = Infinity;
      let j1 = 0;
      for (let j = 1; j <= n; j++) {
        if (used[j]) continue;
        const cur = cost[i0 - 1][j - 1] - u[i0] - v[j];
        if (cur < minv[j]) {
          minv[j] = cur;
          way[j] = j0;
        }
        if (minv[j] < delta) {
          delta = minv[j];
          j1 = j;
        }
      }
      for (let j = 0; j <= n; j++) {
        if (used[j]) {
          u[p[j]] += delta;
          v[j] -= delta;
        } else minv[j] -= delta;
      }
      j0 = j1;
    } while (p[j0] !== 0);
    do {
      const j1 = way[j0];
      p[j0] = p[j1];
      j0 = j1;
    } while (j0);
  }
  // rowFor[col] = row
  return Array.from({ length: n }, (_, j) => p[j + 1] - 1);
}

interface Track {
  from: Float64Array;
  to: Float64Array;
  alphaFrom: number;
  alphaTo: number;
}

/** A planned morph: one track per target stroke slot. */
export type Morph = readonly Track[];

/**
 * Plans a morph: matches strokes by least anchor travel (a stroke left over shrinks into its own
 * middle, a new one grows from its own middle), then aligns each pair's start and direction.
 */
export function planMorph(from: Shape, to: Shape): Morph {
  const cost = from.map((a) =>
    to.map((b) => {
      if (a.alpha && b.alpha) return align(a.pts, b.pts).cost;
      if (a.alpha) return collapseCost(a.pts);
      if (b.alpha) return collapseCost(b.pts);
      return 0;
    }),
  );
  return assign(cost).map((i, j) => {
    const a = from[i];
    const b = to[j];
    if (a.alpha && b.alpha) return { ...align(a.pts, b.pts), alphaFrom: a.alpha, alphaTo: 1 };
    if (a.alpha)
      return {
        from: a.pts,
        to: collapsed(collapsePoint(a.pts), a.pts.length),
        alphaFrom: a.alpha,
        alphaTo: 0,
      };
    if (b.alpha)
      return {
        from: collapsed(collapsePoint(b.pts), b.pts.length),
        to: b.pts,
        alphaFrom: 0,
        alphaTo: 1,
      };
    return { from: EMPTY.pts, to: EMPTY.pts, alphaFrom: 0, alphaTo: 0 };
  });
}

/**
 * One frame of a morph at eased progress `e` (it may overshoot, for the spring). Opacity follows
 * the size of a growing or shrinking stroke, so it never lingers as a dot.
 */
export function morphFrame(morph: Morph, e: number): Shape {
  // Full opacity until a stroke is half its size, then a quick fade.
  const grow = Math.min(1, Math.max(0, 2 * e)) ** 2;
  const shrink = 1 - Math.min(1, Math.max(0, 2 - 2 * e)) ** 2;
  return morph.map(({ from, to, alphaFrom, alphaTo }) => {
    const alpha = alphaFrom + (alphaTo - alphaFrom) * (alphaTo > alphaFrom ? grow : shrink);
    if (!alpha) return EMPTY;
    const pts = new Float64Array(from.length);
    for (let i = 0; i < pts.length; i++) pts[i] = from[i] + (to[i] - from[i]) * e;
    return { pts, alpha };
  });
}
