/** How many sample rows a data component lays out while its first load runs. */
export const SAMPLE_COUNT = 5;

/** The indexes the sample rows render from. */
export const SAMPLE_ROWS: readonly number[] = Array.from({ length: SAMPLE_COUNT }, (_, i) => i);

const TEXT = 'Sample text for a row';

/**
 * Text for one cell of a sample row while loading. The skeleton draws a bar the size of this text,
 * so the lengths vary by row and column the way real data does, and stay the same on every render.
 */
export function sampleText(row: number, col = 0, numeric = false): string {
  return numeric ? '0'.repeat(3 + ((row + col) % 3)) : TEXT.slice(0, 6 + ((row * 7 + col * 5) % 10));
}
