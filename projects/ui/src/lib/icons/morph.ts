import { decodeStrokes, RUBY_ICON_POINTS, RUBY_ICON_STROKES, type RubyIconDrawing } from './format';
import { easeIo, easeOut, type Easing } from '../foundations/motion/easing';
import { isNonZero, nonZeroOr } from '../foundations/numeric';

/** The drawn part of a stroke, as fractions of its length: [start, end]. */
export type Trim = readonly [number, number];
const WHOLE: Trim = [0, 1];

/** One drawn stroke: RUBY_ICON_POINTS points as a flat [x, y, …] list, its opacity and drawn part. */
export interface Stroke {
  readonly pts: Float64Array;
  readonly alpha: number;
  readonly trim: Trim;
}

/** An icon or a morph frame: always RUBY_ICON_STROKES strokes. Empty strokes have alpha 0. */
export type Shape = readonly Stroke[];

const EMPTY: Stroke = { pts: new Float64Array(RUBY_ICON_POINTS * 2), alpha: 0, trim: WHOLE };
const shapes = new WeakMap<RubyIconDrawing, Shape>();

export function iconShape(icon: RubyIconDrawing): Shape {
  let shape = shapes.get(icon);
  if (!shape) {
    const used = decodeStrokes(icon.data);
    shape = Array.from({ length: RUBY_ICON_STROKES }, (_, i) =>
      used.at(i) ? { pts: used[i], alpha: 1, trim: WHOLE } : EMPTY,
    );
    shapes.set(icon, shape);
  }
  return shape;
}

const r = (v: number) => Math.round(v * 100) / 100;

/** SVG path data for one stroke. */
export function pathData(pts: Float64Array): string {
  let d = `M${r(pts[0])} ${r(pts[1])}C`;
  for (let i = 2; i < pts.length; i += 2) {
    d += `${r(pts[i])} ${r(pts[i + 1])} `;
  }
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
  if (!isClosed(pts)) {
    return [ax(pts, n / 2), ay(pts, n / 2)];
  }
  let x = 0;
  let y = 0;
  for (let k = 0; k < n; k++) {
    x += ax(pts, k);
    y += ay(pts, k);
  }
  return [x / n, y / n];
}

const collapsed = ([x, y]: [number, number], length = RUBY_ICON_POINTS * 2) =>
  Float64Array.from({ length }, (_, i) => (i % 2 > 0 ? y : x));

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
  for (let s = 0; s < n; s++) {
    out.set(pts.subarray(((s + k) % n) * 6 + 2, ((s + k) % n) * 6 + 8), s * 6 + 2);
  }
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
  for (let k = 0; k <= n; k++) {
    sum += Math.hypot(ax(a, k) - ax(b, k), ay(a, k) - ay(b, k));
  }
  return sum / (n + 1);
}

/** Both directions of a stroke, and for a closed one every start anchor. */
function variants(pts: Float64Array): Float64Array[] {
  const both = [pts, reversed(pts)];
  if (!isClosed(pts)) {
    return both;
  }
  return both.flatMap((p) => Array.from({ length: segments(p) }, (_, k) => shifted(p, k)));
}

interface Pair {
  from: Float64Array;
  to: Float64Array;
  cost: number;
}

/** Two strokes at the same segment count, splitting the coarser one (exact). */
function pair(start: Float64Array, end: Float64Array): Pair {
  let from = start;
  let to = end;
  while (from.length < to.length) {
    from = upsampled(from);
  }
  while (to.length < from.length) {
    to = upsampled(to);
  }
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
  if (closedFrom && !closedTo) {
    return cheapest(variants(from).flatMap((v) => [pair(v, doubled(to)), pair(v, to)]));
  }
  if (closedTo && !closedFrom) {
    return cheapest(variants(to).flatMap((v) => [pair(doubled(from), v), pair(from, v)]));
  }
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
  const u = new Array<number>(n + 1).fill(0);
  const v = new Array<number>(n + 1).fill(0);
  const p = new Array<number>(n + 1).fill(0);
  const way = new Array<number>(n + 1).fill(0);
  for (let i = 1; i <= n; i++) {
    p[0] = i;
    let j0 = 0;
    const minv = new Array<number>(n + 1).fill(Infinity);
    const used = new Array<boolean>(n + 1).fill(false);
    do {
      used[j0] = true;
      const i0 = p[j0];
      let delta = Infinity;
      let j1 = 0;
      for (let j = 1; j <= n; j++) {
        if (used[j]) {
          continue;
        }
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
        } else {
          minv[j] -= delta;
        }
      }
      j0 = j1;
    } while (p[j0] !== 0);
    do {
      const j1 = way[j0];
      p[j0] = p[j1];
      j0 = j1;
    } while (j0 > 0);
  }
  // rowFor[col] = row
  return Array.from({ length: n }, (_, j) => p[j + 1] - 1);
}

// ---- Lengths, for trims (an SVG dash range is measured along the stroke) ----

const SAMPLES = 8;

/** Points along a stroke, SAMPLES per segment, with the running length as a fraction of the total. */
function lengthTable(pts: Float64Array) {
  const n = segments(pts);
  const xs = [pts[0]];
  const ys = [pts[1]];
  for (let s = 0; s < n; s++) {
    const [x0, y0, x1, y1, x2, y2, x3, y3] = pts.subarray(s * 6, s * 6 + 8);
    for (let k = 1; k <= SAMPLES; k++) {
      const u = k / SAMPLES;
      const [a, b, c, d] = [(1 - u) ** 3, 3 * u * (1 - u) ** 2, 3 * u * u * (1 - u), u ** 3];
      xs.push(a * x0 + b * x1 + c * x2 + d * x3);
      ys.push(a * y0 + b * y1 + c * y2 + d * y3);
    }
  }
  const run = xs.map((_, i) => (i > 0 ? Math.hypot(xs[i] - xs[i - 1], ys[i] - ys[i - 1]) : 0));
  for (let i = 1; i < run.length; i++) {
    run[i] += run[i - 1];
  }
  const total = run.at(-1)!;
  return { xs, ys, total, at: run.map((l) => l / total) };
}

/** Where on a stroke (as a length fraction) the point nearest (x, y) is. */
function fractionAt(table: ReturnType<typeof lengthTable>, x: number, y: number): number {
  let best = 0;
  table.xs.forEach((px, i) => {
    const d = Math.hypot(px - x, table.ys[i] - y);
    if (d < Math.hypot(table.xs[best] - x, table.ys[best] - y)) {
      best = i;
    }
  });
  return table.at[best];
}

/**
 * A short stroke that lies on a longer one, as a range of the longer one. A closed container is
 * restarted at the anchor that keeps the range farthest from its seam, so the range never wraps.
 */
function onCurve(container: Float64Array, piece: Float64Array): { pts: Float64Array; range: Trim } {
  const n = segments(piece);
  const marks = [0, n / 2, n].map((k) => [ax(piece, k), ay(piece, k)]);
  const starts = isClosed(container)
    ? Array.from({ length: segments(container) }, (_, k) => shifted(container, k))
    : [container];
  return starts
    .map((pts) => {
      const table = lengthTable(pts);
      const [s, m, e] = marks.map(([x, y]) => fractionAt(table, x, y));
      const range: Trim = [Math.min(s, e), Math.max(s, e)];
      const inside = m > range[0] && m < range[1];
      return { pts, range, score: inside ? Math.min(range[0], 1 - range[1]) : -1 };
    })
    .reduce((a, b) => (b.score > a.score ? b : a));
}

// ---- Tracks: how one stroke on screen gets to where it goes ----

/** How a stroke gets from one icon to the other. See docs/icons.md, "Morph hints". */
export type StrokeMove = 'move' | 'turn' | 'trim' | 'draw' | 'grow';

/** The morph styles of `ruby-icon`. */
export type MorphStyle = 'ease' | 'spring' | 'stagger';

/** A rigid move: rotate and scale about the stroke's centre while the centre travels. */
interface Turn {
  readonly cx: number;
  readonly cy: number;
  readonly dx: number;
  readonly dy: number;
  readonly angle: number;
  readonly scale: number;
  /** What the rigid move misses at the end, blended in along the way so the last frame is exact. */
  readonly rest: Float64Array;
}

interface Track {
  readonly from: Float64Array;
  readonly to: Float64Array;
  readonly alphaFrom: number;
  readonly alphaTo: number;
  readonly trimFrom: Trim;
  readonly trimTo: Trim;
  readonly turn?: Turn;
  /** Fades by drawn length (draw on, draw off) instead of by size (grow, shrink). */
  readonly drawn: boolean;
  readonly role: 'stay' | 'appear' | 'vanish';
  /** The part of the morph's timeline this track runs in. */
  readonly start: number;
  readonly end: number;
}

type Draft = Omit<Track, 'start' | 'end'>;

/** A planned morph: one track per stroke on screen during the morph. */
export type Morph = readonly Track[];

const centre = (pts: Float64Array): [number, number] => {
  const n = segments(pts);
  return isClosed(pts)
    ? collapsePoint(pts)
    : [(ax(pts, 0) + ax(pts, n)) / 2, (ay(pts, 0) + ay(pts, n)) / 2];
};
const heading = (pts: Float64Array) => {
  const k = isClosed(pts) ? segments(pts) / 2 : segments(pts);
  return Math.atan2(ay(pts, k) - ay(pts, 0), ax(pts, k) - ax(pts, 0));
};
const reach = (pts: Float64Array) => {
  const k = isClosed(pts) ? segments(pts) / 2 : segments(pts);
  return Math.hypot(ax(pts, k) - ax(pts, 0), ay(pts, k) - ay(pts, 0));
};

/** Applies a turn at progress e to a stroke. */
function turned(from: Float64Array, t: Turn, e: number, out: Float64Array): void {
  const [cx, cy] = [t.cx + t.dx * e, t.cy + t.dy * e];
  const k = 1 + (t.scale - 1) * e;
  const cos = Math.cos(t.angle * e) * k;
  const sin = Math.sin(t.angle * e) * k;
  for (let i = 0; i < from.length; i += 2) {
    const x = from[i] - t.cx;
    const y = from[i + 1] - t.cy;
    // oxlint-disable-next-line no-param-reassign -- Reuse the animation frame buffer to avoid allocating per point.
    out[i] = cx + x * cos - y * sin + t.rest[i] * e;
    // oxlint-disable-next-line no-param-reassign -- Write the paired Y coordinate to the same frame buffer.
    out[i + 1] = cy + x * sin + y * cos + t.rest[i + 1] * e;
  }
}

function moveTrack(a: Stroke, b: Stroke, how: 'move' | 'turn'): Draft {
  const { from, to } = align(a.pts, b.pts);
  const base = { from, to, alphaFrom: a.alpha, alphaTo: 1, trimFrom: a.trim, trimTo: WHOLE };
  if (how === 'move') {
    return { ...base, drawn: false, role: 'stay' };
  }
  const [cx, cy] = centre(from);
  const [tx, ty] = centre(to);
  let angle = heading(to) - heading(from);
  angle = Math.atan2(Math.sin(angle), Math.cos(angle));
  const partial = {
    cx,
    cy,
    dx: tx - cx,
    dy: ty - cy,
    angle,
    scale: reach(to) / nonZeroOr(reach(from), 1),
  };
  const end = new Float64Array(from.length);
  turned(from, { ...partial, rest: new Float64Array(from.length) }, 1, end);
  const rest = to.map((v, i) => v - end[i]);
  return { ...base, turn: { ...partial, rest }, drawn: false, role: 'stay' };
}

/** One of the two strokes lies on the other: keep the longer one's shape and trim it. */
function trimTrack(a: Stroke, b: Stroke): Draft {
  const opens = lengthTable(a.pts).total >= lengthTable(b.pts).total;
  const { pts, range } = opens ? onCurve(a.pts, b.pts) : onCurve(b.pts, a.pts);
  return {
    from: pts,
    to: pts,
    alphaFrom: a.alpha,
    alphaTo: 1,
    trimFrom: opens ? a.trim : range,
    trimTo: opens ? range : WHOLE,
    drawn: false,
    role: 'stay',
  };
}

/** A stroke appearing: drawn on from its start, or grown from its middle. */
function appearTrack(b: Stroke, how: 'draw' | 'grow'): Draft {
  return how === 'draw'
    ? {
        from: b.pts,
        to: b.pts,
        alphaFrom: 0,
        alphaTo: 1,
        trimFrom: [0, 0],
        trimTo: WHOLE,
        drawn: true,
        role: 'appear',
      }
    : {
        from: collapsed(collapsePoint(b.pts), b.pts.length),
        to: b.pts,
        alphaFrom: 0,
        alphaTo: 1,
        trimFrom: WHOLE,
        trimTo: WHOLE,
        drawn: false,
        role: 'appear',
      };
}

/** A stroke vanishing: drawn off back into its start, or shrunk into its middle. */
function vanishTrack(a: Stroke, how: 'draw' | 'grow'): Draft {
  const base = {
    from: a.pts,
    alphaFrom: a.alpha,
    alphaTo: 0,
    trimFrom: a.trim,
    role: 'vanish' as const,
  };
  return how === 'draw'
    ? { ...base, to: a.pts, trimTo: [a.trim[0], a.trim[0]], drawn: true }
    : { ...base, to: collapsed(collapsePoint(a.pts), a.pts.length), trimTo: a.trim, drawn: false };
}

function track(a: Stroke | undefined, b: Stroke | undefined, how: StrokeMove): Draft | undefined {
  const hasA = a?.alpha !== undefined && Boolean(a.alpha);
  const hasB = b?.alpha !== undefined && Boolean(b.alpha);
  const grows = how === 'grow' ? 'grow' : 'draw';
  if (hasA && hasB) {
    return how === 'trim' ? trimTrack(a, b) : moveTrack(a, b, how === 'turn' ? 'turn' : 'move');
  }
  if (hasA) {
    return vanishTrack(a, grows);
  }
  if (hasB) {
    return appearTrack(b, grows);
  }
  return undefined;
}

/** Least-travel matching of the strokes no hint mentions. */
function matched(from: Stroke[], to: Stroke[], grows: 'draw' | 'grow'): Draft[] {
  const n = Math.max(from.length, to.length);
  const at = (list: Stroke[], i: number) => list[i] ?? EMPTY;
  const cost = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => {
      const a = at(from, i);
      const b = at(to, j);
      if (Boolean(a.alpha) && Boolean(b.alpha)) {
        return align(a.pts, b.pts).cost;
      }
      if (isNonZero(a.alpha)) {
        return collapseCost(a.pts);
      }
      if (isNonZero(b.alpha)) {
        return collapseCost(b.pts);
      }
      return 0;
    }),
  );
  return assign(cost).flatMap((i, j) => {
    const a = at(from, i);
    const b = at(to, j);
    if (Boolean(a.alpha) && Boolean(b.alpha)) {
      return [moveTrack(a, b, 'move')];
    }
    if (isNonZero(a.alpha)) {
      return [vanishTrack(a, grows)];
    }
    if (isNonZero(b.alpha)) {
      return [appearTrack(b, grows)];
    }
    return [];
  });
}

/** A hint resolved for one direction: [from stroke, to stroke, how], −1 for none. */
export interface StrokePlan {
  readonly strokes: ReadonlyArray<readonly [number, number, StrokeMove]>;
  /** Strokes the plan doesn't name: matched by least travel, or all drawn off and on. */
  readonly rest: 'match' | 'draw';
}

// Timing, as parts of the morph. A stroke that draws on waits until the old ones are mostly gone,
// as in Skiper's animated icons (the second stroke starts about 35% in).
const APPEAR_AT = 0.35;
const VANISH_BY = 0.65;
const STAGGER = 0.12;
const MAX_DELAY = 0.24;

function timed(drafts: Draft[], style: MorphStyle): Morph {
  const sequenced = style === 'stagger';
  // In the stagger style each stroke that stays or appears starts a beat after the one before.
  const ranks = { stay: 0, appear: 0 };
  const delay = (role: 'stay' | 'appear') =>
    style === 'stagger' ? Math.min(MAX_DELAY, STAGGER * ranks[role]++) : 0;
  return drafts.map((d) => {
    if (d.role === 'appear' && (d.drawn || sequenced)) {
      return { ...d, start: APPEAR_AT + delay('appear'), end: 1 };
    }
    if (d.role === 'vanish' && (d.drawn || sequenced)) {
      return { ...d, start: 0, end: VANISH_BY };
    }
    if (d.role === 'stay') {
      return { ...d, start: delay('stay'), end: 1 };
    }
    return { ...d, start: 0, end: 1 };
  });
}

/**
 * Plans a morph. Strokes a hint names move the way it says; the rest are matched by least anchor
 * travel (a stroke left over shrinks into its middle or draws off, a new one grows from its
 * middle or draws on, depending on the style), and each pair's start and direction are aligned.
 */
export function planMorph(
  from: Shape,
  to: Shape,
  style: MorphStyle = 'ease',
  plan?: StrokePlan,
): Morph {
  const named = plan?.strokes ?? [];
  const usedFrom = new Set(named.map(([i]) => i));
  const usedTo = new Set(named.map(([, j]) => j));
  const hinted = named.flatMap(([i, j, how]) => track(from[i], to[j], how) ?? []);
  const restFrom = from.filter((s, i) => s.alpha !== 0 && !usedFrom.has(i));
  const restTo = to.filter((s, j) => s.alpha !== 0 && !usedTo.has(j));
  const grows = style === 'stagger' ? 'draw' : 'grow';
  const rest =
    plan?.rest === 'draw'
      ? [
          ...restFrom.map((a) => vanishTrack(a, 'draw')),
          ...restTo.map((b) => appearTrack(b, 'draw')),
        ]
      : matched(restFrom, restTo, grows);
  return timed([...hinted, ...rest], style);
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
/** A stroke drawing on or off is see-through while shorter than this part of its length. */
const DRAWN_FADE = 0.25;
const mix = (a: number, b: number, e: number) => a + (b - a) * e;

/**
 * One frame of a morph at linear progress `t`, each track eased by `ease` over its own part of
 * the timeline. A stroke that grows or shrinks fades by
 * its size, one that draws on or off by its drawn length, so neither lingers as a dot.
 */
export function morphFrame(morph: Morph, t: number, ease: Easing): Shape {
  return morph.map((track): Stroke => {
    const { from, to, alphaFrom, alphaTo, trimFrom, trimTo, turn } = track;
    let curve;
    if (track.role === 'stay') {
      curve = ease;
    } else {
      if (track.drawn && track.role === 'appear') {
        curve = easeOut;
      } else {
        curve = easeIo;
      }
    }
    const e = curve(clamp01((t - track.start) / (track.end - track.start)));
    const trim: Trim = [
      clamp01(mix(trimFrom[0], trimTo[0], e)),
      clamp01(mix(trimFrom[1], trimTo[1], e)),
    ];
    let alpha: number;
    if (track.drawn) {
      alpha = Math.max(alphaFrom, alphaTo) * clamp01((trim[1] - trim[0]) / DRAWN_FADE);
    } else if (alphaTo > alphaFrom) {
      alpha = mix(alphaFrom, alphaTo, clamp01(2 * e) ** 2);
    } else if (alphaTo < alphaFrom) {
      alpha = mix(alphaFrom, alphaTo, 1 - clamp01(2 - 2 * e) ** 2);
    } else {
      alpha = alphaTo;
    }
    if (alpha <= 0) {
      return EMPTY;
    }
    if (from === to) {
      return { pts: from, alpha, trim };
    }
    const pts = new Float64Array(from.length);
    if (turn) {
      turned(from, turn, e, pts);
    } else {
      for (let i = 0; i < pts.length; i++) {
        pts[i] = from[i] + (to[i] - from[i]) * e;
      }
    }
    return { pts, alpha, trim };
  });
}
