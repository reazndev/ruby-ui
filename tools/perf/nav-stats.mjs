/** Nearest-rank p90. Failed attempts rank last rather than disappearing from a tail. */
export function summarize(samples) {
  if (!samples.length) {
    throw new Error('No navigation samples');
  }
  const valid = samples.filter((sample) => Number.isFinite(sample.paint) && !sample.error);
  const times = valid.map((sample) => sample.paint).sort((a, b) => a - b);
  const n = samples.length;
  const median = ((times[(n - 1) >> 1] ?? Infinity) + (times[n >> 1] ?? Infinity)) / 2;
  return {
    attempts: n,
    missed: n - times.length,
    median: Number.isFinite(median) ? median : null,
    p90: times[Math.ceil(0.9 * n) - 1] ?? null,
    max: times[n - 1] ?? null,
    under50: times.filter((v) => v < 50).length,
  };
}
