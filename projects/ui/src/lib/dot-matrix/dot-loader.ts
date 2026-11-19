import { ChangeDetectionStrategy, Component, computed, input, numberAttribute } from '@angular/core';
import { DotLoop, DotShape } from './dot-engine';
import { DotFrame, dotHash } from './dot-frame';
import { cellMask, discMask, ringCells, snakeCells } from './dot-geometry';
import { RuDotMatrix } from './dot-matrix';

const TAU = Math.PI * 2;
const wrap = (v: number, n: number) => ((v % n) + n) % n;
const smooth = (t: number) => t * t * (3 - 2 * t);

/** Lights the cells of a path behind a moving head, with a tail that fades out. */
function trail(cells: { x: number; y: number }[], head: number, tail: number, out: DotFrame, color = 0): void {
  cells.forEach((cell, k) => {
    const behind = wrap(head - k, cells.length);
    if (behind < tail) out.set(cell.x, cell.y, (1 - behind / tail) ** 1.6, color);
  });
}

/** Loader animations. Times are in seconds at speed ×1. */
export const DOT_LOOPS = {
  /** One dot circling a ring with a fading tail. */
  orbit: (size = 7): DotLoop => {
    const ring = ringCells(size);
    return { cols: size, rows: size, mask: cellMask(ring), still: 0.3, frame: (t, out) => trail(ring, (t / 0.9) * ring.length, ring.length * 0.5, out) };
  },

  /** A column sweeping back and forth, each row a beat behind the one above. */
  scan: (cols = 11, rows = 5): DotLoop => ({
    cols,
    rows,
    still: 0.45,
    frame: (t, out) => {
      for (let y = 0; y < rows; y++) {
        const p = wrap((t - y * 0.035) / 1.5, 1);
        const pos = (cols - 1) * smooth(p < 0.5 ? p * 2 : 2 - p * 2);
        const dir = p < 0.5 ? 1 : -1;
        for (let x = 0; x < cols; x++) {
          const behind = (pos - x) * dir;
          if (behind > -0.6) out.set(x, y, behind < 0.4 ? 1 : Math.max(0, 1 - (behind - 0.4) / 4) ** 2);
        }
      }
    },
  }),

  /** Rings breathing outward from the centre. */
  pulse: (size = 7): DotLoop => {
    const c = (size - 1) / 2;
    return {
      cols: size,
      rows: size,
      mask: discMask(size),
      still: 0.5,
      frame: (t, out) => {
        for (let y = 0; y < size; y++) {
          for (let x = 0; x < size; x++) {
            const d = Math.hypot(x - c, y - c);
            if (d > c + 0.5) continue;
            const phase = t / 1.6 - (d / c) * 0.4;
            out.set(x, y, (0.5 - 0.5 * Math.cos(TAU * phase)) ** 1.5);
          }
        }
      },
    };
  },

  /** A snake crawling a closed path through every cell. */
  snake: (size = 6): DotLoop => {
    const path = snakeCells(size, size);
    return { cols: size, rows: size, still: 0.6, frame: (t, out) => trail(path, t * 16, 10, out) };
  },

  /** Drops falling at their own speed; bright heads, ruby tails. */
  rain: (cols = 9, rows = 9): DotLoop => ({
    cols,
    rows,
    still: 1.3,
    frame: (t, out) => {
      for (let x = 0; x < cols; x++) {
        const speed = 7 + dotHash(x, 1) * 7;
        const len = 3 + Math.round(dotHash(x, 2) * 3);
        const period = rows + len + Math.round(dotHash(x, 3) * 6);
        const head = wrap(t * speed + dotHash(x, 4) * period, period);
        for (let y = 0; y < rows; y++) {
          const behind = head - y;
          if (behind >= 0 && behind < 1) out.set(x, y, 1, 3);
          else if (behind >= 1 && behind < len) out.set(x, y, (1 - (behind - 1) / len) ** 1.5, 0);
        }
      }
    },
  }),
} as const;

export type DotLoaderVariant = keyof typeof DOT_LOOPS;

/** A waiting state drawn in dots. At Instant speed it holds a still frame of the animation. */
@Component({
  selector: 'ru-dot-loader',
  imports: [RuDotMatrix],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-dot-matrix [cols]="loop().cols" [rows]="loop().rows" [dot]="dot()" [gap]="gap()" [shape]="shape()" [loop]="loop()" />
  `,
  host: { role: 'status', '[attr.aria-label]': 'label()', style: 'display: inline-flex' },
})
export class RuDotLoader {
  readonly variant = input<DotLoaderVariant>('orbit');
  readonly dot = input(6, { transform: numberAttribute });
  readonly gap = input<number | undefined>(undefined);
  readonly shape = input<DotShape>('round');
  readonly label = input('Loading');

  protected readonly loop = computed(() => DOT_LOOPS[this.variant()]());
}
