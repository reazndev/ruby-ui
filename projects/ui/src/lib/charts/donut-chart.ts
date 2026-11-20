import { ChangeDetectionStrategy, Component, ViewEncapsulation, computed, effect, forwardRef, input, signal, untracked } from '@angular/core';
import { RU_BOUNCE, RU_DURATION, springCurve } from '../foundations/motion/motion';
import { RuSlidingNumber } from '../effects/sliding-number';
import { ChartDot, ChartLegendItem, ChartRect, ChartTable, ChartTip, RuChartBase, chartColor } from './chart';
import { RuChartFrame } from './frame';
import { ChartPoint, arcPath } from './paths';
import { ChartTick, percentFormat } from './scale';
import { MatrixTween, easeOut } from './tween';

export interface RuChartSlice {
  readonly name: string;
  readonly value: number;
  /** Palette slot 1–8; defaults to the slice's position. */
  readonly slot?: number;
}

/**
 * - `ring`: a thin ring with round ends and air between slices; the total sits large in the middle.
 * - `segments`: a thick ring of rounded pill segments; the others fade back from the hovered one.
 * - `half`: a gauge-like half ring over its total.
 */
export type RuDonutLook = 'ring' | 'segments' | 'half';

const LOOKS: Record<RuDonutLook, { thickness: number; gap: number }> = {
  ring: { thickness: 8, gap: 6 },
  segments: { thickness: 22, gap: 4 },
  half: { thickness: 16, gap: 5 },
};
const TAU = Math.PI * 2;
const spring = springCurve(RU_BOUNCE.calm);

/**
 * A donut for a whole split into a few parts (six at most reads well). The centre shows the total,
 * or the hovered slice; the legend beside it lists each share and toggles slices.
 *
 *   <ru-donut-chart [slices]="byModel" label="Tokens" aria-label="Tokens by model" />
 */
@Component({
  selector: 'ru-donut-chart',
  imports: [RuChartFrame, RuSlidingNumber],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [{ provide: RuChartBase, useExisting: forwardRef(() => RuDonutChart) }],
  host: { class: 'ru-chart ru-donut', '[attr.data-look]': 'look()', '[attr.data-mini]': 'mini() || null' },
  template: `
    <ru-chart-frame>
      <svg:g ruChartMarks class="ru-chart-marks" [attr.data-hot]="active() !== null || null">
        @for (a of arcs(); track a.name) {
          <svg:path
            class="ru-donut-arc"
            [attr.d]="a.d"
            [attr.stroke-width]="ring().thickness"
            [attr.data-active]="a.active || null"
            [style.--c]="a.color"
          />
        }
      </svg:g>
      @if (!mini() && !empty()) {
        <div ruChartOverlay class="ru-donut-center" [style.left.px]="ring().cx" [style.top.px]="ring().cy" aria-hidden="true">
          <ru-sliding-number class="ru-donut-value" [value]="center().value" [format]="format()" />
          <span class="ru-donut-label">{{ center().label }}</span>
        </div>
      }
      <ng-content />
    </ru-chart-frame>
  `,
})
export class RuDonutChart extends RuChartBase {
  readonly slices = input.required<readonly RuChartSlice[]>();
  readonly look = input<RuDonutLook>('ring');
  /** What the total counts, under the centre value. */
  readonly label = input('Total');

  readonly kind = 'Donut chart';
  readonly key = 'box';
  readonly hover = 'none';
  readonly skeleton = 'ring';
  override readonly legendPlace = 'side';
  readonly horizontal = signal(false);
  readonly valueTicks = signal<readonly ChartTick[]>([]);
  readonly categoryTicks = signal<readonly ChartTick[]>([]);
  readonly cursor = signal<readonly ChartDot[]>([]);
  readonly band = signal<ChartRect | null>(null);

  private readonly slots = computed(() => this.slices().map((s, i) => s.slot ?? i + 1));
  readonly empty = computed(() => !this.slices().some((s) => s.value > 0));
  readonly plot = computed<ChartRect>(() => ({ x: 0, y: 0, w: this.size().w, h: this.size().h }));

  private readonly target = computed(() => {
    const hidden = this.hidden();
    return this.slices().map((s) => (hidden.has(s.name) ? 0 : Math.max(0, s.value)));
  });
  private readonly total = computed(() => this.target().reduce((n, v) => n + v, 0));

  private readonly values = new MatrixTween(spring);
  private readonly reveal = new MatrixTween(easeOut);
  private started = false;

  constructor() {
    super();
    effect(() => {
      const to = this.target();
      if (!this.seen()) return;
      untracked(() => {
        const now = performance.now();
        if (!this.started) {
          this.started = true;
          this.values.set([to], now, 0);
          this.reveal.set([[1]], now, this.motion.ms(RU_DURATION.morph * 2), { from: [[0]] });
        } else {
          this.values.set([to], now, this.motion.ms(RU_DURATION.morph));
        }
        this.play(Math.max(this.values.end, this.reveal.end));
      });
    });
  }

  /** Centre, radius and stroke of the ring for the current box. */
  protected readonly ring = computed(() => {
    const { w, h } = this.size();
    const { thickness: t0, gap } = LOOKS[this.look()];
    const thickness = this.mini() ? Math.max(3, Math.min(w, h) * 0.16) : t0;
    if (this.look() === 'half') {
      const r = Math.max(0, Math.min(w / 2 - thickness / 2 - 4, h - thickness / 2 - 8));
      return { cx: w / 2, cy: thickness / 2 + 4 + r, r, thickness, gap, start: -Math.PI / 2, span: Math.PI };
    }
    const r = Math.max(0, Math.min(w, h) / 2 - thickness / 2 - 4);
    return { cx: w / 2, cy: h / 2, r, thickness, gap, start: 0, span: TAU };
  });

  /** Start and end angle of each slice, as drawn now. */
  private readonly angles = computed(() => {
    const now = this.clock();
    const values = this.values.at(now)[0] ?? [];
    const reveal = this.reveal.at(now)[0]?.[0] ?? 0;
    const { start, span } = this.ring();
    const sum = values.reduce((n, v) => n + v, 0) || 1;
    let a = start;
    return values.map((v) => {
      const a0 = a;
      a += (v / sum) * span * reveal;
      return [a0, a] as const;
    });
  });

  protected readonly arcs = computed(() => {
    const { cx, cy, r, thickness, gap } = this.ring();
    // Round ends reach half the stroke past each end, so the gap is padded by the stroke.
    const pad = r > 0 ? (gap + thickness) / r / 2 : 0;
    const count = this.target().filter((v) => v > 0).length;
    const active = this.active();
    return this.angles().map(([a0, a1], i) => {
      const full = count === 1 && this.look() !== 'half';
      const [s, e] = full ? [a0, a1] : [a0 + pad, a1 - pad];
      // A slice too thin for its round ends is drawn as a dot at its middle.
      const d = a1 - a0 < 1e-3 ? '' : e > s ? arcPath(cx, cy, r, s, e) : arcPath(cx, cy, r, (a0 + a1) / 2, (a0 + a1) / 2 + 1e-3);
      return { name: this.slices()[i].name, d, color: chartColor(this.slots()[i]), active: active === i };
    });
  });

  protected readonly center = computed(() => {
    const i = this.active();
    const slice = i === null ? null : this.slices()[i];
    return slice ? { value: slice.value, label: slice.name } : { value: this.total(), label: this.label() };
  });

  readonly anchors = computed<readonly ChartPoint[]>(() => {
    const { cx, cy, r } = this.ring();
    return this.angles().map(([a0, a1]) => {
      const m = (a0 + a1) / 2;
      return [cx + r * Math.sin(m), cy - r * Math.cos(m)];
    });
  });

  private share(v: number): string {
    return percentFormat((v / (this.total() || 1)) * 100);
  }

  readonly legend = computed<readonly ChartLegendItem[]>(() => {
    if (this.mini()) return [];
    const hidden = this.hidden();
    return this.slices().map((s, i) => ({
      name: s.name,
      slot: this.slots()[i],
      hidden: hidden.has(s.name),
      value: hidden.has(s.name) ? '' : this.share(s.value),
    }));
  });

  readonly table = computed<ChartTable>(() => ({
    head: ['', 'Value', 'Share'],
    rows: this.slices().map((s) => [s.name, this.fmt()(s.value), this.share(s.value)]),
  }));

  readonly summary = computed(() =>
    this.empty()
      ? `${this.kind}, no data.`
      : `${this.kind}, ${this.label()} ${this.fmt()(this.total())}. ${this.slices()
          .map((s) => `${s.name} ${this.share(s.value)}`)
          .join(', ')}.`,
  );

  tip(i: number): ChartTip {
    const s = this.slices()[i];
    return { title: s?.name ?? '', rows: s ? [{ name: this.share(s.value), value: this.fmt()(s.value), slot: this.slots()[i] }] : [] };
  }

  /** The slice at the pointer's angle around the centre, wherever the pointer is. */
  pick(x: number, y: number): number | null {
    const spans = this.angles();
    if (!spans.length) return null;
    const { cx, cy, start, span } = this.ring();
    let a = Math.atan2(x - cx, cy - y);
    if (span === TAU) a = (a + TAU) % TAU;
    a = Math.min(Math.max(a, start), start + span);
    const dist = ([a0, a1]: readonly [number, number]) => (a >= a0 && a <= a1 ? 0 : Math.min(Math.abs(a - a0), Math.abs(a - a1)));
    return spans.reduce((best, s, i) => (s[1] > s[0] && dist(s) < dist(spans[best]) ? i : best), spans.findIndex((s) => s[1] > s[0]));
  }
}
