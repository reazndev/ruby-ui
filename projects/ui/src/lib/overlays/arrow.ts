import { afterRenderEffect } from '@angular/core';
import { injectOverlay } from 'ng-primitives/portal';
import { Point, RubyShape, ShapeKind, rectShape } from '../foundations/shape';

type Side = 'top' | 'right' | 'bottom' | 'left';

/**
 * A float with a convex bump that points at its trigger: a short rounded nub joined to the edge by
 * two concave corners, so it melts into the surface instead of sitting on it like a triangle.
 *
 * The target is the arrow marker that floating-ui places (`ngp*Arrow`); its centre gives the
 * position along the edge and the nearest edge gives the side. The bump is drawn outside the
 * element's box, into the float's padding. CSS: `--arrow-w` (18px) base width, `--arrow-h` (8px)
 * height, `--arrow-join` (4px) concave radius.
 */
export const arrowShape: ShapeKind = (ctx) => {
  const { width: W, height: H, radii, target } = ctx;
  if (!target) return rectShape(ctx);
  const cx = target.x + target.width / 2;
  const cy = target.y + target.height / 2;
  const side = (
    [
      ['top', Math.abs(cy)],
      ['bottom', Math.abs(H - cy)],
      ['left', Math.abs(cx)],
      ['right', Math.abs(W - cx)],
    ] as const
  ).reduce((a, b) => (b[1] < a[1] ? b : a))[0] as Side;

  const half = ctx.length('--arrow-w', 18) / 2;
  const h = ctx.length('--arrow-h', 8);
  const join = ctx.length('--arrow-join', 4);
  // A 90° join and a 90° tip share the bump's height, so the tip gets what the join leaves.
  const tip = Math.max(0, Math.min(half, h - join));
  const [tl, tr, br, bl] = radii;
  // Keep the bump clear of the rounded corners; on a short side, only clear of the ends.
  const clamp = (c: number, lo: number, hi: number) => Math.min(Math.max(c, lo), hi);
  const along = (c: number, len: number, r0: number, r1: number) => {
    const lo = r0 + join + half;
    const hi = len - r1 - join - half;
    return lo <= hi ? clamp(c, lo, hi) : clamp(c, join + half, len - join - half);
  };

  // Each side lists its bump points between that side's two corners, clockwise.
  const bump: Record<Side, () => { points: Point[]; radii: number[] }> = {
    top: () => {
      const x = along(cx, W, tl, tr);
      return {
        points: [[0, 0], [x - half, 0], [x - half, -h], [x + half, -h], [x + half, 0], [W, 0], [W, H], [0, H]],
        radii: [tl, join, tip, tip, join, tr, br, bl],
      };
    },
    right: () => {
      const y = along(cy, H, tr, br);
      return {
        points: [[0, 0], [W, 0], [W, y - half], [W + h, y - half], [W + h, y + half], [W, y + half], [W, H], [0, H]],
        radii: [tl, tr, join, tip, tip, join, br, bl],
      };
    },
    bottom: () => {
      const x = along(cx, W, bl, br);
      return {
        points: [[0, 0], [W, 0], [W, H], [x + half, H], [x + half, H + h], [x - half, H + h], [x - half, H], [0, H]],
        radii: [tl, tr, br, join, tip, tip, join, bl],
      };
    },
    left: () => {
      const y = along(cy, H, tl, bl);
      return {
        points: [[0, 0], [W, 0], [W, H], [0, H], [0, y + half], [-h, y + half], [-h, y - half], [0, y - half]],
        radii: [tl, tr, br, bl, join, tip, tip, join],
      };
    },
  };
  return bump[side]();
};

/**
 * The shape only redraws on resize, so follow floating-ui's arrow and placement by hand. The
 * marker's inset is written after this effect runs, so draw on the next frame. Call it in the
 * constructor of a float that draws `arrowShape`.
 */
export function redrawOnArrowMove(shape: () => RubyShape): void {
  const overlay = injectOverlay();
  afterRenderEffect((onCleanup) => {
    overlay.arrowPosition();
    overlay.finalPlacement();
    const frame = requestAnimationFrame(() => shape().redraw());
    onCleanup(() => cancelAnimationFrame(frame));
  });
}
