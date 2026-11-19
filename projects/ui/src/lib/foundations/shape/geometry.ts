/*
 * Shape geometry: one path function draws every surface, so G1/G2 corners and inverted corners look
 * the same on all components and in all browsers. Framework-free.
 *
 * A shape is an outline of straight edges, clockwise on screen, with a radius on each corner.
 * Corners that turn the other way (notches, tab joins) are concave and get the same curve, mirrored.
 *
 * Corner smoothing follows Figma's algorithm as implemented in figma-squircle
 * (https://github.com/phamfoo/figma-squircle, MIT License, Copyright (c) phamfoo and contributors):
 * 0 = G1 circular arc, ~0.6 = Apple-like G2, 1 = full squircle.
 */

export type Point = readonly [x: number, y: number];

/** An outline: points clockwise on screen and the radius wanted at each point. */
export interface ShapeGeometry {
  readonly points: readonly Point[];
  readonly radii: readonly number[];
}

const rad = (deg: number) => (deg * Math.PI) / 180;
const fx = (n: number) => Math.round(n * 100) / 100;
const near = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.5;

/** Merges repeated points and drops points on a straight line, keeping the larger radius. */
export function cleanGeometry({ points, radii }: ShapeGeometry): ShapeGeometry {
  const P: Point[] = [];
  const R: number[] = [];
  points.forEach((p, i) => {
    const last = P[P.length - 1];
    if (last && near(p, last)) {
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
  for (let i = 0; i < P.length && P.length > 3; ) {
    const a = P[(i - 1 + P.length) % P.length];
    const b = P[i];
    const c = P[(i + 1) % P.length];
    const cross = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]);
    if (Math.abs(cross) < 0.01) {
      P.splice(i, 1);
      R.splice(i, 1);
    } else i++;
  }
  return { points: P, radii: R };
}

interface Corner {
  p: Point;
  /** Unit direction of the incoming and outgoing edges. */
  u: Point;
  v: Point;
  lin: number;
  lout: number;
  want: number;
  convex: boolean;
  r: number;
  s: number;
}

function corners({ points, radii }: ShapeGeometry): Corner[] {
  const n = points.length;
  return points.map((p, i) => {
    const prev = points[(i - 1 + n) % n];
    const next = points[(i + 1) % n];
    const lin = Math.hypot(p[0] - prev[0], p[1] - prev[1]);
    const lout = Math.hypot(next[0] - p[0], next[1] - p[1]);
    const u: Point = [(p[0] - prev[0]) / lin, (p[1] - prev[1]) / lin];
    const v: Point = [(next[0] - p[0]) / lout, (next[1] - p[1]) / lout];
    const want = Math.max(0, radii[i] || 0);
    return { p, u, v, lin, lout, want, convex: u[0] * v[1] - u[1] * v[0] > 0, r: want, s: 0 };
  });
}

/** One Figma-style smoothed corner between the incoming direction u and the outgoing direction v. */
function cornerPath({ p, u, v, r, s, convex }: Corner): { start: Point; d: string } {
  if (r < 0.05) return { start: p, d: `L${fx(p[0])} ${fx(p[1])}` };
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
  const at = (du: number, dv: number) => `${fx(S[0] + u[0] * du + v[0] * dv)} ${fx(S[1] + u[1] * du + v[1] * dv)}`;
  let path = `L${at(0, 0)}`;
  if (b > 0.01) path += `C${at(a, 0)} ${at(a + b, 0)} ${at(a + b + c, d)}`;
  path += `A${fx(r)} ${fx(r)} 0 0 ${convex ? 1 : 0} ${at(a + b + c + arcLen, d + arcLen)}`;
  if (b > 0.01) path += `C${at(P, d + arcLen + c)} ${at(P, d + arcLen + c + b)} ${at(P, P)}`;
  return { start: S, d: path };
}

/**
 * The SVG path for an outline with smoothed corners. When a corner has too little room, smoothing
 * gives way first, then radius, so pills (radius 999px) come out as true pills.
 */
export function shapePath(geometry: ShapeGeometry, smooth: number): string {
  const clean = cleanGeometry(geometry);
  const n = clean.points.length;
  if (n < 3) return '';
  const cs = corners(clean);
  // Each corner may use its share of both neighbouring edges.
  const share = (len: number, mine: number, theirs: number) =>
    mine + theirs <= len ? mine : (len * mine) / (mine + theirs || 1);
  const wantP = (c: Corner) => c.want * (1 + smooth);
  cs.forEach((c, i) => {
    const prev = cs[(i - 1 + n) % n];
    const next = cs[(i + 1) % n];
    const maxP = Math.min(share(c.lin, wantP(c), wantP(prev)), share(c.lout, wantP(c), wantP(next)));
    let r = c.want;
    let s = smooth;
    if (r * (1 + s) > maxP) {
      s = r > 0 ? Math.max(0, maxP / r - 1) : 0;
      if (r > maxP) {
        r = maxP;
        s = 0;
      }
    }
    c.r = r;
    c.s = s;
  });
  const segs = cs.map(cornerPath);
  return `M${fx(segs[0].start[0])} ${fx(segs[0].start[1])}${segs.map((g) => g.d).join('')}Z`;
}

/**
 * The outline grown outward by `distance`, for focus rings that follow the shape. Exact for the
 * right-angled outlines every built-in kind draws. Convex radii grow, concave radii shrink.
 */
export function offsetGeometry(geometry: ShapeGeometry, distance: number): ShapeGeometry {
  const clean = cleanGeometry(geometry);
  const cs = corners(clean);
  // Outward normal of a clockwise edge with direction (dx, dy), in screen coordinates.
  const normal = (dir: Point): Point => [dir[1], -dir[0]];
  return {
    points: cs.map(({ p, u, v }) => {
      const a = normal(u);
      const b = normal(v);
      return [p[0] + distance * (a[0] + b[0]), p[1] + distance * (a[1] + b[1])] as Point;
    }),
    radii: cs.map(({ want, convex }) => (convex ? (want > 0 ? want + distance : 0) : Math.max(0, want - distance))),
  };
}
