import { Point } from '../../foundations/shape/geometry';
import { SingleShapeKind } from '../../foundations/shape/kinds';

/**
 * A low shelf along the element's bottom (`--shelf`, 14px tall, pill ends) with a plate rising
 * from it behind the target (the hot dock icon), joined by concave `--join-radius` (8px) corners.
 * The plate keeps clear of the shelf's ends so the joins never crowd its rounded corners.
 */
export const shelfShape: SingleShapeKind = (ctx) => {
  const { width: W, height: H, target: t, smooth } = ctx;
  const shelf = Math.min(H, ctx.length('--shelf', 14));
  const y0 = H - shelf;
  const r = shelf / 2;
  const join = ctx.length('--join-radius', 8);
  const plain: [Point, number][] = [
    [[0, y0], r],
    [[W, y0], r],
    [[W, H], r],
    [[0, H], r],
  ];
  const ring = ((): [Point, number][] => {
    if (!t || y0 - t.y < 1) return plain;
    const edge = (r + join) * (1 + smooth);
    const x0 = Math.max(edge, t.x);
    const x1 = Math.min(W - edge, t.x + t.width);
    if (x1 - x0 < 2) return plain;
    // Lower than a corner's room, the plate's corners shrink with it, so it rises out of the shelf.
    const rise = y0 - t.y;
    const k = Math.min(1, rise / (join * 2));
    const top = Math.min(t.radius, rise / 2, (x1 - x0) / 2);
    return [
      [[0, y0], r],
      [[x0, y0], join * k],
      [[x0, t.y], top],
      [[x1, t.y], top],
      [[x1, y0], join * k],
      [[W, y0], r],
      [[W, H], r],
      [[0, H], r],
    ];
  })();
  return { points: ring.map(([p]) => p), radii: ring.map(([, rad]) => rad) };
};
