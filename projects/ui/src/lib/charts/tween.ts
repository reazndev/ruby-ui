/*
 * Number tweens for chart data: the charts animate their data, not their paths, so every mark,
 * tick and label follows the same values. Framework-free.
 */

export type Matrix = ReadonlyArray<readonly number[]>;

/** A row resampled to `n` values along its length, so a 7-point series can morph into a 30-point one. */
function resample(row: readonly number[], n: number): number[] {
  if (row.length === n) {
    return [...row];
  }
  if (row.length === 0) {
    return Array<number>(n).fill(0);
  }
  if (row.length === 1 || n === 1) {
    return Array<number>(n).fill(row[0]);
  }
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
  set(
    to: Matrix,
    now: number,
    duration: number,
    options: { from?: Matrix; stagger?: number } = {},
  ): void {
    const current = options.from ?? this.at(now);
    this.from = to.map((row, i) => resample(current[i] ?? row.map(() => 0), row.length));
    this.to = to;
    this.start = now;
    this.duration = duration;
    this.stagger = duration > 0 ? (options.stagger ?? 0) : 0;
  }

  /** When the last column arrives. */
  get end(): number {
    const cols = this.to.reduce((max, r) => Math.max(max, r.length), 0);
    return this.start + this.duration + this.stagger * Math.max(0, cols - 1);
  }

  at(now: number): Matrix {
    if (this.duration <= 0 || now >= this.end) {
      return this.to;
    }
    return this.to.map((row, r) =>
      row.map((v, i) => {
        const t = Math.min(1, Math.max(0, (now - this.start - this.stagger * i) / this.duration));
        const a = this.from[r][i];
        return a + (v - a) * this.curve(t);
      }),
    );
  }
}
