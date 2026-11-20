import { ShapeGeometry } from '../../foundations/shape/geometry';
import { ShapeKind, SingleShapeKind } from '../../foundations/shape/kinds';

/**
 * Draws `kind` on the first target's box instead of the element's own, with the second target as
 * the box it measures (the notch's button). Lets one shaped element hold a part that moves inside
 * it, such as a bar growing out of a button. Hidden while the box is narrower than `minWidth`.
 */
export function onFirstTarget(kind: SingleShapeKind, minWidth = 1): ShapeKind {
  return (ctx) => {
    const [box, target] = ctx.targets;
    if (!box || box.width < minWidth) return null;
    const r = box.radius;
    const inner: ShapeGeometry = kind({
      ...ctx,
      width: box.width,
      height: box.height,
      radii: [r, r, r, r],
      target: target ? { ...target, x: target.x - box.x, y: target.y - box.y } : null,
      targets: [],
    });
    return { points: inner.points.map(([x, y]) => [x + box.x, y + box.y] as const), radii: inner.radii };
  };
}

/** A pill from x0 to x1 between y0 and y1. */
function pill(x0: number, x1: number, y0: number, y1: number): ShapeGeometry {
  const r = (y1 - y0) / 2;
  return {
    points: [
      [x0, y0],
      [x1, y0],
      [x1, y1],
      [x0, y1],
    ],
    radii: [r, r, r, r],
  };
}

/**
 * A bar and a button side by side (the first two targets) that pull apart like a drop. While they
 * touch or overlap it is one pill around both. Once a gap opens, a waist joins their round ends:
 * a concave arc on each side, tangent to both end circles, whose narrowest point is `--neck` wide
 * (default the full height, which is the pill again, so the hand-over is seamless). Under 0.5px
 * the waist snaps into two pills.
 *
 * The outline's corners sit where the tangent lines cross, with the end circles' and the waist
 * arc's radii, so the engine draws exactly those circles: round ends that stay round and a waist
 * that flows out of them, on every frame.
 */
export const pinchShape: ShapeKind = (ctx) => {
  const [a, b] = ctx.targets;
  if (!a || !b) return null;
  const [left, right] = a.x <= b.x ? [a, b] : [b, a];
  const y0 = Math.min(a.y, b.y);
  const y1 = Math.max(a.y + a.height, b.y + b.height);
  const r = (y1 - y0) / 2;
  const cy = y0 + r;
  const lx = left.x + left.width;
  const rx = right.x + right.width;
  const half = Math.min(r, ctx.length('--neck', 2 * r) / 2);
  if (lx > right.x - 0.5 || half > r - 0.05) return pill(Math.min(left.x, right.x), Math.max(lx, rx), y0, y1);
  if (half < 0.25) return [pill(left.x, lx, y0, y1), pill(right.x, rx, y0, y1)];
  // The end circles' centres, and the waist circle that touches both and passes `half` above cy.
  const c1 = lx - r;
  const mid = (lx + right.x) / 2;
  const reach = mid - c1;
  const waist = (reach * reach + half * half - r * r) / (2 * (r - half));
  // From the left end's centre toward the waist's: the tangent point lies along it.
  const ux = reach / (r + waist);
  const uy = -(half + waist) / (r + waist);
  const tx = c1 + r * ux;
  const ty = cy + r * uy;
  // The shared tangent line meets the top edge at the end's corner and the middle at the waist's.
  const corner = tx - ((y0 - ty) * uy) / ux;
  const dip = ty - ((mid - tx) * ux) / uy;
  const across = 2 * mid - corner;
  return {
    points: [
      [left.x, y0],
      [corner, y0],
      [mid, dip],
      [across, y0],
      [rx, y0],
      [rx, y1],
      [across, y1],
      [mid, 2 * cy - dip],
      [corner, y1],
      [left.x, y1],
    ],
    radii: [r, r, waist, r, r, r, r, waist, r, r],
  };
};
