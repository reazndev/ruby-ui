import { type RubyChartSeries } from '@reazndev/ruby-ui/charts';

/** Demo data for the chart pages: seeded, so screenshots stay the same between runs. */
function seeded(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** A daily series with a weekly rhythm, a slow trend and some noise. */
function daily(n: number, base: number, trend: number, seed: number): number[] {
  const rnd = seeded(seed);
  return Array.from({ length: n }, (_, i) => {
    const week = 1 - 0.28 * +[5, 6].includes(i % 7);
    return Math.round(base * week * (1 + (trend * i) / n) * (0.86 + rnd() * 0.28));
  });
}

export type ChartRange = '7d' | '30d' | '90d';
export const CHART_RANGES: ReadonlyArray<{ id: ChartRange; label: string; days: number }> = [
  { id: '7d', label: '7 days', days: 7 },
  { id: '30d', label: '30 days', days: 30 },
  { id: '90d', label: '90 days', days: 90 },
];

const END = new Date(2026, 10, 19);
export function dayLabels(n: number): Date[] {
  return Array.from(
    { length: n },
    (_, i) => new Date(END.getFullYear(), END.getMonth(), END.getDate() - (n - 1 - i)),
  );
}

/** Requests this period and the period before. */
export function requests(n: number): RubyChartSeries[] {
  return [
    { name: 'This period', values: daily(n, 4200, 0.35, 7) },
    { name: 'Last period', values: daily(n, 3600, 0.1, 19), slot: 2 },
  ];
}

/** Tokens per model, for stacks. */
export function tokensByModel(n: number): RubyChartSeries[] {
  return [
    { name: 'Opus', values: daily(n, 52000, 0.4, 3) },
    { name: 'Sonnet', values: daily(n, 38000, 0.15, 11) },
    { name: 'Haiku', values: daily(n, 21000, -0.1, 23) },
  ];
}

export const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/** Shuffles each value by up to ±35%, for morph demos. */
export function jitter(values: readonly number[], seed: number): number[] {
  const rnd = seeded(seed);
  return values.map((v) => Math.max(0, Math.round(v * (0.65 + rnd() * 0.7))));
}
