/*
 * Number tweens for chart data: the charts animate their data, not their paths, so every mark,
 * tick and label follows the same values. Framework-free.
 */

export type Matrix = readonly (readonly number[])[];

/** A row resampled to `n` values along its length, so a 7-point series can morph into a 30-point one. */
function resample(row: readonly number[], n: number): number[] {
  if (row.length === n) return [...row];
  if (!row.length) return Array(n).fill(0);
  if (row.length === 1 || n === 1) return Array(n).fill(row[0]);
  return Array.from({ length: n }, (_, i) => {
    const t = (i / (n - 1)) * (row.length - 1);
    const k = Math.min(row.length - 2, Math.floor(t));
    return row[k] + (row[k + 1] - row[k]) * (t - k);
  });
}

/**
 * A matrix of numbers moving from where it is to a target. `stagger` delays each column by that
 * many ms, so bars can grow one after another.
 */
export class MatrixTween {
  private from: Matrix = [];
  private to: Matrix = [];
  private start = 0;
  private duration = 0;
  private stagger = 0;

  constructor(private readonly curve: (t: number) => number) {}

  /** Starts a move to `to` over `duration` ms (already scaled by the motion speed). */
  set(to: Matrix, now: number, duration: number, options: { from?: Matrix; stagger?: number } = {}): void {
    const current = options.from ?? this.at(now);
    this.from = to.map((row, i) => resample(current[i] ?? row.map(() => 0), row.length));
    this.to = to;
    this.start = now;
    this.duration = duration;
    this.stagger = duration > 0 ? (options.stagger ?? 0) : 0;
  }

  /** When the last column arrives. */
  get end(): number {
    const cols = Math.max(0, ...this.to.map((r) => r.length));
    return this.start + this.duration + this.stagger * Math.max(0, cols - 1);
  }

  at(now: number): Matrix {
    if (this.duration <= 0 || now >= this.end) return this.to;
    return this.to.map((row, r) =>
      row.map((v, i) => {
        const t = Math.min(1, Math.max(0, (now - this.start - this.stagger * i) / this.duration));
        const a = this.from[r][i];
        return a + (v - a) * this.curve(t);
      }),
    );
  }
}

/** Ease-out for reveals, the same curve as `--ease-out` (cubic-bezier(.23, 1, .32, 1)), solved numerically. */
export function easeOut(t: number): number {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  const [x1, y1, x2, y2] = [0.23, 1, 0.32, 1];
  const bez = (a: number, b: number, s: number) => 3 * a * s * (1 - s) ** 2 + 3 * b * s * s * (1 - s) + s ** 3;
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    if (bez(x1, x2, mid) < t) lo = mid;
    else hi = mid;
  }
  return bez(y1, y2, (lo + hi) / 2);
}
