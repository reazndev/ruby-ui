import { isNonZero, nonZeroOr } from '../numeric';
/*
 * Framework-free geometry for SVG surfaces with G1, G2 and inverted corners.
 *
 * A shape is an outline of straight edges, clockwise on screen, with a radius on each corner.
 * Corners that turn the other way (notches, tab joins) are concave and get the same curve, mirrored.
 *
 * Corner smoothing follows Figma's algorithm as implemented in figma-squircle
 * (https://github.com/phamfoo/figma-squircle, MIT License, Copyright (c) phamfoo and contributors):
 * 0 = G1 circular arc, ~0.6 = Apple-like G2, 1 = full squircle. Figma defines it for right angles;
 * other turns (the flared walls of an edge notch) use the same construction in the corner's own
 * frame: a circular arc over θ·(1 − s) with curvature-easing cubics over θ·s/2 on each side.
 */

export type Point = readonly [x: number, y: number];

/** An outline: points clockwise on screen and the radius wanted at each point. */
export interface ShapeGeometry {
  readonly points: readonly Point[];
  readonly radii: readonly number[];
}

const rad = (deg: number) => (deg * Math.PI) / 180;
// SVG coordinates have at most two decimal places. Reuse the fractional text
// instead of asking the number formatter to find it for each control point.
const fractions = Array.from({ length: 100 }, (_, i) => String(i / 100).slice(1));
function fx(n: number): string {
  const value = Math.round(n * 100);
  const abs = Math.abs(value);
  if (!Number.isFinite(abs) || abs > Number.MAX_SAFE_INTEGER / 100) {
    return String(value / 100);
  }
  const text = String(Math.floor(abs / 100)) + fractions[abs % 100];
  return value < 0 ? '-' + text : text;
}

const lengthOf = (x: number, y: number) => {
  if (x === 0) {
    return Math.abs(y);
  }
  if (y === 0) {
    return Math.abs(x);
  }
  return Math.hypot(x, y);
};
const near = (a: Point, b: Point) => lengthOf(a[0] - b[0], a[1] - b[1]) < 0.5;

/** Clockwise rectangles whose sides survive the half-pixel cleanup threshold. */
function isRectangle(points: readonly Point[]): boolean {
  if (points.length !== 4) {
    return false;
  }
  const [a, b, c, d] = points;
  return (
    a[1] === b[1] &&
    b[0] === c[0] &&
    c[1] === d[1] &&
    d[0] === a[0] &&
    b[0] - a[0] >= 0.5 &&
    c[1] - b[1] >= 0.5
  );
}

/** Merges repeated points and drops points on a straight line, keeping the larger radius. */
export function cleanGeometry({ points, radii }: ShapeGeometry): ShapeGeometry {
  const P: Point[] = [];
  const R: number[] = [];
  points.forEach((p, i) => {
    const last = P[P.length - 1];
    if (Boolean(last) && near(p, last)) {
      R[R.length - 1] = Math.max(R[R.length - 1], radii[i] ?? 0);
      return;
    }
    P.push(p);
    R.push(radii[i] ?? 0);
  });
  if (P.length > 1 && near(P[0], P[P.length - 1])) {
    R[0] = Math.max(R[0], R.pop()!);
    P.pop();
  }
  // Removing a point changes its neighbour's corner (a spike out and back leaves two equal points),
  // so step back and check that one again.
  for (let i = 0; i < P.length && P.length > 3;) {
    const h = (i - 1 + P.length) % P.length;
    const a = P[h];
    const b = P[i];
    const c = P[(i + 1) % P.length];
    const cross = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]);
    const same = near(a, b);
    if (same || Math.abs(cross) < 0.01) {
      if (same) {
        R[h] = Math.max(R[h], R[i]);
      }
      P.splice(i, 1);
      R.splice(i, 1);
      i = Math.max(0, i - 1);
    } else {
      i++;
    }
  }
  return { points: P, radii: R };
}

interface Turn {
  p: Point;
  /** Unit direction of the incoming and outgoing edges. */
  u: Point;
  v: Point;
  convex: boolean;
  /** tan(turn / 2): how far a radius-1 fillet reaches along each edge. Exactly 1 for right angles. */
  tan: number;
  r: number;
  s: number;
}

interface Corner extends Turn {
  lin: number;
  lout: number;
  want: number;
}

function corners({ points, radii }: ShapeGeometry): Corner[] {
  const n = points.length;
  return points.map((p, i) => {
    const prev = points[(i - 1 + n) % n];
    const next = points[(i + 1) % n];
    const lin = lengthOf(p[0] - prev[0], p[1] - prev[1]);
    const lout = lengthOf(next[0] - p[0], next[1] - p[1]);
    const u: Point = [(p[0] - prev[0]) / lin, (p[1] - prev[1]) / lin];
    const v: Point = [(next[0] - p[0]) / lout, (next[1] - p[1]) / lout];
    const want = Math.max(0, nonZeroOr(radii[i], 0));
    const cross = u[0] * v[1] - u[1] * v[0];
    const dot = u[0] * v[0] + u[1] * v[1];
    const turn = dot === 0 ? Math.PI / 2 : Math.atan2(Math.abs(cross), dot);
    const tan = Math.abs(turn - Math.PI / 2) < 1e-3 ? 1 : Math.tan(turn / 2);
    return { p, u, v, lin, lout, want, convex: cross > 0, tan, r: want, s: 0 };
  });
}

interface Segment {
  start: Point;
  d: string;
}

interface CachedCorner {
  x: number;
  y: number;
  r: number;
  s: number;
  segment: Segment;
}

// A moving tab or a resizing card leaves some corners in place. Keep two per
// direction for the outline and its focus ring. Only exact axis directions qualify.
const recent: CachedCorner[][] = Array.from({ length: 8 }, () => []);

function cornerPath(corner: Turn): Segment {
  const {
    p: [x, y],
    u,
    v,
    r,
    s,
    convex,
  } = corner;
  if (r < 0.05 || diagonal(u) || diagonal(v) || corner.tan !== 1) {
    return drawCorner(corner);
  }
  const direction = cornerDirection(u);
  const entries = recent[direction + (convex ? 0 : 4)];
  for (const entry of entries) {
    if (entry.x === x && entry.y === y && entry.r === r && entry.s === s) {
      return entry.segment;
    }
  }
  const segment = drawCorner(corner);
  if (entries.length === 2) {
    entries.shift();
  }
  entries.push({ x, y, r, s, segment });
  return segment;
}

/** One Figma-style smoothed corner between the incoming direction u and the outgoing direction v. */
function drawCorner(corner: Turn): Segment {
  const { p, u, v, r, s, convex, tan } = corner;
  if (r < 0.05) {
    return { start: p, d: `L${fx(p[0])} ${fx(p[1])}` };
  }
  if (tan !== 1) {
    return turnPath(corner);
  }
  const P = (1 + s) * r;
  const arcMeasure = 90 * (1 - s);
  const arcLen = Math.sin(rad(arcMeasure / 2)) * r * Math.SQRT2;
  const alpha = (90 - arcMeasure) / 2;
  const p34 = r * Math.tan(rad(alpha / 2));
  const beta = 45 * s;
  const c = p34 * Math.cos(rad(beta));
  const d = c * Math.tan(rad(beta));
  const b = Math.max(0, (P - arcLen - c - d) / 3);
  const a = 2 * b;
  const S: Point = [p[0] - u[0] * P, p[1] - u[1] * P];
  const at = (du: number, dv: number) =>
    `${fx(S[0] + u[0] * du + v[0] * dv)} ${fx(S[1] + u[1] * du + v[1] * dv)}`;
  let path = `L${at(0, 0)}`;
  if (b > 0.01) {
    path += `C${at(a, 0)} ${at(a + b, 0)} ${at(a + b + c, d)}`;
  }
  const radius = fx(r);
  path += `A${radius} ${radius} 0 0 ${convex ? 1 : 0} ${at(a + b + c + arcLen, d + arcLen)}`;
  if (b > 0.01) {
    path += `C${at(P, d + arcLen + c)} ${at(P, d + arcLen + c + b)} ${at(P, P)}`;
  }
  return { start: S, d: path };
}

/**
 * A smoothed corner for any turn θ, built in the corner's frame (X along the incoming edge, Y toward
 * the turn, corner at the origin). The arc's centre sits where a plain fillet's would, at
 * (−r·tan(θ/2), r); smoothing only trades arc for transition cubics, mirrored across the bisector.
 * For θ = 90° this reproduces Figma's construction.
 */
function turnPath({ p, u, convex, tan, r, s }: Turn): Segment {
  const n: Point = convex ? [-u[1], u[0]] : [u[1], -u[0]];
  const theta = 2 * Math.atan(tan);
  const alpha = (theta * s) / 2;
  const P = (1 + s) * r * tan;
  const A: Point = [-r * tan + r * Math.sin(alpha), r - r * Math.cos(alpha)];
  const p2x = A[0] - r * Math.tan(alpha / 2) * Math.cos(alpha);
  const b = Math.max(0, (p2x + P) / 3);
  const S: Point = [-P, 0];
  const P1: Point = [-P + 2 * b, 0];
  const P2: Point = [-P + 3 * b, 0];
  // Reflection across the bisector swaps the incoming and outgoing edges.
  const wl = Math.hypot(Math.cos(theta) - 1, Math.sin(theta));
  const w: Point = [(Math.cos(theta) - 1) / wl, Math.sin(theta) / wl];
  const mirror = ([x, y]: Point): Point => {
    const k = 2 * (x * w[0] + y * w[1]);
    return [k * w[0] - x, k * w[1] - y];
  };
  const world = ([x, y]: Point): Point => [p[0] + u[0] * x + n[0] * y, p[1] + u[1] * x + n[1] * y];
  const at = (q: Point) => {
    const [x, y] = world(q);
    return `${fx(x)} ${fx(y)}`;
  };
  const smooth = b > 0.01;
  let path = `L${at(S)}`;
  path += smooth ? `C${at(P1)} ${at(P2)} ${at(A)}` : `L${at(A)}`;
  const radius = fx(r);
  path += `A${radius} ${radius} 0 0 ${convex ? 1 : 0} ${at(mirror(A))}`;
  path += smooth ? `C${at(mirror(P2))} ${at(mirror(P1))} ${at(mirror(S))}` : `L${at(mirror(S))}`;
  return { start: world(S), d: path };
}

const share = (len: number, mine: number, theirs: number) =>
  mine + theirs <= len ? mine : (len * mine) / nonZeroOr(mine + theirs, 1);

const up: Point = [0, -1];
const right: Point = [1, 0];
const down: Point = [0, 1];
const left: Point = [-1, 0];

// Equal corners share both sides equally, so we only need to fit the curve once.
function rectanglePath(points: readonly Point[], radius: number, smooth: number): string {
  const [a, b, c, d] = points;
  const reach = radius * (1 + smooth);
  const limit = share(Math.min(b[0] - a[0], d[1] - a[1]), reach, reach);
  const r = Math.min(radius, limit);
  const s = reach > limit && radius > 0 ? Math.max(0, limit / radius - 1) : smooth;
  const draw = (p: Point, u: Point, v: Point) =>
    cornerPath({ p, u, v, convex: true, tan: 1, r, s });
  return (
    startPath(draw(a, up, right)) +
    draw(b, right, down).d +
    draw(c, down, left).d +
    draw(d, left, up).d +
    'Z'
  );
}

function startPath({ start, d }: Segment): string {
  return `M${fx(start[0])} ${fx(start[1])}${d}`;
}

/**
 * The SVG path for an outline with smoothed corners. When a corner has too little room, smoothing
 * gives way first, then radius, so pills (radius 999px) come out as true pills.
 */
export function shapePath(geometry: ShapeGeometry, smooth: number): string {
  const rect = isRectangle(geometry.points);
  const { radii, points } = geometry;
  const radius = radii[0];
  if (
    rect &&
    radius >= 0 &&
    radius === radii[1] &&
    radius === radii[2] &&
    radius === radii[3] &&
    smooth >= 0
  ) {
    return rectanglePath(points, radius, smooth);
  }
  const clean = rect ? geometry : cleanGeometry(geometry);
  const n = clean.points.length;
  if (n < 3) {
    return '';
  }
  const cs = corners(clean);
  // Each corner may use its share of both neighbouring edges.
  const wantP = (c: Corner) => c.want * (1 + smooth) * c.tan;
  cs.forEach((c, i) => {
    const prev = cs[(i - 1 + n) % n];
    const next = cs[(i + 1) % n];
    const maxP = Math.min(
      share(c.lin, wantP(c), wantP(prev)),
      share(c.lout, wantP(c), wantP(next)),
    );
    let r = c.want;
    let s = smooth;
    if (r * (1 + s) * c.tan > maxP) {
      s = r > 0 ? Math.max(0, maxP / (r * c.tan) - 1) : 0;
      if (r * c.tan > maxP) {
        r = maxP / c.tan;
        s = 0;
      }
    }
    cs[i] = { ...c, r, s };
  });
  let path = startPath(cornerPath(cs[0]));
  for (let i = 1; i < n; i++) {
    path += cornerPath(cs[i]).d;
  }
  return path + 'Z';
}

/**
 * The outline grown outward by `distance`, for focus rings that follow the shape. Each corner moves
 * along its bisector so both edges stay `distance` away. Convex radii grow, concave radii shrink.
 */
export function offsetGeometry(geometry: ShapeGeometry, distance: number): ShapeGeometry {
  if (isRectangle(geometry.points)) {
    const { points, radii } = geometry;
    const [left, top] = points[0];
    const [right, bottom] = points[2];
    const l = left - distance;
    const t = top - distance;
    const r = right + distance;
    const b = bottom + distance;
    // Keep the same order of operations as meet() for fractional coordinates.
    const x0 = right + (l - right);
    const y0 = bottom + (t - bottom);
    const x1 = left + (r - left);
    const y1 = top + (b - top);
    if (x1 > l && y1 > t && r > x0 && b > y0) {
      return {
        points: [
          [l, y0],
          [x1, t],
          [r, y1],
          [x0, b],
        ],
        radii: points.map((_, i) => (radii[i] > 0 ? radii[i] + distance : 0)),
      };
    }
  }
  const clean = cleanGeometry(geometry);
  if (clean.points.length < 3) {
    return { points: [], radii: [] };
  }
  // Each edge shifted outward along its normal (clockwise on screen: (dy, −dx)). `want` is the
  // radius asked for at the corner where the edge starts.
  let lines: OffsetLine[] = corners(clean).map(({ p, v, want }) => ({
    o: [p[0] + v[1] * distance, p[1] - v[0] * distance],
    d: v,
    want,
  }));
  // Narrow concave cuts (a pinched seam, a deep notch) close up when grown: an edge whose offset
  // runs backwards has vanished, so drop it and meet its neighbours directly, until none inverts.
  for (let guard = lines.length; guard > 0 && lines.length >= 3; guard--) {
    const points = lines.map((line, i) => meet(lines[(i - 1 + lines.length) % lines.length], line));
    const gone = lines.findIndex((line, i) => {
      const a = points[i];
      const b = points[(i + 1) % lines.length];
      return !a || !b || (b[0] - a[0]) * line.d[0] + (b[1] - a[1]) * line.d[1] <= 0;
    });
    if (gone < 0 && points.every((point) => point != null)) {
      return {
        points,
        radii: lines.map((line, i) => {
          const prev = lines[(i - 1 + lines.length) % lines.length];
          const convex = prev.d[0] * line.d[1] - prev.d[1] * line.d[0] > 0;
          if (convex) {
            if (line.want > 0) {
              return line.want + distance;
            }
            return 0;
          }
          return Math.max(0, line.want - distance);
        }),
      };
    }
    lines = dropLine(lines, gone);
  }
  return { points: [], radii: [] };
}

interface OffsetLine {
  /** A point on the line, its unit direction, and the radius at the corner where it starts. */
  readonly o: Point;
  readonly d: Point;
  readonly want: number;
}

/** Where two lines cross, or null when they run parallel. */
function meet(a: OffsetLine, b: OffsetLine): Point | null {
  const cross = a.d[0] * b.d[1] - a.d[1] * b.d[0];
  if (Math.abs(cross) < 1e-6) {
    return null;
  }
  const t = ((b.o[0] - a.o[0]) * b.d[1] - (b.o[1] - a.o[1]) * b.d[0]) / cross;
  return [a.o[0] + t * a.d[0], a.o[1] + t * a.d[1]];
}

/**
 * Removes a vanished edge. The next corner inherits the larger radius. If its neighbours then run
 * parallel, the sliver between them has closed too: the same direction merges into one line,
 * opposite directions (the two walls of a cut) both go.
 */
function dropLine(lines: readonly OffsetLine[], i: number): OffsetLine[] {
  const n = lines.length;
  const next = (i + 1) % n;
  const rest = lines.map((line, j) =>
    j === next ? { ...line, want: Math.max(line.want, lines[i].want) } : line,
  );
  rest.splice(i, 1);
  const at = i % rest.length;
  const prev = rest[(at - 1 + rest.length) % rest.length];
  const cur = rest[at];
  if (rest.length < 3 || meet(prev, cur)) {
    return rest;
  }
  const same = prev.d[0] * cur.d[0] + prev.d[1] * cur.d[1] > 0;
  const drop = same ? [at] : [at, (at - 1 + rest.length) % rest.length];
  return rest.filter((_, j) => !drop.includes(j));
}

/** One path for several outlines, as separate subpaths. */
export function shapesPath(geometries: readonly ShapeGeometry[], smooth: number): string {
  return geometries.map((g) => shapePath(g, smooth)).join('');
}

function diagonal([x, y]: Point): boolean {
  return Boolean(x) && Boolean(y);
}
function cornerDirection([x, y]: Point): number {
  if (isNonZero(x)) {
    return x > 0 ? 0 : 1;
  }
  return y > 0 ? 2 : 3;
}
