import { nonZeroOr } from '../foundations/numeric';
import { rectShape, type ShapeKind } from '../foundations/shape/kinds';

/**
 * A panel with a file tab (the target) on its top-left edge, like a folder tab: the tab's left
 * edge is the panel's left edge, and its right side meets the panel top in one concave corner.
 * CSS: `--tab-join` (10px) is the concave radius.
 */
export const fileTabShape: ShapeKind = (ctx) => {
  const { width: W, height: H, radii, target } = ctx;
  if (!target) {
    return rectShape(ctx);
  }
  const [tl, tr, br, bl] = radii;
  const top = target.y + target.height;
  const x1 = target.x + target.width;
  const join = ctx.length('--tab-join', 10);
  const rTab = Math.min(nonZeroOr(target.radius, tl), target.width / 2, top);
  return {
    points: [
      [0, 0],
      [x1, 0],
      [x1, top],
      [W, top],
      [W, H],
      [0, H],
    ],
    radii: [rTab, rTab, join, tr, br, bl],
  };
};
