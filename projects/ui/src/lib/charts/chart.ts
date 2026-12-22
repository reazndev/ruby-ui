import {
  booleanAttribute,
  computed,
  contentChild,
  Directive,
  effect,
  inject,
  input,
  model,
  output,
  type Signal,
  signal,
  TemplateRef,
  untracked,
} from '@angular/core';

import { type ChartPoint } from './paths';
import {
  axisFormat,
  axisSpan,
  bounds,
  categoryTicks,
  type ChartTick,
  finite,
  isTimeAxis,
  labelText,
  labelTitle,
  linearMap,
  niceDomain,
  type RubyChartLabel,
  textWidth,
  timestamp,
  timeTicks,
  valueFormat,
} from './scale';
import { type Matrix, MatrixTween } from './tween';
import { injectRubyLocale } from '../foundations/config/locale';
import { easeOut } from '../foundations/motion/easing';
import { RUBY_DURATION, RubyMotion } from '../foundations/motion/motion';
import { RubyShapeAnimator } from '../foundations/shape/animator';
import { injectRubyLabels } from '../services/labels';

/**
 * - `ready`: the data.
 * - `loading`: the auto skeleton while there is no data yet, or the last render dimmed while new data loads.
 * - `empty`: a quiet "No data" over the empty frame (also shown when there are no values).
 * - `error`: an alert line over the empty frame, with the chart's projected content (a retry button).
 */
export type RubyChartState = 'ready' | 'loading' | 'empty' | 'error';

export interface RubyChartSeries {
  readonly name: string;
  readonly values: ReadonlyArray<number | null>;
  /**
   * Palette slot 1–8. Defaults to the series' position. Set it when series can be filtered out,
   * so every series keeps its color.
   */
  readonly slot?: number;
}

export interface ChartRect {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}
export interface ChartDot {
  readonly x: number;
  readonly y: number;
  readonly slot: number;
}
export interface ChartTip {
  readonly title: string;
  readonly rows: ReadonlyArray<{
    readonly name: string;
    readonly value: string;
    readonly slot: number;
  }>;
}
@Directive({ selector: 'ng-template[rubyChartTip]' })
export class RubyChartTip {
  static ngTemplateContextGuard(
    _dir: RubyChartTip,
    _context: unknown,
  ): _context is { $implicit: ChartTip } {
    return true;
  }
  readonly template = inject<TemplateRef<{ $implicit: ChartTip }>>(TemplateRef);
}

export interface ChartLegendItem {
  readonly name: string;
  readonly slot: number;
  readonly hidden: boolean;
  readonly value?: string;
}
@Directive({ selector: 'ng-template[rubyChartLegend]' })
export class RubyChartLegend {
  static ngTemplateContextGuard(
    _dir: RubyChartLegend,
    _context: unknown,
  ): _context is { $implicit: ChartLegendItem } {
    return true;
  }
  readonly template = inject<TemplateRef<{ $implicit: ChartLegendItem }>>(TemplateRef);
}

/** One point (a category, a moment or a slice) as a `rubyChartPoint` template sees it. */
export interface ChartPointContext {
  readonly index: number;
  /** The point's long label, as in the tooltip title. */
  readonly title: string;
  /** Position in the plot box, in px: the tooltip anchor (the top of the highest mark). */
  readonly x: number;
  readonly y: number;
  /** Under the pointer or keyboard focus. */
  readonly active: boolean;
  readonly selected: boolean;
}
/**
 * Content drawn at every point of the chart, over the plot, such as an annotation or a marker. It
 * is decorative (`aria-hidden`) and takes no pointer events, so hover and keyboard focus still work.
 */
@Directive({ selector: 'ng-template[rubyChartPoint]' })
export class RubyChartPoint {
  static ngTemplateContextGuard(
    _dir: RubyChartPoint,
    _context: unknown,
  ): _context is { $implicit: ChartPointContext } {
    return true;
  }
  readonly template = inject<TemplateRef<{ $implicit: ChartPointContext }>>(TemplateRef);
}

/** What `pointActivate` reports: a click or tap, or Enter or Space on the active point. */
export interface RubyChartPointEvent {
  readonly index: number;
  readonly title: string;
  readonly source: 'pointer' | 'keyboard';
}

/** Where the value axis must reach. The axis still rounds out to nice ticks and keeps zero. */
export interface RubyChartValueAxis {
  readonly min?: number;
  readonly max?: number;
}

export interface ChartTable {
  readonly head: readonly string[];
  readonly rows: ReadonlyArray<readonly string[]>;
}

/** The most of the chart's width that the names of horizontal bars may take. */
const LABEL_SHARE = 0.4;

/** The color of a palette slot (1–8): `--chart-1` … `--chart-8`, ruby first. */
export const chartColor = (slot: number): string =>
  `var(--chart-${((((slot - 1) % 8) + 8) % 8) + 1})`;

/**
 * What every chart shares: state, size, first-view and motion clock, the legend's hidden series,
 * and the hooks the frame (`ruby-chart-frame`) reads to draw axes, the crosshair, the tooltip, the
 * legend and the data table.
 *
 * @experimental Its members can change in a minor release.
 */
@Directive()
export abstract class RubyChartBase {
  protected readonly t = injectRubyLabels();
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'aria-label' });
  readonly state = input<RubyChartState>('ready');
  /** Sparkline size: no axes, legend or padding, 120 × 32 by default. */
  readonly mini = input(false, { transform: booleanAttribute });
  /** How values read in tooltips, labels and the data table. */
  readonly format = input<Intl.NumberFormatOptions>();
  readonly legend = input<'auto' | 'none'>('auto');
  readonly tipTemplate = contentChild(RubyChartTip);
  readonly legendTemplate = contentChild(RubyChartLegend);
  readonly pointTemplate = contentChild(RubyChartPoint);
  /** The point or mark under the pointer or keyboard focus. */
  readonly active = model<number | null>(null);
  /**
   * Lets a click, tap, Enter or Space select the point under it; the same again clears it. The
   * selected point keeps the hover look (dots, the colored bar, the slice in the centre) while
   * nothing is hovered.
   */
  readonly selectable = input(false, { transform: booleanAttribute });
  /** The selected point. Bind it to select from outside, also without `selectable`. */
  readonly selected = model<number | null>(null);
  /** A click, tap, Enter or Space on a point, selectable or not. */
  readonly pointActivate = output<RubyChartPointEvent>();

  /** @internal Size of the plot box, written by the frame. */
  readonly size = signal({ w: 0, h: 0 });
  /** @internal True once the chart has scrolled into view; the draw-in starts then. */
  readonly seen = signal(false);
  /** @internal Corner smoothing (`--smooth`), read by the frame. */
  readonly smooth = signal(0.6);
  readonly hidden = signal<ReadonlySet<string>>(new Set());

  protected readonly motion = inject(RubyMotion);
  /** Numbers and dates follow the app's live locale (Angular's `LOCALE_ID` until the app changes it). */
  protected readonly locale = injectRubyLocale();
  private readonly animator = inject(RubyShapeAnimator);
  /** Ticks every frame while something moves. */
  // Data and size can change twice within one timestamp; the second change still needs a redraw.
  protected readonly clock = signal(0, { equal: () => false });
  private until = 0;
  private running = false;

  /** @internal */
  readonly fmt = computed(() => valueFormat(this.format(), this.locale()));
  /**
   * @internal The first load (no data yet) shows the auto skeleton: the plot as one bone and the legend's
   * keys and names as bars. A reload with data on screen dims the last render instead.
   */
  readonly bones = computed(() => this.state() === 'loading' && this.empty());
  /** @internal The point that shows the hover look: the active one, else the selected one. */
  readonly marked = computed(() => this.active() ?? this.selected());

  /** Spoken chart type, e.g. "Line chart". */
  abstract readonly kind: string;
  /** Legend key: a short line for lines, a rounded box for fills. */
  abstract readonly key: 'line' | 'box';
  /** Hover feedback: a crosshair with dots, a band behind the category, or nothing (the chart shows it). */
  abstract readonly hover: 'x' | 'band' | 'none';
  /** An x/y plot with hairline rows, which stay behind an empty or error message. */
  readonly grid: boolean = false;
  /** Categories run down the side (horizontal bars), so arrows go up and down. */
  abstract readonly horizontal: Signal<boolean>;
  abstract readonly empty: Signal<boolean>;
  /** @internal */
  abstract readonly plot: Signal<ChartRect>;
  /** Value ticks with hairlines: rows on a vertical chart, columns on a horizontal one. */
  abstract readonly valueTicks: Signal<readonly ChartTick[]>;
  /** Category labels without lines. */
  abstract readonly categoryTicks: Signal<readonly ChartTick[]>;
  /** Where each point's tooltip and crosshair sit. */
  abstract readonly anchors: Signal<readonly ChartPoint[]>;
  abstract readonly cursor: Signal<readonly ChartDot[]>;
  abstract readonly band: Signal<ChartRect | null>;
  abstract readonly legendItems: Signal<readonly ChartLegendItem[]>;
  /** Where the legend goes: in a row above the plot, or beside it. */
  readonly legendPlace: 'top' | 'side' = 'top';
  abstract readonly table: Signal<ChartTable>;
  abstract readonly summary: Signal<string>;
  abstract tip(index: number): ChartTip;
  /** The nearest point to a pointer position in the plot box: no dead zones. */
  abstract pick(x: number, y: number): number | null;

  /** Hides or shows a series. The last visible one stays. */
  toggle(name: string): void {
    const next = new Set(this.hidden());
    if (next.has(name)) {
      next.delete(name);
    } else if (this.legendItems().filter((l) => !l.hidden).length > 1) {
      next.add(name);
    }
    this.hidden.set(next);
  }

  /** @internal Reports a click or key on a point, and toggles the selection when `selectable`. */
  activate(index: number, source: RubyChartPointEvent['source']): void {
    if (this.selectable()) {
      this.selected.set(this.selected() === index ? null : index);
    }
    this.pointActivate.emit({ index, title: this.tip(index).title, source });
  }

  /** Runs the shared frame loop until `endsAt`, ticking `clock`. */
  protected play(endsAt: number): void {
    this.until = Math.max(this.until, endsAt);
    if (this.running) {
      return;
    }
    this.running = true;
    this.animator.drive(
      (now) => {
        this.clock.set(now);
        this.running = now < this.until;
        return this.running;
      },
      () => [],
    );
  }
}

/**
 * Charts on an x/y plot (line, area, bar): categories or moments along one axis, values along the
 * other. The data itself animates: a first view draws in, and new data or a legend toggle morphs
 * every value, tick and label on the calm spring.
 */
@Directive()
export abstract class RubyCartesianChart extends RubyChartBase {
  readonly labels = input.required<readonly RubyChartLabel[]>();
  readonly series = input.required<readonly RubyChartSeries[]>();

  readonly tickFormat = input<(value: number) => string>();
  readonly tipFormat = input<(value: number) => string>();
  /** Category axis text. On a time axis it receives each tick's Date. */
  readonly categoryFormat = input<(label: RubyChartLabel) => string>();
  readonly valueAxis = input<RubyChartValueAxis>();

  /** Bars grow from the baseline; lines reveal left to right. */
  protected abstract readonly grow: boolean;
  /** Categories sit in bands (bars) or on points (lines). */
  protected abstract readonly banded: boolean;
  /** Values stack on each other (stacked bars and areas). */
  abstract readonly stacked: Signal<boolean>;

  override readonly grid = true;
  readonly horizontal: Signal<boolean> = signal(false);
  readonly band: Signal<ChartRect | null> = computed(() => null);

  readonly slots = computed(() => this.series().map((s, i) => s.slot ?? i + 1));
  readonly visible = computed(() => {
    const hidden = this.hidden();
    return this.series().map((s) => !hidden.has(s.name));
  });
  readonly time = computed(() => !this.banded && isTimeAxis(this.labels()));
  readonly empty = computed(
    () =>
      this.labels().length === 0 ||
      !this.series().some((s) => s.values.some((v, i) => i < this.labels().length && finite(v))),
  );

  /** The values to show: hidden series fall to zero when they stack, so the rest close the gap. */
  protected readonly target = computed<Matrix>(() => {
    const n = this.labels().length;
    const vis = this.visible();
    const zero = this.stacked() || this.grow;
    return this.series().map((s, k) =>
      Array.from({ length: n }, (_, i) =>
        (zero && !vis[k]) || !finite(s.values[i]) ? 0 : s.values[i],
      ),
    );
  });

  private readonly valueLength = computed(() => {
    const { w, h } = this.size();
    return this.horizontal() ? w * 0.6 : h - 32;
  });

  /** Target domain with nice ticks (or the raw extent in mini mode). */
  readonly domain = computed(() => {
    const [low, high] = this.extent(this.target(), this.visible());
    const { min: axisMin = low, max: axisMax = high } = this.valueAxis() ?? {};
    const [lo, hi] = [Math.min(low, axisMin), Math.max(high, axisMax)];
    if (this.mini()) {
      const low = this.grow || this.stacked() ? Math.min(0, lo) : lo;
      return { min: low, max: hi === low ? low + 1 : hi, ticks: Array<number>() };
    }
    return niceDomain(lo, hi, Math.max(2, Math.round(this.valueLength() / 52)));
  });

  private readonly values = new MatrixTween(easeOut);
  private readonly bounds = new MatrixTween(easeOut);
  /** First and last moment on a time axis: a new range morphs the axis, not the points' order. */
  private readonly span = new MatrixTween(easeOut);
  private readonly alphas = new MatrixTween(easeOut);
  private readonly reveal = new MatrixTween(easeOut);
  /** The drawn `margins`, so the plot eases along when the axis labels get wider or narrower. */
  private readonly room = new MatrixTween(easeOut);
  private started = false;
  /** The moments of the last data, to carry each drawn value over to the same moment in new data. */
  private times: readonly number[] = [];

  /** The data as it is drawn right now (mid-animation included). */
  readonly frame = computed(() => {
    const now = this.clock();
    const [lo = 0, hi = 1] = this.bounds.at(now)[0] ?? [];
    return {
      values: this.values.at(now),
      lo,
      hi,
      /** First and last moment of the time axis as drawn now; unset until the data first shows. */
      span: axisSpan(this.span.at(now).at(0)),
      alpha: this.alphas.at(now)[0] ?? [],
      reveal: this.reveal.at(now)[0]?.[0] ?? 0,
      room: this.room.at(now).at(0),
    };
  });

  /** Room for the axis labels before the plot and for direct labels after it, in px. */
  private readonly margins = computed<readonly number[]>(() => {
    const labels = this.horizontal()
      ? this.labels().map((l) => textWidth(this.categoryText(l), 12))
      : this.domain().ticks.map((t) => textWidth(this.tickText(t)));
    return [labels.reduce((max, w) => Math.max(max, w), 0), this.endRoom()];
  });

  /** @internal */
  readonly plot = computed<ChartRect>(() => {
    const { w, h } = this.size();
    const [labels, right] = this.frame().room ?? this.margins();
    if (this.mini()) {
      return { x: 3, y: 4, w: Math.max(0, w - 6 - right), h: Math.max(0, h - 8) };
    }
    const left = this.horizontal() ? Math.min(w * LABEL_SHARE, labels) + 12 : labels + 10;
    const top = 8;
    const bottom = 24;
    return {
      x: left,
      y: top,
      w: Math.max(0, w - left - 8 - right),
      h: Math.max(0, h - top - bottom),
    };
  });

  /**
   * The clip that draws lines in from the left. It starts just before the plot (points sliding in
   * on a range morph stay off the axis labels) and runs a little past the drawn part for the end dot.
   */
  readonly drawIn = computed<ChartRect>(() => {
    const r = this.frame().reveal;
    const p = this.plot();
    const x = p.x - 6;
    const end = r >= 1 ? this.size().w : p.x + p.w * r + 6;
    return { x, y: 0, w: Math.max(0, end - x), h: this.size().h };
  });

  /** Pixel position of a value along the value axis, with the animated domain. */
  readonly valueScale = computed(() => {
    const { lo, hi } = this.frame();
    const p = this.plot();
    return this.horizontal()
      ? linearMap(lo, hi, p.x, p.x + p.w)
      : linearMap(lo, hi, p.y + p.h, p.y);
  });

  /** The time axis as drawn now: the animated span, or the labels' own span before the first draw. */
  private readonly timeSpan = computed<readonly [number, number]>(() => {
    const labels = this.labels();
    return this.frame().span ?? [timestamp(labels[0]), timestamp(labels.at(-1))];
  });

  /** Pixel position of each category along the category axis (band centres or points). */
  readonly positions = computed(() => {
    const labels = this.labels();
    const n = labels.length;
    const p = this.plot();
    const [start, len] = this.horizontal() ? [p.y, p.h] : [p.x, p.w];
    if (this.banded) {
      return labels.map((_, i) => start + ((i + 0.5) * len) / n);
    }
    if (this.time()) {
      const [t0, t1] = this.timeSpan();
      const toX = linearMap(t0, t1, start, start + len);
      return labels.map((l) => toX(timestamp(l)));
    }
    return labels.map((_, i) => (n > 1 ? start + (i / (n - 1)) * len : start + len / 2));
  });

  /** Width of one category band. */
  readonly bandwidth = computed(() => {
    const p = this.plot();
    return (this.horizontal() ? p.h : p.w) / Math.max(1, this.labels().length);
  });

  readonly valueTicks = computed<readonly ChartTick[]>(() =>
    this.domain().ticks.map((t) => ({
      value: t,
      pos: this.valueScale()(t),
      label: this.tickText(t),
      anchor: this.horizontal() ? 'middle' : 'end',
    })),
  );

  readonly categoryTicks = computed<readonly ChartTick[]>(() => {
    if (this.mini()) {
      return [];
    }
    const labels = this.labels();
    const p = this.plot();
    const { w } = this.size();
    const edge = (pos: number, text: string): ChartTick['anchor'] => {
      const half = textWidth(text) / 2;
      if (pos - half < 0) {
        return 'start';
      }
      if (pos + half > w) {
        return 'end';
      }
      return 'middle';
    };
    if (this.time()) {
      const [t0, t1] = this.timeSpan();
      const toX = linearMap(t0, t1, p.x, p.x + p.w);
      const custom = this.categoryFormat();
      // The ticks of the new range, sliding in with the axis. Picking them from the range as drawn
      // would rewrite the dates on every frame of the morph.
      return timeTicks(
        timestamp(labels[0]),
        timestamp(labels.at(-1)),
        Math.floor(p.w / (textWidth('Mar 30') + 22)),
        this.locale(),
      )
        .map(({ t, label: text }) => {
          const label = custom ? custom(new Date(t)) : text;
          return { value: t, pos: toX(t), label, anchor: edge(toX(t), label) };
        })
        .filter((t) => t.pos >= p.x - 1 && t.pos <= p.x + p.w + 1);
    }
    const texts = labels.map((l) => this.categoryText(l));
    const pos = this.positions();
    if (this.horizontal()) {
      return categoryTicks(labels.length, p.h, 0).map((i) => {
        const long = textWidth(texts[i], 12) > w * LABEL_SHARE;
        return { pos: pos[i], label: texts[i], anchor: long ? 'start' : 'end', long };
      });
    }
    const widest = texts.reduce((max, t) => Math.max(max, textWidth(t)), 0);
    return categoryTicks(labels.length, p.w, widest).map((i) => ({
      pos: pos[i],
      label: texts[i],
      anchor: edge(pos[i], texts[i]),
    }));
  });

  /** Each series as pixel points: its top line and the line under it (the baseline, or the series below in a stack). */
  readonly lines = computed(() => {
    const { values, alpha } = this.frame();
    const scale = this.valueScale();
    const pos = this.positions();
    const base = scale(Math.max(this.frame().lo, Math.min(0, this.frame().hi)));
    const run = pos.map(() => 0);
    return values.map((row, k) => {
      const bottom: ChartPoint[] = pos.map((x, i) => [x, this.stacked() ? scale(run[i]) : base]);
      const top: ChartPoint[] = pos.map((x, i) => {
        if (this.stacked()) {
          run[i] += Math.max(0, row[i] ?? 0);
        }
        return [
          x,
          finite(this.series()[k]?.values[i])
            ? scale(this.stacked() ? run[i] : (row[i] ?? 0))
            : NaN,
        ];
      });
      return {
        top,
        bottom,
        slot: this.slots()[k],
        alpha: alpha[k] ?? 1,
        name: this.series()[k]?.name ?? '',
      };
    });
  });

  readonly anchors = computed<readonly ChartPoint[]>(() => {
    const vis = this.visible();
    const shown = this.lines().filter((_, k) => vis[k]);
    const p = this.plot();
    return this.positions().map((c, i) => {
      const ends = shown.map((l) => l.top[i]?.[1]).filter(finite);
      return this.horizontal()
        ? [ends.length > 0 ? bounds(ends)[1] : p.x, c]
        : [c, ends.length > 0 ? bounds(ends)[0] : p.y];
    });
  });

  readonly cursor = computed<readonly ChartDot[]>(() => {
    const i = this.marked();
    if (i === null || this.hover !== 'x') {
      return [];
    }
    const vis = this.visible();
    return this.lines()
      .filter((l, k) => vis[k] && finite(l.top[i]?.[1]))
      .map((l) => ({ x: l.top[i]?.[0] ?? 0, y: l.top[i]?.[1] ?? 0, slot: l.slot }));
  });

  readonly legendItems = computed<readonly ChartLegendItem[]>(() => {
    if (this.legend() === 'none' || this.mini() || this.series().length < 2) {
      return [];
    }
    const hidden = this.hidden();
    return this.series().map((s, k) => ({
      name: s.name,
      slot: this.slots()[k],
      hidden: hidden.has(s.name),
    }));
  });

  readonly table = computed<ChartTable>(() => {
    const fmt = this.fmt();
    return {
      head: ['', ...this.series().map((s) => s.name)],
      rows: this.labels().map((l, i) => [
        labelTitle(l, this.locale()),
        ...this.series().map((s) => (finite(s.values[i]) ? fmt(s.values[i]) : '')),
      ]),
    };
  });

  readonly summary = computed(() => {
    const labels = this.labels();
    const fmt = this.fmt();
    if (this.empty()) {
      return this.t.chartEmptySummary(this.kind);
    }
    const range =
      labels.length > 1
        ? this.t.chartRange(
            labelText(labels[0], this.locale()),
            labelText(labels.at(-1)!, this.locale()),
          )
        : '';
    const parts = this.series().flatMap((s) => {
      const v = s.values.slice(0, labels.length).filter(finite);
      if (v.length === 0) {
        return [];
      }
      const [min, max] = bounds(v);
      return this.t.chartSeriesRange(s.name, fmt(min), fmt(max), fmt(v.at(-1)!));
    });
    return `${this.t.chartPoints(this.kind, labels.length)}${range}. ${parts.join(' ')}`;
  });

  constructor() {
    super();
    effect(() => {
      const to = this.target();
      const { min, max } = this.domain();
      const vis = this.visible();
      const margins = this.margins();
      const times = this.time() ? this.labels().map((l) => timestamp(l)) : [];
      if (!this.seen()) {
        return;
      }
      untracked(() => this.retarget(to, min, max, vis, times, margins));
    });
  }

  /** Lowest and highest value the axis must hold. */
  private extent(values: Matrix, visible: readonly boolean[]): [number, number] {
    const rows = values.filter((_, k) => visible[k]);
    if (rows.length === 0) {
      return [0, 1];
    }
    if (this.stacked()) {
      const sums = rows[0].map((_, i) => rows.reduce((n, r) => n + Math.max(0, r[i]), 0));
      return [0, bounds(sums)[1]];
    }
    return bounds(
      this.series().flatMap((s, k) => (visible[k] ? s.values.slice(0, this.labels().length) : [])),
    );
  }

  /** Extra room after the plot for direct labels. */
  protected endRoom(): number {
    return 0;
  }

  private categoryText(label: RubyChartLabel): string {
    return this.categoryFormat()?.(label) ?? labelText(label, this.locale());
  }

  /** Axis tick text. */
  private tickText(v: number): string {
    const custom = this.tickFormat();
    if (custom) {
      return custom(v);
    }
    if (this.format()) {
      return this.fmt()(v);
    }
    const { min, max, ticks } = this.domain();
    if (ticks.length > 1 && ticks[1] - ticks[0] < 0.01) {
      return valueFormat({ maximumSignificantDigits: 10 }, this.locale())(v);
    }
    return axisFormat(Math.max(Math.abs(min), max), this.locale())(v);
  }

  /**
   * Where a time-axis morph starts: each series at its drawn value where the old data has the
   * same moment, and at its new value where it does not, so new points slide in with the axis.
   */
  private carryOver(to: Matrix, times: readonly number[], now: number): Matrix | undefined {
    if (times.length === 0 || this.times.length === 0) {
      return undefined;
    }
    const drawn = this.values.at(now);
    const at = new Map(this.times.map((t, i) => [t, i]));
    return to.map((row, k) => row.map((v, i) => drawn[k]?.[at.get(times[i]) ?? -1] ?? v));
  }

  private retarget(
    to: Matrix,
    min: number,
    max: number,
    vis: readonly boolean[],
    times: readonly number[],
    margins: readonly number[],
  ): void {
    const now = performance.now();
    const ms = (base: number) => this.motion.ms(base);
    const alpha = [vis.map((v) => (v ? 1 : 0))];
    const span = times.length > 0 ? [[times[0], times.at(-1)!]] : [];
    const morphSpan = this.times.length > 0 && span.length > 0;
    const from = this.carryOver(to, times, now);
    this.times = times;
    if (!this.started) {
      this.started = true;
      this.bounds.set([[min, max]], now, 0);
      this.span.set(span, now, 0);
      this.alphas.set(alpha, now, 0);
      this.room.set([margins], now, 0);
      if (this.grow) {
        const n = Math.max(1, to[0]?.length ?? 1);
        this.values.set(to, now, ms(RUBY_DURATION.morph * 1.2), {
          from: to.map((r) => r.map(() => 0)),
          stagger: ms(Math.min(28, 360 / n)),
        });
        this.reveal.set([[1]], now, 0);
      } else {
        this.values.set(to, now, 0);
        this.reveal.set([[1]], now, ms(RUBY_DURATION.morph * 1.4), { from: [[0]] });
      }
    } else {
      this.values.set(to, now, ms(RUBY_DURATION.morph), { from });
      this.bounds.set([[min, max]], now, ms(RUBY_DURATION.morph));
      this.span.set(span, now, morphSpan ? ms(RUBY_DURATION.morph) : 0);
      this.alphas.set(alpha, now, ms(RUBY_DURATION.enter));
      this.room.set([margins], now, ms(RUBY_DURATION.morph));
    }
    this.play(
      Math.max(
        this.values.end,
        this.bounds.end,
        this.span.end,
        this.alphas.end,
        this.reveal.end,
        this.room.end,
      ),
    );
  }

  tip(i: number): ChartTip {
    const fmt = this.tipFormat() ?? this.fmt();
    const vis = this.visible();
    return {
      title: labelTitle(this.labels()[i] ?? '', this.locale()),
      rows: this.series()
        .map((s, k) => ({
          name: s.name,
          value: finite(s.values[i]) ? fmt(s.values[i]) : '',
          slot: this.slots()[k],
        }))
        .filter((_, k) => vis[k] && finite(this.series()[k].values[i])),
    };
  }

  pick(x: number, y: number): number | null {
    const pos = this.positions();
    if (pos.length === 0) {
      return null;
    }
    const at = this.horizontal() ? y : x;
    return pos.reduce((best, p, i) => (Math.abs(p - at) < Math.abs(pos[best] - at) ? i : best), 0);
  }
}
