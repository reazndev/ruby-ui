import { afterRenderEffect } from '@angular/core';
import { injectOverlay } from 'ng-primitives/portal';

import { type Point } from '../foundations/shape/geometry';
import { rectShape, type ShapeKind } from '../foundations/shape/kinds';
import { type RubyShape } from '../foundations/shape/shape';

type Side = 'top' | 'right' | 'bottom' | 'left';

/**
 * The marker sits on the edge nearest the trigger. A single rounded peak between two
 * concave shoulders keeps the curve continuous across the middle.
 */
export const arrowShape: ShapeKind = (ctx) => {
  const { width: W, height: H, radii, target } = ctx;
  if (!target) {
    return rectShape(ctx);
  }
  const cx = target.x + target.width / 2;
  const cy = target.y + target.height / 2;
  const side = (
    [
      ['top', Math.abs(cy)],
      ['bottom', Math.abs(H - cy)],
      ['left', Math.abs(cx)],
      ['right', Math.abs(W - cx)],
    ] as const
  ).reduce((a, b) => (b[1] < a[1] ? b : a))[0];

  const half = ctx.length('--arrow-w', 24) / 2;
  const h = ctx.length('--arrow-h', 8);
  const join = ctx.length('--arrow-join', 14);
  const tip = ctx.length('--arrow-tip', 8);
  const [tl, tr, br, bl] = radii;
  // Reserve the shoulders' reach along the edge, including the smoothing on each curve.
  const reach = half + join * (1 + ctx.smooth) * Math.tan(Math.atan2(h, half) / 2);
  const along = (c: number, len: number, r0: number, r1: number) => {
    const lo = r0 + reach;
    const hi = len - r1 - reach;
    return lo <= hi ? Math.min(Math.max(c, lo), hi) : len / 2;
  };

  // Each side lists its bump points between that side's two corners, clockwise.
  const bump: Record<Side, () => { points: Point[]; radii: number[] }> = {
    top: () => {
      const x = along(cx, W, tl, tr);
      return {
        points: [
          [0, 0],
          [x - half, 0],
          [x, -h],
          [x + half, 0],
          [W, 0],
          [W, H],
          [0, H],
        ],
        radii: [tl, join, tip, join, tr, br, bl],
      };
    },
    right: () => {
      const y = along(cy, H, tr, br);
      return {
        points: [
          [0, 0],
          [W, 0],
          [W, y - half],
          [W + h, y],
          [W, y + half],
          [W, H],
          [0, H],
        ],
        radii: [tl, tr, join, tip, join, br, bl],
      };
    },
    bottom: () => {
      const x = along(cx, W, bl, br);
      return {
        points: [
          [0, 0],
          [W, 0],
          [W, H],
          [x + half, H],
          [x, H + h],
          [x - half, H],
          [0, H],
        ],
        radii: [tl, tr, br, join, tip, join, bl],
      };
    },
    left: () => {
      const y = along(cy, H, tl, bl);
      return {
        points: [
          [0, 0],
          [W, 0],
          [W, H],
          [0, H],
          [0, y + half],
          [-h, y],
          [0, y - half],
        ],
        radii: [tl, tr, br, bl, join, tip, join],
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
