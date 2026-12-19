import { nonZeroOr } from '../foundations/numeric';
/*
 * Scales, ticks and number formats for the charts. Framework-free.
 */

/** A category on the x axis: a name, a number, or a moment (Dates switch the axis to a time scale). */
export type RubyChartLabel = string | number | Date;

export function finite(value: number | null | undefined): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

/** Avoid spreading an entire series into Math.min and Math.max. */
export function bounds(values: ReadonlyArray<number | null>): [number, number] {
  let min = Infinity;
  let max = -Infinity;
  for (const value of values) {
    if (!finite(value)) {
      continue;
    }
    min = Math.min(min, value);
    max = Math.max(max, value);
  }
  return min === Infinity ? [0, 1] : [min, max];
}

export interface ChartTick {
  readonly value?: number;
  /** Pixel position along the axis. */
  readonly pos: number;
  readonly label: string;
  readonly anchor: 'start' | 'middle' | 'end';
}

/** Maps `[d0, d1]` onto `[r0, r1]`. */
export function linearMap(d0: number, d1: number, r0: number, r1: number): (v: number) => number {
  const k = d1 === d0 ? 0 : (r1 - r0) / (d1 - d0);
  return (v) => r0 + (v - d0) * k;
}

/** The smallest step of 1, 2, 2.5 or 5 × 10ⁿ that splits `span` into at most `count` + 1 parts. */
function niceStep(span: number, count: number): number {
  const mag = 10 ** Math.floor(Math.log10(nonZeroOr(span / Math.max(1, count), 1)));
  return (
    [1, 2, 2.5, 5, 10]
      .map((m) => m * mag)
      .find((step) => Math.ceil(span / step - 1e-9) <= count + 1) ?? 10 * mag
  );
}

/**
 * A domain grown to round numbers, with its ticks. Zero is always inside it, because the charts
 * show magnitudes from a baseline.
 */
export function niceDomain(
  min: number,
  max: number,
  count: number,
): { min: number; max: number; ticks: number[] } {
  const lo = Math.min(0, min);
  const hi = nonZeroOr(Math.max(0, max), lo < 0 ? 0 : 1);
  const step = niceStep(hi - lo, count);
  const start = Math.floor(lo / step) * step;
  const end = Math.ceil(hi / step) * step;
  const ticks = Array.from(
    { length: Math.round((end - start) / step) + 1 },
    (_, i) => +(start + i * step).toPrecision(12),
  );
  return { min: start, max: end, ticks };
}

// Every formatter takes the app's locale (Angular's LOCALE_ID), like the other formatted components.
const formats = new Map<string, Intl.NumberFormat>();
function numberFormat(options: Intl.NumberFormatOptions, locale: string): Intl.NumberFormat {
  const key = locale + JSON.stringify(options);
  let f = formats.get(key);
  if (!f) {
    formats.set(key, (f = new Intl.NumberFormat(locale, options)));
  }
  return f;
}

/** Axis numbers: in full under 10,000, compact (10K) on an axis that reaches it. */
export function axisFormat(max: number, locale: string): (v: number) => string {
  const f = numberFormat(
    Math.abs(max) >= 10_000
      ? { notation: 'compact', maximumFractionDigits: 1 }
      : { maximumFractionDigits: 2 },
    locale,
  );
  return (v) => f.format(v);
}

/** Values in tooltips, labels and the data table. */
export function valueFormat(
  options: Intl.NumberFormatOptions | undefined,
  locale: string,
): (v: number) => string {
  const f = numberFormat(options ?? { maximumFractionDigits: 2 }, locale);
  return (v) => f.format(v);
}

export const percentFormat = (v: number, locale: string): string =>
  numberFormat({ style: 'percent', maximumFractionDigits: 0 }, locale).format(v / 100);

const dates = new Map<string, Intl.DateTimeFormat>();
function dateFormat(options: Intl.DateTimeFormatOptions, locale: string): Intl.DateTimeFormat {
  const key = locale + JSON.stringify(options);
  let f = dates.get(key);
  if (!f) {
    dates.set(key, (f = new Intl.DateTimeFormat(locale, options)));
  }
  return f;
}

/** The short form for axes and legends. */
export function labelText(label: RubyChartLabel, locale: string): string {
  if (label instanceof Date && !Number.isFinite(label.getTime())) {
    return '';
  }
  return label instanceof Date
    ? dateFormat({ month: 'short', day: 'numeric' }, locale).format(label)
    : String(label);
}

/** The long form for tooltips and the data table. */
export function labelTitle(label: RubyChartLabel, locale: string): string {
  if (label instanceof Date && !Number.isFinite(label.getTime())) {
    return '';
  }
  return label instanceof Date
    ? dateFormat({ weekday: 'short', month: 'short', day: 'numeric' }, locale).format(label)
    : String(label);
}

export const isTimeAxis = (labels: readonly RubyChartLabel[]): boolean =>
  labels.length > 1 && labels.every((l) => l instanceof Date && Number.isFinite(l.getTime()));

/**
 * Which categories get a label: every k-th one so that labels `width` px wide keep a gap. The last
 * one is kept when it doesn't crowd the one before it.
 */
export function categoryTicks(count: number, length: number, width: number): number[] {
  const room = width + 18;
  const fit = Math.max(1, Math.floor(length / room));
  const k = Math.max(1, Math.ceil(count / fit));
  const picks = Array.from({ length: Math.ceil(count / k) }, (_, i) => i * k);
  const last = count - 1;
  if (picks.at(-1) !== last && count > 1) {
    const step = length / last;
    while (picks.length > 0 && (last - picks.at(-1)!) * step < width * 1.5 + 8) {
      picks.pop();
    }
    picks.push(last);
  }
  return picks;
}

const HOUR = 36e5;
const DAY = 24 * HOUR;
const TIME_STEPS: ReadonlyArray<{
  ms: number;
  months?: number;
  format: Intl.DateTimeFormatOptions;
}> = [
  { ms: HOUR, format: { hour: 'numeric' } },
  { ms: 3 * HOUR, format: { hour: 'numeric' } },
  { ms: 6 * HOUR, format: { hour: 'numeric' } },
  { ms: 12 * HOUR, format: { hour: 'numeric' } },
  { ms: DAY, format: { month: 'short', day: 'numeric' } },
  { ms: 2 * DAY, format: { month: 'short', day: 'numeric' } },
  { ms: 7 * DAY, format: { month: 'short', day: 'numeric' } },
  { ms: 14 * DAY, format: { month: 'short', day: 'numeric' } },
  { ms: 30 * DAY, months: 1, format: { month: 'short' } },
  { ms: 91 * DAY, months: 3, format: { month: 'short' } },
  { ms: 365 * DAY, months: 12, format: { year: 'numeric' } },
];

function firstTick(t0: number, step: (typeof TIME_STEPS)[number]): Date {
  const d = new Date(t0);
  if (step.months !== undefined && Boolean(step.months)) {
    d.setHours(0, 0, 0, 0);
    d.setDate(1);
    if (d.getTime() < t0) {
      d.setMonth(d.getMonth() + 1);
    }
    d.setMonth(Math.ceil(d.getMonth() / step.months) * step.months);
  } else if (step.ms >= DAY) {
    d.setHours(0, 0, 0, 0);
    if (d.getTime() < t0) {
      d.setDate(d.getDate() + 1);
    }
  } else {
    d.setMinutes(0, 0, 0);
    if (d.getTime() < t0) {
      d.setHours(d.getHours() + 1);
    }
    d.setHours(Math.ceil(d.getHours() / (step.ms / HOUR)) * (step.ms / HOUR));
  }
  return d;
}

/** Ticks on round moments (hours, midnights, firsts of the month) between t0 and t1. */
export function timeTicks(
  t0: number,
  t1: number,
  maxCount: number,
  locale: string,
): Array<{ t: number; label: string }> {
  const span = t1 - t0;
  const step = TIME_STEPS.find((s) => span / s.ms <= Math.max(1, maxCount)) ?? TIME_STEPS.at(-1)!;
  const f = dateFormat(step.format, locale);
  const d = firstTick(t0, step);
  const out: Array<{ t: number; label: string }> = [];
  while (d.getTime() <= t1 && out.length < 60) {
    out.push({ t: d.getTime(), label: f.format(d) });
    if (step.months !== undefined && Boolean(step.months)) {
      d.setMonth(d.getMonth() + step.months);
    } else if (step.ms >= DAY) {
      d.setDate(d.getDate() + step.ms / DAY);
    } else {
      d.setHours(d.getHours() + step.ms / HOUR);
    }
  }
  return out;
}

/** Rough width of a label in the 11px axis font, so the plot can leave room without measuring. */
export const textWidth = (text: string, size = 11): number => text.length * size * 0.6;

export function timestamp(label: RubyChartLabel | undefined): number {
  if (!(label instanceof Date)) {
    throw new TypeError('Expected a date axis label');
  }
  return label.getTime();
}

export function axisSpan(
  values: readonly number[] | undefined,
): readonly [number, number] | undefined {
  if (!values) {
    return undefined;
  }
  return [values[0], values[1]];
}
