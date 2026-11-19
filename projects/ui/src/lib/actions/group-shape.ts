import { Point } from '../foundations/shape/geometry';
import { ShapeKind, rectShape } from '../foundations/shape/kinds';

/**
 * One outline for a row of joined buttons. With `--seam-pinch` above 0 the outline pinches in at
 * every seam: a small concave nick at the top and bottom edge, so the segments read as pills fused
 * together. `--seam-pinch: 0` draws a plain pill.
 *
 * `seams` returns the seam x positions in the shaped element's own pixels.
 */
export function buttonGroupShape(seams: () => readonly number[]): ShapeKind {
  return (ctx) => {
    const { width: W, height: H, radii } = ctx;
    const depth = ctx.length('--seam-pinch', 0);
    const xs = seams().filter((x) => x > 0 && x < W);
    if (depth <= 0 || !xs.length) return rectShape(ctx);
    // A soft waist, wide enough that the focus ring (the outline grown by ~3px) never inverts it.
    const half = depth * 1.6 + 2;
    const nick = (x: number, y: number, dy: number): Point[] => [
      [x - half, y],
      [x - half, y + dy],
      [x + half, y + dy],
      [x + half, y],
    ];
    const top = xs.flatMap((x) => nick(x, 0, depth));
    const bottom = [...xs].reverse().flatMap((x) => nick(x, H, -depth).reverse());
    // Shoulders where the nick leaves the edge are convex, its floor is concave.
    const nickRadii = [half, half, half, half];
    const [tl, tr, br, bl] = radii;
    return {
      points: [[0, 0], ...top, [W, 0], [W, H], ...bottom, [0, H]],
      radii: [tl, ...xs.flatMap(() => nickRadii), tr, br, ...xs.flatMap(() => nickRadii), bl],
    };
  };
}
