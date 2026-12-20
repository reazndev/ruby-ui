import { ChangeDetectionStrategy, Component, inject, input, numberAttribute } from '@angular/core';

import { RubyMotion } from '../foundations/motion/motion';
import { injectLabelOr } from '../services/labels';

/** Eight dots on a circle with falling opacity: the still form it takes at Instant. */
const STILL_DOTS = Array.from({ length: 8 }, (_, i) => {
  const a = (i / 8) * Math.PI * 2;
  return { x: 12 + Math.sin(a) * 8.5, y: 12 - Math.cos(a) * 8.5, o: 1 - i * 0.11 };
});

/**
 * A small loading indicator for buttons, fields and toasts, drawn in `currentColor`: a quarter arc
 * that runs around a faint track and stretches as it goes. At Instant it shows still dots instead.
 *
 *   <ruby-spinner />
 *   <ruby-spinner [size]="20" label="Saving" />
 */
@Component({
  selector: 'ruby-spinner',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (motion.instant()) {
      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        @for (d of still; track $index) {
          <circle
            [attr.cx]="d.x"
            [attr.cy]="d.y"
            r="1.9"
            [attr.opacity]="d.o"
          />
        }
      </svg>
    } @else {
      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
        class="arc"
      >
        <circle
          class="track"
          cx="12"
          cy="12"
          r="9"
        />
        <circle
          class="head"
          cx="12"
          cy="12"
          r="9"
          pathLength="100"
        />
      </svg>
    }
  `,
  styles: `
    :host {
      display: inline-grid;
      place-items: center;
      flex: none;
      /* Public knob (docs/restyling.md): --ruby-spinner-size, which wins over the size input. */
      width: var(--ruby-spinner-size, var(--size));
      height: var(--ruby-spinner-size, var(--size));
      vertical-align: middle;
    }
    svg {
      display: block;
      width: 100%;
      height: 100%;
      overflow: visible;
      fill: currentColor;
    }
    .arc {
      fill: none;
      stroke: currentColor;
      stroke-width: 2.6;
      stroke-linecap: round;
    }
    .track {
      opacity: 0.16;
    }
    .head {
      transform-box: view-box;
      transform-origin: 12px 12px;
      stroke-dasharray: 26 100;
      animation:
        spin calc(0.75s * var(--speed)) linear infinite,
        stretch calc(1.5s * var(--speed)) var(--ease-io) infinite;
    }
    @keyframes spin {
      from {
        rotate: -90deg;
      }
      to {
        rotate: 270deg;
      }
    }
    @keyframes stretch {
      50% {
        stroke-dasharray: 52 100;
      }
    }
  `,
  host: {
    role: 'status',
    '[attr.aria-label]': 'label()',
    '[style.--size.px]': 'size()',
  },
})
export class RubySpinner {
  /** Width and height in px. */
  readonly size = input(16, { transform: numberAttribute });
  readonly labelOverride = input<string>(undefined, { alias: 'label' });
  readonly label = injectLabelOr(this.labelOverride, 'loading');

  protected readonly motion = inject(RubyMotion);
  protected readonly still = STILL_DOTS;
}
