/** A missing measurement, zero or NaN cannot serve as a scale or divisor. */
export function nonZeroOr(value: number | null | undefined, fallback: number): number {
  if (value === null || value === undefined || !isNonZero(value)) {
    return fallback;
  }
  return value;
}

export function isNonZero(value: number | null | undefined): boolean {
  return value !== null && value !== undefined && value !== 0 && !Number.isNaN(value);
}
