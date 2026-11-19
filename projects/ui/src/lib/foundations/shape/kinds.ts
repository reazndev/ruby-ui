/*
 * Shape kinds: functions from a measured box to an outline. Framework-free and tree-shakable;
 * import only the kinds a component draws and pass them to `[ruShape]`.
 */
import { Point, ShapeGeometry } from './geometry';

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
  /** The element passed as `ruShapeTarget` (corner button, active tab, badge), if any. */
  readonly target: ShapeBox | null;
  /** Resolves a CSS length custom property on the element (min()/calc() allowed). */
  length(name: string, fallback: number): number;
}

/** Returns the outline, or null to hide the surface. */
export type ShapeKind = (ctx: ShapeContext) => ShapeGeometry | null;

/** A plain rounded rectangle with the element's own radii. */
export const rectShape: ShapeKind = ({ width: W, height: H, radii }) => ({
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
export const notchShape: ShapeKind = (ctx) => {
  const { width: W, height: H, radii, target } = ctx;
  if (!target) return rectShape(ctx);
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
 * A panel joined to its active tab (the target); the joins are concave corners.
 * The tab's bottom edge is the panel's top edge. CSS: `--tab-join` (10px) is the concave radius.
 */
export const tabsShape: ShapeKind = (ctx) => {
  const { width: W, height: H, radii, target } = ctx;
  if (!target) return rectShape(ctx);
  const [tl, tr, br, bl] = radii;
  const top = target.y + target.height;
  const x0 = target.x;
  const x1 = target.x + target.width;
  const join = ctx.length('--tab-join', 10);
  const rTab = Math.min(target.radius || join, target.width / 2);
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
 * badge and curved shoulders where the cut meets the edges. Used by the toast.
 * CSS: `--notch-gap` (5px) and `--notch-shoulder` (8px).
 */
export const badgeNotchShape: ShapeKind = (ctx) => {
  const { width: W, height: H, radii, target } = ctx;
  if (!target) return rectShape(ctx);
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
