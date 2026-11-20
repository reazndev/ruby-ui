import { ChangeDetectionStrategy, Component, computed, inject, input, numberAttribute } from '@angular/core';
import { RuMotion } from '../foundations/motion/motion';
import { DOT_LOOPS, RuDotMatrix } from '../dot-matrix';
import { ringCells } from '../dot-matrix/dot-geometry';

/**
 * - `arc`: a quarter arc that runs around a faint track and stretches as it goes.
 * - `orbit`: three round dots chasing each other around the circle, easing in and out.
 * - `matrix`: one lit dot circling a ring of dot-matrix wells, with a fading tail.
 */
export type RuSpinnerVariant = 'arc' | 'orbit' | 'matrix';

const RING = 5;
const ringSet = new Set(ringCells(RING).map(({ x, y }) => `${x},${y}`));
const ringMask = (x: number, y: number) => ringSet.has(`${x},${y}`);

/** Eight dots on a circle with falling opacity: the still form every variant takes at Instant. */
const STILL_DOTS = Array.from({ length: 8 }, (_, i) => {
  const a = (i / 8) * Math.PI * 2;
  return { x: 12 + Math.sin(a) * 8.5, y: 12 - Math.cos(a) * 8.5, o: 1 - i * 0.11 };
});

/**
 * A small loading indicator for buttons, fields and toasts, drawn in `currentColor`.
 * At Instant it shows still dots instead of moving.
 *
 *   <ru-spinner />
 *   <ru-spinner variant="orbit" [size]="20" label="Saving" />
 */
@Component({
  selector: 'ru-spinner',
  imports: [RuDotMatrix],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (variant() === 'matrix') {
      <ru-dot-matrix [cols]="ring" [rows]="ring" [dot]="dot()" [gap]="dot() / 2" [mask]="mask" [loop]="loop" />
    } @else if (motion.instant()) {
      <svg viewBox="0 0 24 24" aria-hidden="true">
        @for (d of still; track $index) {
          <circle [attr.cx]="d.x" [attr.cy]="d.y" r="1.9" [attr.opacity]="d.o" />
        }
      </svg>
    } @else if (variant() === 'orbit') {
      <svg viewBox="0 0 24 24" aria-hidden="true">
        @for (r of [2.6, 2.2, 1.8]; track $index) {
          <g class="orbit" [style.--i]="$index"><circle cx="12" cy="3.4" [attr.r]="r" /></g>
        }
      </svg>
    } @else {
      <svg viewBox="0 0 24 24" aria-hidden="true" class="arc">
        <circle class="track" cx="12" cy="12" r="9" />
        <circle class="head" cx="12" cy="12" r="9" pathLength="100" />
      </svg>
    }
  `,
  styles: `
    :host {
      display: inline-grid;
      place-items: center;
      flex: none;
      width: var(--size);
      height: var(--size);
      vertical-align: middle;
      --dot-c0: currentColor;
    }
    svg { display: block; width: 100%; height: 100%; overflow: visible; fill: currentColor; }
    .orbit {
      transform-box: view-box;
      transform-origin: 12px 12px;
      animation: orbit calc(1.15s * var(--speed)) var(--ease-io) infinite;
      animation-delay: calc(var(--i) * -0.12s * var(--speed));
      opacity: calc(1 - var(--i) * 0.28);
    }
    @keyframes orbit { to { rotate: 1turn; } }
    .arc { fill: none; stroke: currentColor; stroke-width: 2.6; stroke-linecap: round; }
    .track { opacity: 0.16; }
    .head {
      transform-box: view-box;
      transform-origin: 12px 12px;
      stroke-dasharray: 26 100;
      animation:
        spin calc(0.75s * var(--speed)) linear infinite,
        stretch calc(1.5s * var(--speed)) var(--ease-io) infinite;
    }
    @keyframes spin { from { rotate: -90deg; } to { rotate: 270deg; } }
    @keyframes stretch { 50% { stroke-dasharray: 52 100; } }
  `,
  host: {
    role: 'status',
    '[attr.aria-label]': 'label()',
    '[style.--size.px]': 'size()',
  },
})
export class RuSpinner {
  readonly variant = input<RuSpinnerVariant>('arc');
  /** Width and height in px. */
  readonly size = input(16, { transform: numberAttribute });
  readonly label = input('Loading');

  protected readonly motion = inject(RuMotion);
  protected readonly still = STILL_DOTS;
  protected readonly ring = RING;
  protected readonly mask = ringMask;
  protected readonly loop = DOT_LOOPS.orbit(RING);
  /** Five dots and four half-dot gaps fill the size. */
  protected readonly dot = computed(() => Math.max(1.5, this.size() / 7));
}
