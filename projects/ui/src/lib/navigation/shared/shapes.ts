import { ShapeKind, rectShape } from '../../foundations/shape/kinds';

/**
 * A panel on the right with a bump on its left edge where the active item (the target) sits:
 * the sidebar item melts into the content panel. The panel starts at the target's right edge.
 * CSS: `--tab-join` (10px) is the concave radius where the bump meets the panel.
 */
export const sideTabsShape: ShapeKind = (ctx) => {
  const { width: W, height: H, radii, target } = ctx;
  if (!target) return null;
  const [tl, tr, br, bl] = radii;
  const left = target.x + target.width;
  const y0 = target.y;
  const y1 = target.y + target.height;
  if (left >= W - tl - tr || y1 > H) return rectShape(ctx);
  const join = ctx.length('--tab-join', 10);
  const r = Math.min(target.radius || join, target.height / 2);
  return {
    points: [
      [left, 0],
      [W, 0],
      [W, H],
      [left, H],
      [left, y1],
      [target.x, y1],
      [target.x, y0],
      [left, y0],
    ],
    radii: [tl, tr, br, bl, join, r, r, join],
  };
};
