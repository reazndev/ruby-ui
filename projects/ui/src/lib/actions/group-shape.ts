import { Point } from '../foundations/shape/geometry';
import { ShapeKind, rectShape } from '../foundations/shape/kinds';

/**
 * One outline for a row of joined buttons. With `--seam-pinch` above 0 the outline dips in at every
 * seam, top and bottom: a soft waist several times wider than it is deep, so the segments read as
 * pills fused together. `--seam-pinch: 0` draws a plain pill.
 *
 * Not the engine's `bridgeShape`: that joins two boxes across a gap, and a group has touching
 * segments, often more than two.
 *
 * `seams` returns the seam x positions in the shaped element's own pixels.
 */
export function buttonGroupShape(seams: () => readonly number[]): ShapeKind {
  return (ctx) => {
    const { width: W, height: H, radii } = ctx;
    const depth = ctx.length('--seam-pinch', 0);
    const xs = seams().filter((x) => x > 0 && x < W);
    if (depth <= 0 || !xs.length) return rectShape(ctx);
    // Each side of the dip runs this far along the edge. Long, shallow sides round into one smooth
    // curve (a square nick could only round as far as its depth), and the focus ring, the outline
    // grown by a few px, stays clean.
    const reach = depth * 4;
    const dip = (x: number, y: number, dy: number): Point[] => [
      [x - reach, y],
      [x, y + dy],
      [x + reach, y],
    ];
    const top = xs.flatMap((x) => dip(x, 0, depth));
    const bottom = [...xs].reverse().flatMap((x) => dip(x, H, -depth).reverse());
    const dipRadii = [reach, reach, reach];
    const [tl, tr, br, bl] = radii;
    return {
      points: [[0, 0], ...top, [W, 0], [W, H], ...bottom, [0, H]],
      radii: [tl, ...xs.flatMap(() => dipRadii), tr, br, ...xs.flatMap(() => dipRadii), bl],
    };
  };
}
