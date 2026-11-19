import { ChangeDetectionStrategy, Component, ViewEncapsulation, computed, input } from '@angular/core';

/**
 * - `line`: a smooth line that draws in, ending in a dot.
 * - `area`: the same line over a soft fill that fades to nothing.
 * - `bars`: one rounded bar per value, growing from the baseline in sequence.
 */
export type RuSparklineLook = 'line' | 'area' | 'bars';

// The drawing box: 100 × 32 units, with room for the stroke at the top and bottom.
const W = 100;
const H = 32;
const PAD = 3;

let uid = 0;

/** Smooth path through the points: Catmull-Rom turned into cubic Béziers, softened so it never loops. */
function smoothPath(points: readonly (readonly [number, number])[]): string {
  if (points.length < 2) return '';
  const k = 0.18;
  return points
    .map(([x, y], i) => {
      if (i === 0) return `M${x},${y}`;
      const [x0, y0] = points[i - 2] ?? points[i - 1];
      const [x1, y1] = points[i - 1];
      const [x3, y3] = points[i + 1] ?? [x, y];
      return `C${x1 + (x - x0) * k},${y1 + (y - y0) * k} ${x - (x3 - x1) * k},${y - (y3 - y1) * k} ${x},${y}`;
    })
    .join('');
}

/**
 * A tiny inline trend chart. It takes the color of its text (`currentColor`) and the size of its
 * box (96 × 28 by default). It draws in on first render and when the values change, at the global
 * motion speed.
 *
 *   <ru-sparkline [values]="daily" aria-label="Tokens per day, up 12%" />
 */
@Component({
  selector: 'ru-sparkline',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ru-sparkline', role: 'img', '[attr.data-look]': 'look()' },
  template: `
    @for (run of [values()]; track run) {
      <svg [attr.viewBox]="'0 0 ' + w + ' ' + h" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        @if (look() === 'bars') {
          @for (bar of bars(); track $index) {
            <rect class="ru-spark-bar" [attr.x]="bar.x" [attr.y]="bar.y" [attr.width]="bar.w" [attr.height]="bar.h" [style.--i]="$index" />
          }
        } @else {
          @if (look() === 'area') {
            <defs>
              <linearGradient [attr.id]="fillId" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stop-color="currentColor" stop-opacity=".22" />
                <stop offset="1" stop-color="currentColor" stop-opacity="0" />
              </linearGradient>
            </defs>
            <path class="ru-spark-area" [attr.d]="area()" [attr.fill]="'url(#' + fillId + ')'" />
          }
          <path class="ru-spark-line" pathLength="1" [attr.d]="line()" />
        }
      </svg>
      @if (look() !== 'bars' && end(); as e) {
        <span class="ru-spark-dot" [style.left.%]="e.x" [style.top.%]="e.y"></span>
      }
    }
  `,
  styleUrl: './sparkline.scss',
})
export class RuSparkline {
  readonly values = input.required<readonly number[]>();
  readonly look = input<RuSparklineLook>('line');

  protected readonly w = W;
  protected readonly h = H;
  protected readonly fillId = `ru-spark-${++uid}`;

  private readonly points = computed(() => {
    const v = this.values();
    const min = Math.min(...v);
    const span = Math.max(...v) - min || 1;
    return v.map((n, i) => [v.length > 1 ? (i / (v.length - 1)) * W : W / 2, H - PAD - ((n - min) / span) * (H - 2 * PAD)] as const);
  });

  protected readonly line = computed(() => smoothPath(this.points()));
  protected readonly area = computed(() => (this.points().length > 1 ? `${this.line()}L${W},${H}L0,${H}Z` : ''));

  protected readonly end = computed(() => {
    const last = this.points().at(-1);
    return last ? { x: (last[0] / W) * 100, y: (last[1] / H) * 100 } : null;
  });

  protected readonly bars = computed(() => {
    const v = this.values();
    const max = Math.max(...v, 0) || 1;
    const slot = W / v.length;
    const w = Math.max(1, slot * 0.62);
    return v.map((n, i) => {
      const h = Math.max(1.5, (Math.max(n, 0) / max) * (H - 1));
      return { x: i * slot + (slot - w) / 2, y: H - h, w, h };
    });
  });
}
