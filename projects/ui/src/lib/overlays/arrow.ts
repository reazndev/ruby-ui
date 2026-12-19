import { DestroyRef, afterRenderEffect, inject } from '@angular/core';
import { injectOverlay } from 'ng-primitives/portal';
import { easeIo } from '../foundations/motion/easing';
import { Point, RubyShape, RubyShapeAnimator, ShapeContext, ShapeKind, rectShape } from '../foundations/shape';

type Side = 'top' | 'right' | 'bottom' | 'left';

export interface ArrowState {
  readonly side: Side;
  readonly center: number;
  readonly scale: number;
}

function marker(ctx: ShapeContext): ArrowState | null {
  const { width: W, height: H, target } = ctx;
  if (!target) return null;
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

  return { side, center: side === 'top' || side === 'bottom' ? cx : cy, scale: 1 };
}

/** A rounded bump on the edge nearest the marker that floating-ui places. */
export const arrowShape: ShapeKind = (ctx) => outline(ctx, marker(ctx));

function outline(ctx: ShapeContext, arrow: ArrowState | null) {
  if (!arrow || arrow.scale <= 0) return rectShape(ctx);
  const { width: W, height: H, radii } = ctx;
  const { side, center, scale } = arrow;
  const half = (ctx.length('--arrow-w', 18) * scale) / 2;
  const h = ctx.length('--arrow-h', 8) * scale;
  const join = ctx.length('--arrow-join', 4) * scale;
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
      const x = along(center, W, tl, tr);
      return {
        points: [[0, 0], [x - half, 0], [x - half, -h], [x + half, -h], [x + half, 0], [W, 0], [W, H], [0, H]],
        radii: [tl, join, tip, tip, join, tr, br, bl],
      };
    },
    right: () => {
      const y = along(center, H, tr, br);
      return {
        points: [[0, 0], [W, 0], [W, y - half], [W + h, y - half], [W + h, y + half], [W, y + half], [W, H], [0, H]],
        radii: [tl, tr, join, tip, tip, join, br, bl],
      };
    },
    bottom: () => {
      const x = along(center, W, bl, br);
      return {
        points: [[0, 0], [W, 0], [W, H], [x + half, H], [x + half, H + h], [x - half, H + h], [x - half, H], [0, H]],
        radii: [tl, tr, br, join, tip, tip, join, bl],
      };
    },
    left: () => {
      const y = along(center, H, tl, bl);
      return {
        points: [[0, 0], [W, 0], [W, H], [0, H], [0, y + half], [-h, y + half], [-h, y - half], [0, y - half]],
        radii: [tl, tr, br, bl, join, tip, tip, join],
      };
    },
  };
  return bump[side]();
}

export function arrowAt(from: ArrowState | null, to: ArrowState | null, time: number): ArrowState | null {
  if (from && to && from.side === to.side) {
    const progress = easeIo(time);
    return {
      side: from.side,
      center: from.center + (to.center - from.center) * progress,
      scale: from.scale + (to.scale - from.scale) * progress,
    };
  }
  // Change edges only while the bump is flush with the card.
  const arrow = time < 0.5 ? from : to;
  return arrow && { ...arrow, scale: arrow.scale * easeIo(Math.abs(2 * time - 1)) };
}

/** Keep the last painted arrow so a second glide can interrupt the first. */
export class GlideArrow {
  private readonly animator = inject(RubyShapeAnimator);
  private readonly destroy = inject(DestroyRef);
  private from: ArrowState | null = null;
  private time = 1;
  current: ArrowState | null = null;

  constructor(private readonly surface: () => RubyShape) {}

  readonly shape: ShapeKind = (ctx) => {
    const to = marker(ctx);
    this.current = this.time === 1 ? to : arrowAt(this.from, to, this.time);
    return outline(ctx, this.current);
  };

  start(from: ArrowState | null, motion: Animation, duration: number): void {
    this.from = from;
    const surface = this.surface();
    const stop = this.animator.drive(
      () => {
        const running = motion.playState === 'running' || motion.playState === 'paused';
        this.time = running ? Number(motion.currentTime) / duration : 1;
        return running;
      },
      () => [surface],
    );
    this.destroy.onDestroy(stop);
    surface.redraw();
  }
}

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
