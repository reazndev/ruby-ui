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

/**
 * The bridge for a bar and a button side by side: while they touch or overlap (the bar still
 * inside the button, opening or folding back) it is one pill around both; once a gap opens it is
 * the bridge with its neck.
 */
export function pinchShape(bridge: ShapeKind): ShapeKind {
  return (ctx) => {
    const [a, b] = ctx.targets;
    if (!a || !b) return bridge(ctx);
    const [left, right] = a.x <= b.x ? [a, b] : [b, a];
    if (left.x + left.width < right.x + 0.5) return bridge(ctx);
    const x0 = Math.min(a.x, b.x);
    const x1 = Math.max(a.x + a.width, b.x + b.width);
    const y0 = Math.min(a.y, b.y);
    const y1 = Math.max(a.y + a.height, b.y + b.height);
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
  };
}
