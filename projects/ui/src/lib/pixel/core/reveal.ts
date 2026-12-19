/*
 * Cell-by-cell transitions between the clean picture and an effect. Framework-free.
 *
 * A front sweeps over a grid of cells and flips each cell it passes to the target state. With an
 * origin (where the pointer entered or left) the front grows outward from that point, roughened
 * by a threshold map so its edge stays pixelated; without one it is a plain dither dissolve.
 * Cells keep their state, so reversing mid-way starts a new front from the new origin with no jump.
 */
import { thresholdAt, type ThresholdMap } from './noise';
import { type PixelFrame, type PointerEventInfo } from './surface';
import { RUBY_EASE } from '../../foundations/motion/easing';
import { RUBY_DURATION } from '../../foundations/motion/motion';

/**
 * When an effect shows. `none`: always. `view`: comes in over the clean picture the first time it
 * scrolls into view. `hover`: the pointer wipes it away from where it enters, and back from where
 * it leaves. `scroll`: clean at the middle of the viewport, effect toward the edges.
 */
export type PixelTrigger = 'none' | 'view' | 'hover' | 'scroll';

/** For the `scroll` trigger: 0 with the host centred in the viewport, 1 toward the edges. */
export function edgeAmount(frame: PixelFrame): number {
  const centre = (frame.viewTop + frame.height / 2) / frame.viewHeight;
  return Math.min(1, Math.max(0, Math.abs(centre - 0.5) * 2.4 - 0.15));
}

export type Ease = (t: number) => number;

/** Parses `cubic-bezier(a, b, c, d)` into an easing function (Newton steps, then bisection). */
export function cubicBezier(css: string): Ease {
  const [x1, y1, x2, y2] = (css.match(/-?\d*\.?\d+/g) ?? []).map(Number);
  const curve = (a: number, b: number, t: number) =>
    3 * a * (1 - t) ** 2 * t + 3 * b * (1 - t) * t * t + t ** 3;
  const slope = (a: number, b: number, t: number) =>
    3 * a * (1 - t) ** 2 + 6 * (b - a) * (1 - t) * t + 3 * (1 - b) * t * t;
  return (x) => {
    if (x <= 0 || x >= 1) {
      return Math.min(1, Math.max(0, x));
    }
    let t = x;
    for (let i = 0; i < 6; i++) {
      const d = slope(x1, x2, t);
      if (Math.abs(d) < 1e-6) {
        break;
      }
      t -= (curve(x1, x2, t) - x) / d;
    }
    if (t < 0 || t > 1 || Math.abs(curve(x1, x2, t) - x) > 1e-4) {
      let lo = 0;
      let hi = 1;
      for (let i = 0; i < 24; i++) {
        t = (lo + hi) / 2;
        if (curve(x1, x2, t) < x) {
          lo = t;
        } else {
          hi = t;
        }
      }
    }
    return curve(y1, y2, t);
  };
}

export const easeOut = cubicBezier(RUBY_EASE.out);
export const easeInOut = cubicBezier(RUBY_EASE.io);

/** A cell position, in cells. */
export type CellPoint = readonly [x: number, y: number];

export class RevealMask {
  /** 1 where the effect shows, 0 where the clean picture shows. */
  readonly state: Uint8Array;
  private readonly keys: Float32Array;
  private target: 0 | 1;
  private elapsed = 0;
  private duration = 0;
  private sweeping = false;

  constructor(
    readonly cols: number,
    readonly rows: number,
    private readonly noise: ThresholdMap,
    initial: 0 | 1,
  ) {
    this.state = new Uint8Array(cols * rows).fill(initial);
    this.keys = new Float32Array(cols * rows);
    this.target = initial;
  }

  get busy(): boolean {
    return this.sweeping;
  }

  /** Starts a front toward `target` from `origin` (or a dissolve). Duration 0 flips at once. */
  go(target: 0 | 1, origin: CellPoint | null, duration: number): void {
    this.target = target;
    this.computeKeys(origin);
    this.elapsed = 0;
    this.duration = duration;
    this.sweeping = true;
    this.step(0);
  }

  /** Advances the front by `dt` ms. Returns true while it is still moving. */
  step(dt: number): boolean {
    if (!this.sweeping) {
      return false;
    }
    this.elapsed += dt;
    const t = this.duration > 0 ? Math.min(1, this.elapsed / this.duration) : 1;
    const front = t >= 1 ? 2 : easeOut(t);
    const { keys, state, target } = this;
    for (let i = 0; i < keys.length; i++) {
      if (keys[i] < front) {
        state[i] = target;
      }
    }
    this.sweeping = t < 1;
    return this.sweeping;
  }

  /**
   * The `hover` trigger: clears the effect outward from where the pointer enters and brings it back
   * from where it leaves. `cell` is the cell size in the event's device pixels; `speed` the motion factor.
   */
  wipe(e: PointerEventInfo, cell: number, speed: number): void {
    if (e.type === 'move') {
      return;
    }
    this.go(e.type === 'enter' ? 0 : 1, [e.x / cell, e.y / cell], speed * RUBY_DURATION.morph);
  }

  /** Stateless: the effect shows in cells whose key is below `amount` (for scroll scrubbing). */
  scrub(amount: number, origin: CellPoint | null): void {
    this.sweeping = false;
    this.computeKeys(origin);
    const { keys, state } = this;
    for (let i = 0; i < keys.length; i++) {
      state[i] = keys[i] < amount ? 1 : 0;
    }
  }

  private computeKeys(origin: CellPoint | null): void {
    const { cols, rows, keys, noise } = this;
    const reach = origin
      ? Math.max(
          Math.hypot(origin[0], origin[1]),
          Math.hypot(cols - origin[0], origin[1]),
          Math.hypot(origin[0], rows - origin[1]),
          Math.hypot(cols - origin[0], rows - origin[1]),
        )
      : 1;
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const n = thresholdAt(noise, x, y);
        keys[y * cols + x] = origin
          ? 0.74 * (Math.hypot(x - origin[0], y - origin[1]) / reach) + 0.26 * n
          : n;
      }
    }
  }
}
