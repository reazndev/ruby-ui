import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  ViewEncapsulation,
} from '@angular/core';

import { lineMarks } from '../charts/paths';
import { bounds, finite } from '../charts/scale';
import { nonZeroOr } from '../foundations/numeric';

// The drawing box: 100 × 32 units, with room for the stroke at the top and bottom.
const W = 100;
const H = 32;
const PAD = 3;

let uid = 0;

/**
 * A tiny inline trend chart: a smooth line over a soft fill that fades to nothing, ending in a dot.
 * It takes the color of its text (`currentColor`) and the size of its
 * box (96 × 28 by default). It draws in on first render; when the values change, the line eases
 * into its new shape and the dot moves with it, at the global motion speed. Browsers that cannot
 * animate a path (Safari) show the new shape at once.
 *
 *   <ruby-sparkline [values]="daily" aria-label="Tokens per day, up 12%" />
 */
@Component({
  selector: 'ruby-sparkline',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ruby-sparkline', role: 'img', '[attr.data-tone]': 'tone()' },
  template: `
    <svg
      [attr.viewBox]="'0 0 ' + w + ' ' + h"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient
          [attr.id]="fillId"
          x1="0"
          y1="0"
          x2="0"
          y2="1"
        >
          <stop
            offset="0"
            stop-color="currentColor"
            stop-opacity=".22"
          />
          <stop
            offset="1"
            stop-color="currentColor"
            stop-opacity="0"
          />
        </linearGradient>
      </defs>
      <path
        class="ruby-spark-area"
        [attr.d]="marks().area"
        [style.d]="cssPath(marks().area)"
        [attr.fill]="'url(#' + fillId + ')'"
      />
      <path
        class="ruby-spark-line"
        [attr.d]="marks().line"
        [style.d]="cssPath(marks().line)"
      />
    </svg>
    @if (end(); as e) {
      <span
        class="ruby-spark-dot"
        [style.left.%]="e.x"
        [style.top.%]="e.y"
      ></span>
    }
  `,
  styleUrl: './sparkline.scss',
})
export class RubySparkline {
  readonly values = input.required<ReadonlyArray<number | null>>();
  readonly tone = input<'accent' | 'neutral'>('accent');

  protected readonly w = W;
  protected readonly h = H;
  protected readonly fillId = `ruby-spark-${++uid}`;

  private readonly points = computed(() => {
    const v = this.values();
    const [min, max] = bounds(v);
    const span = nonZeroOr(max - min, 1);
    return v.map(
      (n, i) =>
        [
          v.length > 1 ? (i / (v.length - 1)) * W : W / 2,
          finite(n) ? H - PAD - ((n - min) / span) * (H - 2 * PAD) : NaN,
        ] as const,
    );
  });

  protected readonly marks = computed(() => lineMarks(this.points(), H));

  protected readonly end = computed(() => {
    const last = this.marks().end;
    return last ? { x: (last[0] / W) * 100, y: (last[1] / H) * 100 } : null;
  });

  /** The path as a CSS `d` value: unlike the attribute, it transitions between shapes. */
  protected cssPath(d: string): string {
    return d !== '' ? `path("${d}")` : 'none';
  }
}
