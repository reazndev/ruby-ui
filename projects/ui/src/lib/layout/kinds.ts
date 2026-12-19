/*
 * Shape kinds for layout and display components. Framework-free; pass them to `[rubyShape]`.
 */
import { type Point, type ShapeGeometry } from '../foundations/shape/geometry';
import { rectShape, type ShapeKind } from '../foundations/shape/kinds';

export type RubyCorner = 'top-left' | 'top-right' | 'bottom-right' | 'bottom-left';

/** Index of a corner in the element's radii: top-left, top-right, bottom-right, bottom-left. */
const cornerIndex = (left: boolean, top: boolean) => {
  if (top) {
    if (left) {
      return 0;
    }
    return 1;
  }
  if (left) {
    return 3;
  }
  return 2;
};

/**
 * A rectangle with one corner cut around the target (a corner button, a status dot, a hub shared by
 * several cards), with an even gap. The target may hang over the edge. Mirrors `notchShape`, which
 * only cuts the top-right corner. CSS: `--notch-gap` (6px) and `--notch-shoulder` (10px).
 */
export function cornerNotchShape(corner: RubyCorner = 'top-right'): ShapeKind {
  const flipX = corner.endsWith('left');
  const flipY = corner.startsWith('bottom');
  return (ctx) => {
    const { width: W, height: H, radii, target } = ctx;
    if (!target) {
      return rectShape(ctx);
    }
    // Work in a frame where the cut corner is top-right, then map the outline back.
    const tx = flipX ? W - target.x - target.width : target.x;
    const ty = flipY ? H - target.y - target.height : target.y;
    const r = (left: boolean, top: boolean) => radii[cornerIndex(left !== flipX, top !== flipY)];
    const gap = ctx.length('--notch-gap', 6);
    const shoulder = Math.min(ctx.length('--notch-shoulder', 10), r(false, true));
    const nw = Math.min(W - tx + gap, W * 0.6);
    const nh = Math.min(ty + target.height + gap, H * 0.6);
    const points: Point[] = [
      [0, 0],
      [W - nw, 0],
      [W - nw, nh],
      [W, nh],
      [W, H],
      [0, H],
    ];
    const cornerRadii = [
      r(true, true),
      shoulder,
      target.radius + gap,
      shoulder,
      r(false, false),
      r(true, false),
    ];
    const mapped = points.map(([x, y]): Point => [flipX ? W - x : x, flipY ? H - y : y]);
    // One mirror turns the outline counter-clockwise; reverse it to keep it clockwise.
    return flipX !== flipY
      ? { points: mapped.reverse(), radii: cornerRadii.reverse() }
      : { points: mapped, radii: cornerRadii };
  };
}

const TAU = Math.PI * 2;
/** Points along a circle from angle a0 to a1 (radians, either direction), about every 2px. */
function arc(cx: number, cy: number, r: number, a0: number, a1: number): Point[] {
  const steps = Math.max(8, Math.ceil((Math.abs(a1 - a0) * r) / 2));
  return Array.from({ length: steps + 1 }, (_, i) => {
    const a = a0 + ((a1 - a0) * i) / steps;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)] satisfies Point;
  });
}

/**
 * A circle with a concentric ring bitten out around the target: the inverted ring of avatar
 * groups (cut around the neighbour) and of status dots. Without a target, or when the bite misses,
 * it is a plain circle. CSS: `--notch-gap` (2px) is the ring width.
 */
export const ringBiteShape: ShapeKind = (ctx) => {
  const { width: W, height: H, target } = ctx;
  const r0 = Math.min(W, H) / 2;
  const circle: ShapeGeometry = { ...rectShape(ctx), radii: [r0, r0, r0, r0] };
  if (!target) {
    return circle;
  }
  const r1 = Math.min(target.width, target.height) / 2 + ctx.length('--notch-gap', 2);
  const [x0, y0] = [W / 2, H / 2];
  const [x1, y1] = [target.x + target.width / 2, target.y + target.height / 2];
  const d = Math.hypot(x1 - x0, y1 - y0);
  if (d >= r0 + r1 || d + r0 <= r1 || d + r1 <= r0) {
    return circle;
  }
  // The two crossing points sit at ±alpha around the direction to the bite's centre.
  const phi = Math.atan2(y1 - y0, x1 - x0);
  const alpha = Math.acos((r0 * r0 - r1 * r1 + d * d) / (2 * d * r0));
  const outer = arc(x0, y0, r0, phi + alpha, phi + TAU - alpha);
  const [ex, ey] = outer[outer.length - 1];
  const [sx, sy] = outer[0];
  // Back along the bite, through the side facing the circle's centre (counter-clockwise: concave).
  let b0 = Math.atan2(ey - y1, ex - x1);
  let b1 = Math.atan2(sy - y1, sx - x1);
  const mid = phi + Math.PI;
  while (b0 < mid) {
    b0 += TAU;
  }
  while (b0 - mid > Math.PI) {
    b0 -= TAU;
  }
  while (b1 > mid) {
    b1 -= TAU;
  }
  while (mid - b1 > Math.PI) {
    b1 += TAU;
  }
  const inner = arc(x1, y1, r1, b0, b1).slice(1, -1);
  const points = [...outer, ...inner];
  // Soften the two tips; every other point lies on an arc.
  const radii = points.map((_, i) => (i === 0 || i === outer.length - 1 ? 1.5 : 0));
  return { points, radii };
};
