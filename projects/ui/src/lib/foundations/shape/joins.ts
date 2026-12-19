/*
 * Kinds that join or cut between several boxes: a joined group, a bridge with a concave neck, and
 * a notch in the middle of an edge. Framework-free and tree-shakable. Group and bridge read their
 * boxes from `rubyShapeTargets`; the edge notch reads `rubyShapeTarget`.
 */
import { type Point, type ShapeGeometry } from './geometry';
import { rectShape, type ShapeBox, type ShapeKind, type SingleShapeKind } from './kinds';

/** Boxes closer than this along the stacking axis merge into one outline. */
const JOIN = 0.5;

/** A box in a frame where the boxes stack top to bottom. */
interface Span {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  r: number;
}

/** Into the stacking frame. Side-by-side boxes are mirrored across the diagonal, so they stack too. */
const toSpan = (b: ShapeBox, swap: boolean): Span =>
  swap
    ? { x0: b.y, y0: b.x, x1: b.y + b.height, y1: b.x + b.width, r: b.radius }
    : { x0: b.x, y0: b.y, x1: b.x + b.width, y1: b.y + b.height, r: b.radius };

/** Back out of the stacking frame. Mirroring flips the winding, so the outline is reversed to stay clockwise. */
const fromFrame = (g: ShapeGeometry, swap: boolean): ShapeGeometry =>
  swap
    ? {
        points: g.points.map(([x, y]) => [y, x] satisfies Point).reverse(),
        radii: [...g.radii].reverse(),
      }
    : g;

/** Whether the boxes spread more along x than along y, so they stack side by side. */
function sideBySide(boxes: readonly ShapeBox[]): boolean {
  const cx = boxes.map((b) => b.x + b.width / 2);
  const cy = boxes.map((b) => b.y + b.height / 2);
  return Math.max(...cx) - Math.min(...cx) > Math.max(...cy) - Math.min(...cy);
}

const spanRect = ({ x0, y0, x1, y1, r }: Span): ShapeGeometry => ({
  points: [
    [x0, y0],
    [x1, y0],
    [x1, y1],
    [x0, y1],
  ],
  radii: [r, r, r, r],
});

/**
 * One outline around boxes that touch, top to bottom. Joins are straight where the widths match and
 * step with a concave `join` corner where they don't. `top` and `bottom` scale the outer corners.
 */
function runOutline(
  run: readonly Span[],
  top: number,
  bottom: number,
  join: number,
): ShapeGeometry {
  const first = run[0];
  const last = run[run.length - 1];
  const right: Array<[Point, number]> = [[[first.x1, first.y0], first.r * top]];
  const left: Array<[Point, number]> = [];
  run.slice(1).forEach((b, j) => {
    const a = run[j];
    const y = (a.y1 + b.y0) / 2;
    const outRight = b.x1 > a.x1;
    const outLeft = b.x0 < a.x0;
    right.push([[a.x1, y], outRight ? join : a.r], [[b.x1, y], outRight ? b.r : join]);
    left.push([[a.x0, y], outLeft ? join : a.r], [[b.x0, y], outLeft ? b.r : join]);
  });
  const ring: Array<[Point, number]> = [
    ...right,
    [[last.x1, last.y1], last.r * bottom],
    [[last.x0, last.y1], last.r * bottom],
    ...left.reverse(),
    [[first.x0, first.y0], first.r * top],
  ];
  return { points: ring.map(([p]) => p), radii: ring.map(([, r]) => r) };
}

/**
 * One outline around boxes stacked top to bottom that touch, for kinds that already know their
 * boxes stack (a group guesses the axis from how they spread). Concave `join` corners where widths step.
 */
export function stackOutline(boxes: readonly ShapeBox[], join: number): ShapeGeometry {
  return runOutline(
    boxes.map((b) => toSpan(b, false)),
    1,
    1,
    join,
  );
}

/**
 * Joined group: the targets merged into outlines. Boxes that touch become one outline, with
 * straight joins where widths match and concave `--join-radius` (8px) corners where they step.
 * Boxes apart get their own outlines, and the corners facing a gap round off as it opens, reaching
 * each box's own radius at `--split-gap` (10px). A component
 * animates only the gaps, and the corners follow the same curve. Stacks vertically or side by
 * side, whichever way the boxes spread. Used by the split accordion and joined button groups.
 */
export const groupShape: ShapeKind = (ctx) => {
  if (ctx.targets.length === 0) {
    return rectShape(ctx);
  }
  const swap = sideBySide(ctx.targets);
  const parts = ctx.targets.map((b) => toSpan(b, swap)).sort((a, b) => a.y0 - b.y0);
  const split = Math.max(1, ctx.length('--split-gap', 10));
  const join = ctx.length('--join-radius', 8);
  const rounding = (gap: number) => Math.min(1, Math.max(0, gap / split));
  const runs = parts.reduce<Span[][]>((acc, part, i) => {
    if (Boolean(i) && part.y0 - parts[i - 1].y1 <= JOIN) {
      acc[acc.length - 1].push(part);
    } else {
      acc.push([part]);
    }
    return acc;
  }, []);
  return runs.map((run, i) => {
    const top = i > 0 ? rounding(run[0].y0 - runs[i - 1][runs[i - 1].length - 1].y1) : 1;
    const bottom = i < runs.length - 1 ? rounding(runs[i + 1][0].y0 - run[run.length - 1].y1) : 1;
    return fromFrame(runOutline(run, top, bottom, join), swap);
  });
};

/**
 * Bridge: the first two targets joined by a neck with concave corners, a smooth waist. `--neck` is
 * the neck's width (default half the narrower box); below 0.5px the bridge snaps into two outlines.
 * The waist curves fill the gap between the boxes (`--neck-radius`, default half the gap). Boxes
 * that touch merge as in a group. For a pinch-off, animate `--neck` to zero with `RubyShape.animateTo()`.
 */
export const bridgeShape: ShapeKind = (ctx) => {
  if (ctx.targets.length < 2) {
    return groupShape(ctx);
  }
  const pair = ctx.targets.slice(0, 2);
  const swap = sideBySide(pair);
  const [a, b] = pair.map((t) => toSpan(t, swap)).sort((p, q) => p.y0 - q.y0);
  const gap = b.y0 - a.y1;
  if (gap <= JOIN) {
    return fromFrame(runOutline([a, b], 1, 1, ctx.length('--join-radius', 8)), swap);
  }
  const x0 = Math.max(a.x0, b.x0);
  const x1 = Math.min(a.x1, b.x1);
  const neck = Math.min(ctx.length('--neck', Math.min(a.x1 - a.x0, b.x1 - b.x0) / 2), x1 - x0);
  if (neck < 0.5) {
    return [spanRect(a), spanRect(b)].map((g) => fromFrame(g, swap));
  }
  const left = (x0 + x1) / 2 - neck / 2;
  const right = left + neck;
  const waist = Math.min(gap / 2, ctx.length('--neck-radius', gap / 2));
  const ring: Array<[Point, number]> = [
    [[a.x0, a.y0], a.r],
    [[a.x1, a.y0], a.r],
    [[a.x1, a.y1], a.r],
    [[right, a.y1], waist],
    [[right, b.y0], waist],
    [[b.x1, b.y0], b.r],
    [[b.x1, b.y1], b.r],
    [[b.x0, b.y1], b.r],
    [[b.x0, b.y0], b.r],
    [[left, b.y0], waist],
    [[left, a.y1], waist],
    [[a.x0, a.y1], a.r],
  ];
  return fromFrame({ points: ring.map(([p]) => p), radii: ring.map(([, r]) => r) }, swap);
};

type Edge = 'top' | 'right' | 'bottom' | 'left';

/**
 * Rotations from a frame where the notch is on the bottom edge (size w × h) to the element, their
 * inverses, and which of the element's corners (tl, tr, br, bl) each frame corner lands on.
 */
const EDGE_FRAMES: Record<
  Edge,
  {
    swap: boolean;
    to: (p: Point, w: number, h: number) => Point;
    from: (p: Point, w: number, h: number) => Point;
    corners: readonly number[];
  }
> = {
  bottom: { swap: false, to: (p) => p, from: (p) => p, corners: [0, 1, 2, 3] },
  top: {
    swap: false,
    to: ([x, y], w, h) => [w - x, h - y],
    from: ([x, y], w, h) => [w - x, h - y],
    corners: [2, 3, 0, 1],
  },
  right: {
    swap: true,
    to: ([x, y], w) => [y, w - x],
    from: ([x, y], w) => [w - y, x],
    corners: [3, 0, 1, 2],
  },
  left: {
    swap: true,
    to: ([x, y], _w, h) => [h - y, x],
    from: ([x, y], _w, h) => [y, h - x],
    corners: [1, 2, 3, 0],
  },
};

/**
 * Edge notch: the edge nearest the target (a round swap button between two stacked cards, a play
 * button at a pill's end) is cut around it with an even `--notch-gap` (6px), and the cut meets the
 * edge in curved `--notch-shoulder` (10px) corners. The cut's arc is centred on the target's own
 * corners. When the target sits half outside the edge, the cut's walls flare to make room for the
 * shoulders, so the arc stays concentric instead of shrinking.
 */
export const edgeNotchShape: SingleShapeKind = (ctx) => {
  const { width: W, height: H, radii, target } = ctx;
  if (!target) {
    return rectShape(ctx);
  }
  const cx = target.x + target.width / 2;
  const cy = target.y + target.height / 2;
  const distances: Array<[Edge, number]> = [
    ['top', cy],
    ['right', W - cx],
    ['bottom', H - cy],
    ['left', cx],
  ];
  const edge = distances.reduce((best, d) => (d[1] < best[1] ? d : best))[0];
  const frame = EDGE_FRAMES[edge];
  const [w, h] = frame.swap ? [H, W] : [W, H];
  const [p, q] = [
    frame.from([target.x, target.y], w, h),
    frame.from([target.x + target.width, target.y + target.height], w, h),
  ];
  const t = { x0: Math.min(p[0], q[0]), x1: Math.max(p[0], q[0]), y0: Math.min(p[1], q[1]) };
  const gap = ctx.length('--notch-gap', 6);
  const shoulder = ctx.length('--notch-shoulder', 10);
  const R = target.radius + gap;
  const top = t.y0 - gap;
  const depth = h - top;
  if (depth < JOIN) {
    return rectShape(ctx);
  }
  // The steepest wall that leaves room for the arc and the shoulder along it.
  const fits = (psi: number) =>
    depth / Math.sin(psi) >= Math.tan(psi / 2) * (R + shoulder * (1 + ctx.smooth));
  let psi = Math.PI / 2;
  if (!fits(psi)) {
    let lo = Math.PI / 9;
    let hi = Math.PI / 2;
    for (let i = 0; i < 18; i++) {
      const mid = (lo + hi) / 2;
      if (fits(mid)) {
        lo = mid;
      } else {
        hi = mid;
      }
    }
    psi = lo;
  }
  const reach = R * Math.tan(psi / 2);
  const run = depth / Math.tan(psi);
  const kR = Math.min(t.x1 - target.radius + reach, w);
  const kL = Math.max(t.x0 + target.radius - reach, 0);
  const local: Array<[Point, number]> = [
    [[0, 0], radii[frame.corners[0]]],
    [[w, 0], radii[frame.corners[1]]],
    [[w, h], radii[frame.corners[2]]],
    [[Math.min(kR + run, w), h], shoulder],
    [[kR, top], R],
    [[kL, top], R],
    [[Math.max(kL - run, 0), h], shoulder],
    [[0, h], radii[frame.corners[3]]],
  ];
  return { points: local.map(([pt]) => frame.to(pt, w, h)), radii: local.map(([, r]) => r) };
};

/**
 * Drag handle: a pill with a bump on each side it can be dragged toward. The bump's walls slope out
 * at 45°, so its rounded tip and the concave `--join-radius` (3px) joins both fit at full size.
 * The bumps draw outside the box, so the handle keeps its size. `--bump-up` and `--bump-down`
 * (0–1) grow each bump to `--bump-depth` (3px); spring them with `RubyShape.animateTo()` to swap
 * direction. `--bump-width` (30% of the pill) is the tip's width, `--bump-radius` (3px) its corners.
 */
export const handleShape: SingleShapeKind = (ctx) => {
  const { width: W, height: H } = ctx;
  const depth = ctx.length('--bump-depth', 3);
  const tip = ctx.length('--bump-width', W * 0.3) / 2;
  const pill = H / 2;
  const r = ctx.length('--bump-radius', 3);
  const join = ctx.length('--join-radius', 3);
  const cx = W / 2;
  // One bump along an edge at y, reaching out by d (negative is up), listed in clockwise order.
  const bump = (y: number, d: number, dir: 1 | -1): Array<[Point, number]> => {
    const base = tip + Math.abs(d);
    return [
      [[cx - dir * base, y], join],
      [[cx - dir * tip, y + d], r],
      [[cx + dir * tip, y + d], r],
      [[cx + dir * base, y], join],
    ];
  };
  const up = depth * ctx.length('--bump-up', 0);
  const down = depth * ctx.length('--bump-down', 0);
  const ring: Array<[Point, number]> = [
    [[0, 0], pill],
    ...(up > JOIN ? bump(0, -up, 1) : []),
    [[W, 0], pill],
    [[W, H], pill],
    ...(down > JOIN ? bump(H, down, -1) : []),
    [[0, H], pill],
  ];
  return { points: ring.map(([p]) => p), radii: ring.map(([, radius]) => radius) };
};
