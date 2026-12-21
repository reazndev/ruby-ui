import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  forwardRef,
  input,
  signal,
  untracked,
  ViewEncapsulation,
} from '@angular/core';

import {
  chartColor,
  type ChartDot,
  type ChartLegendItem,
  type ChartRect,
  type ChartTable,
  type ChartTip,
  RubyChartBase,
} from './chart';
import { RubyChartFrame } from './frame';
import { arcPath, type ChartPoint } from './paths';
import { type ChartTick, percentFormat } from './scale';
import { MatrixTween } from './tween';
import { RubySlidingNumber } from '../effects/sliding-number';
import { RubyAutoSkeleton } from '../feedback/auto-skeleton/auto-skeleton';
import { itemAt } from '../foundations/indexed';
import { easeOut } from '../foundations/motion/easing';
import { RUBY_DURATION } from '../foundations/motion/motion';
import { nonZeroOr } from '../foundations/numeric';
import { injectLabelOr } from '../services/labels';

export interface RubyChartSlice {
  readonly name: string;
  readonly value: number;
  /** Palette slot 1–8; defaults to the slice's position. */
  readonly slot?: number;
}

/** Ring stroke and the air between slices, in px. */
const THICKNESS = 8;
const GAP = 6;
const TAU = Math.PI * 2;

/**
 * A donut for a whole split into a few parts (six at most reads well): a thin ring with round
 * ends and air between slices. The centre shows the total, or the hovered slice while the others
 * fade back; the legend beside it lists each share and toggles slices.
 *
 *   <ruby-donut-chart [slices]="byModel" label="Tokens" aria-label="Tokens by model" />
 */
@Component({
  selector: 'ruby-donut-chart',
  imports: [RubyChartFrame, RubyAutoSkeleton, RubySlidingNumber],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [{ provide: RubyChartBase, useExisting: forwardRef(() => RubyDonutChart) }],
  host: { class: 'ruby-chart ruby-donut', '[attr.data-mini]': 'mini() || null' },
  template: `
    <ruby-chart-frame [rubySkeleton]="bones()">
      <svg:g
        rubyChartMarks
        class="ruby-chart-marks"
        [attr.data-hot]="marked() !== null || null"
      >
        @for (a of arcs(); track $index) {
          <svg:path
            class="ruby-donut-arc"
            [attr.d]="a.d"
            [attr.stroke-width]="a.width"
            [attr.data-active]="a.active || null"
            [style.--c]="a.color"
          />
        }
      </svg:g>
      @if (bones()) {
        <span
          rubyChartOverlay
          class="ruby-donut-bone"
          rubyBone="50%"
          [style.left.px]="ring().cx"
          [style.top.px]="ring().cy"
          [style.width.px]="ring().r * 2 + ring().thickness"
        ></span>
      }
      @if (!mini() && !empty()) {
        <div
          rubyChartOverlay
          class="ruby-donut-center"
          [style.left.px]="ring().cx"
          [style.top.px]="ring().cy"
          aria-hidden="true"
        >
          <ruby-sliding-number
            class="ruby-donut-value"
            [value]="center().value"
            [format]="format()"
          />
          <span class="ruby-donut-label">{{ center().label }}</span>
        </div>
      }
      <ng-content />
    </ruby-chart-frame>
  `,
})
export class RubyDonutChart extends RubyChartBase {
  readonly slices = input.required<readonly RubyChartSlice[]>();
  private readonly normalized = computed(() =>
    this.slices().map((s) => ({
      ...s,
      value: Number.isFinite(s.value) ? Math.max(0, s.value) : 0,
    })),
  );
  /** What the total counts, under the centre value. Defaults to the `chartTotal` label ("Total"). */
  readonly labelOverride = input<string>(undefined, { alias: 'label' });
  readonly label = injectLabelOr(this.labelOverride, 'chartTotal');

  get kind(): string {
    return this.t.donutChart;
  }
  readonly key = 'box';
  readonly hover = 'none';
  override readonly legendPlace = 'side';
  readonly horizontal = signal(false);
  readonly valueTicks = signal<readonly ChartTick[]>([]);
  readonly categoryTicks = signal<readonly ChartTick[]>([]);
  readonly cursor = signal<readonly ChartDot[]>([]);
  readonly band = signal<ChartRect | null>(null);

  private readonly slots = computed(() => this.normalized().map((s, i) => s.slot ?? i + 1));
  readonly empty = computed(() => !this.normalized().some((s) => s.value > 0));
  /** @internal */
  readonly plot = computed<ChartRect>(() => ({ x: 0, y: 0, w: this.size().w, h: this.size().h }));

  private readonly target = computed(() => {
    const hidden = this.hidden();
    return this.normalized().map((s) => (hidden.has(s.name) ? 0 : Math.max(0, s.value)));
  });
  private readonly total = computed(() => this.target().reduce((n, v) => n + v, 0));

  private readonly values = new MatrixTween(easeOut);
  /** 1 for a slice that shows, 0 for a hidden one, so its round ends and air ease in and out too. */
  private readonly presence = new MatrixTween(easeOut);
  private readonly reveal = new MatrixTween(easeOut);
  private started = false;

  /** Centre, radius and stroke of the ring for the current box. */
  protected readonly ring = computed(() => {
    const { w, h } = this.size();
    const thickness = this.mini() ? Math.max(3, Math.min(w, h) * 0.16) : THICKNESS;
    const r = Math.max(0, Math.min(w, h) / 2 - thickness / 2 - (this.mini() ? 1 : 4));
    // On a small ring the full gap and round ends would eat the slices, so the air scales down.
    const gap = this.mini() ? Math.max(1.5, thickness * 0.3) : GAP;
    return { cx: w / 2, cy: h / 2, r, thickness, gap };
  });

  /** Start and end angle of each slice, as drawn now. */
  private readonly angles = computed(() => {
    const now = this.clock();
    const values = this.values.at(now)[0] ?? [];
    const reveal = this.reveal.at(now)[0]?.[0] ?? 0;
    const sum = nonZeroOr(
      values.reduce((n, v) => n + v, 0),
      1,
    );
    let a = 0;
    return values.map((v) => {
      const a0 = a;
      a += (v / sum) * TAU * reveal;
      return [a0, a] as const;
    });
  });

  protected readonly arcs = computed(() => {
    const { cx, cy, r, thickness, gap } = this.ring();
    // Round ends reach half the stroke past each end, so the gap is padded by the stroke. A mini
    // ring has square ends (round ones would turn its slices into dots).
    const pad = r > 0 ? (gap + (this.mini() ? 0 : thickness)) / r / 2 : 0;
    const presence = this.presence.at(this.clock())[0] ?? [];
    // A lone slice is a closed ring; the air opens as a second one comes in.
    const air = pad * Math.min(1, Math.max(0, presence.reduce((n, v) => n + v, 0) - 1));
    const active = this.marked();
    return this.angles().map(([a0, a1], i) => {
      const [s, e] = [a0 + air, a1 - air];
      // A slice too thin for its round ends is drawn as a dot at its middle.
      let d;
      if (a1 - a0 < 1e-3) {
        d = '';
      } else {
        if (e > s) {
          d = arcPath(cx, cy, r, s, e);
        } else {
          d = arcPath(cx, cy, r, (a0 + a1) / 2, (a0 + a1) / 2 + 1e-3);
        }
      }
      return {
        name: this.normalized()[i].name,
        d,
        // A slice on its way out ends as a dot, which shrinks to nothing instead of popping off.
        width: Math.min(thickness, (a1 - a0) * r + thickness * (presence[i] ?? 1)),
        color: chartColor(this.slots()[i]),
        active: active === i,
      };
    });
  });

  protected readonly center = computed(() => {
    const i = this.marked();
    const slice = i === null ? null : itemAt(this.normalized(), i);
    return slice
      ? { value: slice.value, label: slice.name }
      : { value: this.total(), label: this.label() };
  });

  readonly anchors = computed<readonly ChartPoint[]>(() => {
    const { cx, cy, r } = this.ring();
    return this.angles().map(([a0, a1]) => {
      const m = (a0 + a1) / 2;
      return [cx + r * Math.sin(m), cy - r * Math.cos(m)];
    });
  });

  readonly legendItems = computed<readonly ChartLegendItem[]>(() => {
    if (this.mini() || this.legend() === 'none') {
      return [];
    }
    const hidden = this.hidden();
    return this.normalized().map((s, i) => ({
      name: s.name,
      slot: this.slots()[i],
      hidden: hidden.has(s.name),
      value: hidden.has(s.name) ? '' : this.share(s.value),
    }));
  });

  readonly table = computed<ChartTable>(() => ({
    head: ['', this.t.chartValue, this.t.chartShare],
    rows: this.normalized().map((s) => [s.name, this.fmt()(s.value), this.share(s.value)]),
  }));

  readonly summary = computed(() =>
    this.empty()
      ? this.t.chartEmptySummary(this.kind)
      : `${this.kind}, ${this.label()} ${this.fmt()(this.total())}. ${this.normalized()
          .map((s) => `${s.name} ${this.share(s.value)}`)
          .join(', ')}.`,
  );

  constructor() {
    super();
    effect(() => {
      const to = this.target();
      if (!this.seen()) {
        return;
      }
      untracked(() => {
        const now = performance.now();
        const presence = [to.map((v) => (v > 0 ? 1 : 0))];
        if (!this.started) {
          this.started = true;
          this.values.set([to], now, 0);
          this.presence.set(presence, now, 0);
          this.reveal.set([[1]], now, this.motion.ms(RUBY_DURATION.morph * 2), { from: [[0]] });
        } else {
          this.values.set([to], now, this.motion.ms(RUBY_DURATION.morph));
          this.presence.set(presence, now, this.motion.ms(RUBY_DURATION.morph));
        }
        this.play(Math.max(this.values.end, this.reveal.end));
      });
    });
  }

  private share(v: number): string {
    return percentFormat((v / nonZeroOr(this.total(), 1)) * 100, this.locale());
  }

  tip(i: number): ChartTip {
    const s = itemAt(this.normalized(), i);
    return {
      title: s?.name ?? '',
      rows: s
        ? [{ name: this.share(s.value), value: this.fmt()(s.value), slot: this.slots()[i] }]
        : [],
    };
  }

  /** The slice at the pointer's angle around the centre, wherever the pointer is. */
  pick(x: number, y: number): number | null {
    const spans = this.angles();
    if (spans.length === 0) {
      return null;
    }
    const { cx, cy } = this.ring();
    const a = (Math.atan2(x - cx, cy - y) + TAU) % TAU;
    const dist = ([a0, a1]: readonly [number, number]) =>
      a >= a0 && a <= a1 ? 0 : Math.min(Math.abs(a - a0), Math.abs(a - a1));
    return spans.reduce(
      (best, s, i) => (s[1] > s[0] && dist(s) < dist(spans[best]) ? i : best),
      spans.findIndex((s) => s[1] > s[0]),
    );
  }
}
