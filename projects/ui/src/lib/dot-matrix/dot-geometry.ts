/** A cell on the grid. */
export interface DotCell {
  x: number;
  y: number;
}

/**
 * Cells of a one-dot ring on a `size`×`size` grid, clockwise from 12 o'clock. Used by the orbit
 * loader, the progress ring and the countdown ring, so they share one circle.
 */
export function ringCells(size: number): DotCell[] {
  const c = (size - 1) / 2;
  const cells: (DotCell & { a: number })[] = [];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (Math.abs(Math.hypot(x - c, y - c) - c) < 0.5) {
        const a = Math.atan2(x - c, c - y);
        cells.push({ x, y, a: a < -1e-9 ? a + Math.PI * 2 : a });
      }
    }
  }
  return cells.sort((p, q) => p.a - q.a).map(({ x, y }) => ({ x, y }));
}

/**
 * A closed path through every cell of a grid with an even number of rows: across the top, back and
 * forth over the other columns, then up the first column.
 */
export function snakeCells(cols: number, rows: number): DotCell[] {
  const top = Array.from({ length: cols }, (_, x) => ({ x, y: 0 }));
  const body = Array.from({ length: rows - 1 }, (_, k) => {
    const y = k + 1;
    const xs = Array.from({ length: cols - 1 }, (_, i) => i + 1);
    return (k % 2 === 0 ? xs.reverse() : xs).map((x) => ({ x, y }));
  }).flat();
  const back = Array.from({ length: rows - 1 }, (_, k) => ({ x: 0, y: rows - 1 - k }));
  return [...top, ...body, ...back];
}

/** A mask that keeps only the given cells. */
export function cellMask(cells: readonly DotCell[]): (x: number, y: number) => boolean {
  const keys = new Set(cells.map((c) => `${c.x},${c.y}`));
  return (x, y) => keys.has(`${x},${y}`);
}

/** A mask of the round disc that fits a `size`×`size` grid. */
export function discMask(size: number): (x: number, y: number) => boolean {
  const c = (size - 1) / 2;
  return (x, y) => Math.hypot(x - c, y - c) <= c + 0.5;
}
