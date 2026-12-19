import { isNonZero, nonZeroOr } from '../numeric';
/*
 * Shape kinds: functions from a measured box to an outline. Framework-free and tree-shakable;
 * import only the kinds a component draws and pass them to `[rubyShape]`.
 */
import { type Point, type ShapeGeometry } from './geometry';

/** A box measured relative to the shaped element, in its own (unscaled) pixels. */
export interface ShapeBox {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  /** Its top-left border radius, clamped to half its smaller side. */
  readonly radius: number;
}

export interface ShapeContext {
  readonly width: number;
  readonly height: number;
  /** The element's own border radii: top-left, top-right, bottom-right, bottom-left. */
  readonly radii: readonly [number, number, number, number];
  /** The element passed as `rubyShapeTarget` (corner button, active tab, badge), if any. */
  readonly target: ShapeBox | null;
  /** The elements passed as `rubyShapeTargets` (the parts of a group or bridge), in the given order. */
  readonly targets: readonly ShapeBox[];
  /** Corner smoothing from `--smooth` (0 = G1, 0.6 = G2), for kinds that size cuts to fit corners. */
  readonly smooth: number;
  /**
   * Resolves a length custom property: a value set from JS with `RubyShape.setVars()`/`animateTo()`
   * wins, then the CSS value on the element (min()/calc() allowed).
   */
  length(name: string, fallback: number): number;
}

/**
 * Returns the outline, several outlines (drawn as one surface, each with its own gradient and
 * edge light), or null to hide the surface.
 */
export type ShapeKind = (ctx: ShapeContext) => ShapeGeometry | readonly ShapeGeometry[] | null;

/** A kind that always draws one outline, so other kinds can build on its result. */
export type SingleShapeKind = (ctx: ShapeContext) => ShapeGeometry;

/** A plain rounded rectangle with the element's own radii. */
export const rectShape: SingleShapeKind = ({ width: W, height: H, radii }) => ({
  points: [
    [0, 0],
    [W, 0],
    [W, H],
    [0, H],
  ],
  radii,
});

/**
 * A card with its top-right corner cut around a corner button (the target), with an even gap.
 * CSS: `--notch-gap` (6px) between button and cut, `--notch-shoulder` (10px) where the cut meets the edges.
 */
export const notchShape: SingleShapeKind = (ctx) => {
  const { width: W, height: H, radii, target } = ctx;
  if (!target) {
    return rectShape(ctx);
  }
  const gap = ctx.length('--notch-gap', 6);
  const [tl, , br, bl] = radii;
  const nw = Math.min(W - target.x + gap, W * 0.6);
  const nh = Math.min(target.y + target.height + gap, H * 0.6);
  const shoulder = Math.min(ctx.length('--notch-shoulder', 10), tl);
  return {
    points: [
      [0, 0],
      [W - nw, 0],
      [W - nw, nh],
      [W, nh],
      [W, H],
      [0, H],
    ],
    radii: [tl, shoulder, target.radius + gap, shoulder, br, bl],
  };
};

/**
 * How far the walls of a cup lean in toward the cut. The cut is exactly as wide as the element, so
 * its walls and the element's walls would fold back on themselves, a turn the outline drops as a
 * spike. A tenth of a pixel keeps the turn and stays invisible.
 */
const CUP_LEAN = 0.1;

/**
 * A well that slides out from under a pill (a select's list): the pill's half that overlaps the
 * well's edge is cut out, so the pill reads as lying on top of the well although the well is drawn
 * above it. The cut is as wide as the element, its depth is `--cup-top` (or `--cup-bottom` for a
 * well that opens upward) and its corners are `--cup-r`, the pill's own radius, so the cut's concave
 * corners match the pill's convex ones curve for curve. Without a depth it is a plain rect.
 */
export const cupShape: SingleShapeKind = (ctx) => {
  const { width: W, height: H, radii } = ctx;
  const top = ctx.length('--cup-top', 0);
  const depth = Math.min(top !== 0 ? top : ctx.length('--cup-bottom', 0), H);
  if (depth < 0.5) {
    return rectShape(ctx);
  }
  const r = Math.min(ctx.length('--cup-r', depth), depth, W / 2);
  const [tl, tr, br, bl] = radii;
  // Built with the cut on top; a well that opens upward is the same outline mirrored.
  const far = isNonZero(top) ? [br, bl] : [tr, tl];
  const points: Point[] = [
    [0, 0],
    [CUP_LEAN, depth],
    [W - CUP_LEAN, depth],
    [W, 0],
    [W, H],
    [0, H],
  ];
  const cut = [0, r, r, 0, ...far];
  if (isNonZero(top)) {
    return { points, radii: cut };
  }
  // Mirroring flips the winding, so the outline is reversed to stay clockwise.
  return {
    points: points.map(([x, y]) => [x, H - y] satisfies Point).reverse(),
    radii: cut.reverse(),
  };
};

/**
 * A panel joined to its active tab (the target); the joins are concave corners.
 * The tab's bottom edge is the panel's top edge. CSS: `--tab-join` (10px) is the concave radius.
 */
export const tabsShape: SingleShapeKind = (ctx) => {
  const { width: W, height: H, radii, target } = ctx;
  if (!target) {
    return rectShape(ctx);
  }
  const [tl, tr, br, bl] = radii;
  const top = target.y + target.height;
  const x0 = target.x;
  const x1 = target.x + target.width;
  const join = ctx.length('--tab-join', 10);
  const rTab = Math.min(nonZeroOr(target.radius, join), target.width / 2);
  const points: Point[] = [
    [0, top],
    [x0, top],
    [x0, 0],
    [x1, 0],
    [x1, top],
    [W, top],
    [W, H],
    [0, H],
  ];
  return { points, radii: [tl, join, rTab, rTab, join, tr, br, bl] };
};

/**
 * A card with its top-left corner cut around an icon badge (the target): an even gap around the
 * badge and curved shoulders where the cut meets the edges.
 * CSS: `--notch-gap` (5px) and `--notch-shoulder` (8px).
 */
export const badgeNotchShape: SingleShapeKind = (ctx) => {
  const { width: W, height: H, radii, target } = ctx;
  if (!target) {
    return rectShape(ctx);
  }
  const gap = ctx.length('--notch-gap', 5);
  const shoulder = ctx.length('--notch-shoulder', 8);
  const x = target.x + target.width + gap;
  const y = target.y + target.height + gap;
  const [, tr, br, bl] = radii;
  return {
    points: [
      [x, 0],
      [W, 0],
      [W, H],
      [0, H],
      [0, y],
      [x, y],
    ],
    radii: [shoulder, tr, br, bl, shoulder, target.radius + gap],
  };
};
