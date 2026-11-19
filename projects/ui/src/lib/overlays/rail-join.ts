import { ShapeKind } from '../foundations/shape';

/**
 * A highlight that grows out of a vertical rail on its left: the left edge flares up and down into
 * the rail through two concave corners, and the right end keeps the element's own radius. The
 * rail sits just left of the box, so the flares end on it and the two read as one surface.
 * CSS: `--rail-join` (7px) is the concave radius.
 */
export const railJoinShape: ShapeKind = (ctx) => {
  const { width: W, height: H, radii } = ctx;
  const j = ctx.length('--rail-join', 7);
  const [, tr, br] = radii;
  // A 1px flat at each flare's tip keeps the outline free of a zero-width spike.
  return {
    points: [
      [0, -j],
      [1, -j],
      [1, 0],
      [W, 0],
      [W, H],
      [1, H],
      [1, H + j],
      [0, H + j],
    ],
    radii: [0, 0, j, tr, br, j, 0, 0],
  };
};
