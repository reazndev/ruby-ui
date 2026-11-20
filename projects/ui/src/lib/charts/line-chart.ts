import { ChangeDetectionStrategy, Component, ViewEncapsulation, computed, forwardRef, input, signal } from '@angular/core';
import { RuCartesianChart, RuChartBase, chartColor } from './chart';
import { RuChartFrame } from './frame';
import { areaPath, linePath } from './paths';
import { textWidth } from './scale';

/**
 * - `quiet`: smooth 2px lines, an end dot and the last value beside it; nothing else.
 * - `glow`: smooth lines over a fading wash, the first series with a soft glow.
 * - `step`: flat runs with a dot on every point (when the points have room).
 */
export type RuLineChartLook = 'quiet' | 'glow' | 'step';

let uid = 0;

/**
 * A line chart for trends over time. Labels are categories or Dates (a time axis). Hover or arrow
 * keys move a crosshair that snaps to the nearest point; the legend toggles series.
 *
 *   <ru-line-chart [labels]="days" [series]="[{ name: 'Requests', values: requests }]" aria-label="Requests per day" />
 */
@Component({
  selector: 'ru-line-chart',
  imports: [RuChartFrame],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [{ provide: RuChartBase, useExisting: forwardRef(() => RuLineChart) }],
  host: { class: 'ru-chart', '[attr.data-look]': 'look()', '[attr.data-mini]': 'mini() || null' },
  template: `
    <ru-chart-frame>
      <svg:g ruChartMarks class="ru-chart-marks" [attr.clip-path]="'url(#' + id + '-clip)'">
        <svg:defs>
          <svg:clipPath [attr.id]="id + '-clip'">
            <svg:rect x="0" y="0" [attr.width]="revealWidth()" [attr.height]="size().h" />
          </svg:clipPath>
          @if (look() === 'glow') {
            @for (s of marks(); track s.name) {
              <svg:linearGradient [attr.id]="id + '-wash-' + s.slot" x1="0" y1="0" x2="0" y2="1">
                <svg:stop offset="0" [style.stop-color]="s.color" stop-opacity="0.2" />
                <svg:stop offset="1" [style.stop-color]="s.color" stop-opacity="0" />
              </svg:linearGradient>
            }
            <svg:filter [attr.id]="id + '-glow'" x="-10%" y="-40%" width="120%" height="180%">
              <svg:feGaussianBlur stdDeviation="5" />
            </svg:filter>
          }
        </svg:defs>
        @for (s of marks(); track s.name) {
          <svg:g class="ru-chart-series" [style.--c]="s.color" [style.opacity]="s.alpha">
            @if (s.area) {
              <svg:path class="ru-chart-wash" [attr.d]="s.area" [attr.fill]="'url(#' + id + '-wash-' + s.slot + ')'" />
            }
            @if (s.glow) {
              <svg:path class="ru-chart-glow" [attr.d]="s.line" [attr.filter]="'url(#' + id + '-glow)'" />
            }
            <svg:path class="ru-chart-line" [attr.d]="s.line" />
            @for (d of s.dots; track $index) {
              <svg:circle class="ru-chart-dot" [attr.cx]="d[0]" [attr.cy]="d[1]" r="4" />
            }
          </svg:g>
        }
        @for (l of endLabels(); track l.name) {
          <svg:text class="ru-chart-end-label" [attr.x]="l.x" [attr.y]="l.y" dy=".34em">{{ l.text }}</svg:text>
        }
      </svg:g>
      <ng-content />
    </ru-chart-frame>
  `,
})
export class RuLineChart extends RuCartesianChart {
  readonly look = input<RuLineChartLook>('quiet');

  readonly kind = 'Line chart';
  readonly key = 'line';
  readonly hover = 'x';
  readonly skeleton = 'line';
  protected readonly grow = false;
  protected readonly banded = false;
  readonly stacked = signal(false);
  protected readonly id = `ru-line-${++uid}`;

  private readonly labelsShown = computed(() => this.look() === 'quiet' && !this.mini());

  protected override endRoom(): number {
    if (!this.labelsShown()) return this.mini() ? 4 : 0;
    const fmt = this.fmt();
    return 12 + Math.max(0, ...this.series().map((s) => textWidth(fmt(s.values.at(-1) ?? 0))));
  }

  protected readonly revealWidth = computed(() => {
    const r = this.frame().reveal;
    const p = this.plot();
    return r >= 1 ? this.size().w : p.x + p.w * r + 6;
  });

  protected readonly marks = computed(() => {
    const look = this.look();
    const curve = look === 'step' ? 'step' : 'smooth';
    const p = this.plot();
    const n = this.labels().length;
    const roomy = n > 1 && p.w / (n - 1) >= 14;
    const firstShown = this.visible().indexOf(true);
    return this.lines().map((l, k) => ({
      name: l.name,
      slot: l.slot,
      color: chartColor(l.slot),
      alpha: l.alpha,
      line: linePath(l.top, curve),
      area: look === 'glow' ? areaPath(l.top, l.bottom, curve) : '',
      glow: look === 'glow' && k === firstShown,
      dots: look === 'step' && roomy && !this.mini() ? l.top : l.top.slice(-1),
    }));
  });

  /** The last value beside each line end; a label that would crowd a higher one is dropped. */
  protected readonly endLabels = computed(() => {
    if (!this.labelsShown()) return [];
    const fmt = this.fmt();
    const vis = this.visible();
    const ends = this.lines()
      .map((l, k) => ({ name: l.name, x: (l.top.at(-1)?.[0] ?? 0) + 10, y: l.top.at(-1)?.[1] ?? 0, text: fmt(this.series()[k].values.at(-1) ?? 0) }))
      .filter((_, k) => vis[k])
      .sort((a, b) => a.y - b.y);
    return ends.reduce<typeof ends>((kept, e) => (kept.length && e.y - kept.at(-1)!.y < 14 ? kept : [...kept, e]), []);
  });
}
