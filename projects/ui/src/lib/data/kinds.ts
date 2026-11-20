import { groupShape } from '../foundations/shape/joins';
import { ShapeKind, rectShape } from '../foundations/shape/kinds';

/**
 * A panel with a file tab (the target) on its top-left edge, like a folder tab: the tab's left
 * edge is the panel's left edge, and its right side meets the panel top in one concave corner.
 * CSS: `--tab-join` (10px) is the concave radius.
 */
export const fileTabShape: ShapeKind = (ctx) => {
  const { width: W, height: H, radii, target } = ctx;
  if (!target) return rectShape(ctx);
  const [tl, tr, br, bl] = radii;
  const top = target.y + target.height;
  const x1 = target.x + target.width;
  const join = ctx.length('--tab-join', 10);
  const rTab = Math.min(target.radius || tl, target.width / 2, top);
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

/**
 * Selected rows fused into one surface: the group shape over the rows' pads (the targets), so
 * touching neighbours share one outline and split again when a row between them goes. Pads a
 * spring has shrunk to nothing are left out, and with none left nothing is drawn.
 */
export const fusedRowsShape: ShapeKind = (ctx) => {
  const targets = ctx.targets.filter((box) => box.width >= 1 && box.height >= 1);
  return targets.length ? groupShape({ ...ctx, targets }) : [];
};
