import { Point } from '../../foundations/shape/geometry';
import { ShapeKind, SingleShapeKind } from '../../foundations/shape/kinds';
import { onFirstTarget } from '../../signature/pinch-player/player-kinds';

/**
 * Hangs from the top edge: the top corners are concave shoulders that flare into the edge above
 * (`--hang`, 12px), the bottom corners use the element's radius. A 1px strip above the top edge
 * carries the shoulders; the container clips it.
 */
export const hangShape: SingleShapeKind = (ctx) => {
  const { width: W, height: H, radii, smooth } = ctx;
  const r = radii[2];
  const shoulder = Math.max(0, Math.min(ctx.length('--hang', 12), H - r));
  // G2 corners reach past their radius; leave the strip room for the whole curve.
  const reach = shoulder * (1 + smooth) + 1;
  const ring: [Point, number][] = [
    [[-reach, -1], 0],
    [[W + reach, -1], 0],
    [[W + reach, 0], 0],
    [[W, 0], shoulder],
    [[W, H], r],
    [[0, H], radii[3]],
    [[0, 0], shoulder],
    [[-reach, 0], 0],
  ];
  return { points: ring.map(([p]) => p), radii: ring.map(([, rad]) => rad) };
};

/** The hanging shape drawn on the island's main box (the shaped shell's first target). */
export const islandShape: ShapeKind = onFirstTarget(hangShape);
