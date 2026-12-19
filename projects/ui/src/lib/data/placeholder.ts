/** The indexes sample rows render from while a first load runs: a table's or timeline's worth by default. */
export const sampleRows = (count = 5): readonly number[] =>
  Array.from({ length: count }, (_, i) => i);

const TEXT = 'Sample row';

/**
 * Text for one cell of a sample row while loading. The skeleton draws a bar the size of this text,
 * so the lengths vary by row and column the way real data does and stay the same on every render.
 * They stay short, so auto-sized columns move little when the real rows replace them.
 */
export function sampleText(row: number, col = 0, numeric = false): string {
  return numeric ? '0'.repeat(2 + ((row + col) % 3)) : TEXT.slice(0, 4 + ((row * 3 + col * 5) % 7));
}
