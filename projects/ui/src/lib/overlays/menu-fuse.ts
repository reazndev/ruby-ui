import { nonZeroOr } from '../foundations/numeric';
import { type Point, type ShapeGeometry } from '../foundations/shape/geometry';
import { type ShapeContext } from '../foundations/shape/kinds';

interface Rect {
  readonly x0: number;
  readonly y0: number;
  readonly x1: number;
  readonly y1: number;
}

/** Edges closer than this snap together, so panels that touch merge without a sliver. */
const SNAP = 0.75;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** The sorted, de-duplicated edges along one axis. */
const gridLines = (values: readonly number[]) =>
  [...values]
    .sort((a, b) => a - b)
    .reduce<number[]>(
      (lines, v) =>
        lines.length > 0 && v - lines[lines.length - 1] < SNAP ? lines : [...lines, v],
      [],
    );

/** The index of the grid line nearest to v. */
const lineOf = (lines: readonly number[], v: number) =>
  lines.reduce((best, line, i) => (Math.abs(line - v) < Math.abs(lines[best] - v) ? i : best), 0);

/**
 * The outline of the union of boxes: one clockwise outline per connected piece, with `radius` on
 * every convex corner and `join` on every concave one, so steps between boxes melt together.
 *
 * The boxes are cut into a grid along all their edges; the outline is the walk along the grid
 * edges that have a filled cell on one side and an empty one on the other.
 */
export function unionOutline(
  boxes: readonly Rect[],
  radius: number,
  join: number,
): ShapeGeometry[] {
  const xs = gridLines(boxes.flatMap((b) => [b.x0, b.x1]));
  const ys = gridLines(boxes.flatMap((b) => [b.y0, b.y1]));
  const cells = boxes.map((b) => ({
    i0: lineOf(xs, b.x0),
    i1: lineOf(xs, b.x1),
    j0: lineOf(ys, b.y0),
    j1: lineOf(ys, b.y1),
  }));
  const filled = (i: number, j: number) =>
    cells.some((c) => c.i0 <= i && i < c.i1 && c.j0 <= j && j < c.j1);

  // Directed boundary edges between grid vertices, with the filled side on the right (clockwise).
  const next = new Map<string, string[]>();
  const edge = (a: string, b: string) => next.set(a, [...(next.get(a) ?? []), b]);
  xs.slice(1).forEach((_, i) =>
    ys.slice(1).forEach((_, j) => {
      if (!filled(i, j)) {
        return;
      }
      if (!filled(i, j - 1)) {
        edge(`${i},${j}`, `${i + 1},${j}`);
      }
      if (!filled(i + 1, j)) {
        edge(`${i + 1},${j}`, `${i + 1},${j + 1}`);
      }
      if (!filled(i, j + 1)) {
        edge(`${i + 1},${j + 1}`, `${i},${j + 1}`);
      }
      if (!filled(i - 1, j)) {
        edge(`${i},${j + 1}`, `${i},${j}`);
      }
    }),
  );

  const outlines: ShapeGeometry[] = [];
  for (
    let start = next.keys().next().value;
    start !== undefined;
    start = next.keys().next().value
  ) {
    const loop: string[] = [];
    let at = start;
    while (next.has(at)) {
      loop.push(at);
      const [to, ...rest] = next.get(at)!;
      if (rest.length > 0) {
        next.set(at, rest);
      } else {
        next.delete(at);
      }
      at = to;
    }
    const points = loop
      .map((key) => key.split(',').map(Number))
      .map(([i, j]) => [xs[i], ys[j]] satisfies Point);
    const turn = (k: number) => {
      const [a, b, c] = [
        points[(k - 1 + points.length) % points.length],
        points[k],
        points[(k + 1) % points.length],
      ];
      return (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]);
    };
    const corners = points.map((p, k) => ({ p, turn: turn(k) })).filter((c) => c.turn !== 0);
    outlines.push({
      points: corners.map((c) => c.p),
      radii: corners.map((c) => (c.turn > 0 ? radius : join)),
    });
  }
  return outlines;
}

/** A submenu fused into the root menu's surface. */
export interface FusedPart {
  /** The row in the parent that opened it; the part grows out of this row. */
  readonly row: HTMLElement;
  /** The submenu's surface. */
  readonly panel: HTMLElement;
  /** The length that runs 0 (folded into the row) … 1 (open), animated with `RubyShape.animateTo()`. */
  readonly progress: string;
  /** Row and panel as last measured, so the part can fold away after the submenu has left the DOM. */
  boxes: { row: Rect; panel: Rect } | null;
  /** Folding back into its row; cleared when the submenu reopens before it is gone. */
  folding: boolean;
  setFolding(away: boolean): void;
  remember(boxes: NonNullable<FusedPart['boxes']>): void;
}

let uid = 0;

/** A new part, with its own progress length so parts can open and close at the same time. */
export const fusedPart = (row: HTMLElement, panel: HTMLElement): FusedPart => ({
  row,
  panel,
  progress: `--fuse-${++uid}`,
  boxes: null,
  folding: false,
  setFolding(away) {
    this.folding = away;
  },
  remember(boxes) {
    this.boxes = boxes;
  },
});

/**
 * The root menu's surface with its open submenus: the menu's box plus each submenu's box, every
 * submenu morphing out of the row that opened it as its progress runs 0 → 1. One outline, so one
 * fill, one edge light and one shadow. CSS: `--join-radius` is the concave radius of the joins.
 */
export function fusedShape(
  ctx: ShapeContext,
  host: HTMLElement,
  parts: readonly FusedPart[],
): ShapeGeometry[] {
  const own = host.getBoundingClientRect();
  const k = nonZeroOr(own.width / ctx.width, 1);
  const box = (el: HTMLElement): Rect => {
    const r = el.getBoundingClientRect();
    return {
      x0: (r.left - own.left) / k,
      y0: (r.top - own.top) / k,
      x1: (r.right - own.left) / k,
      y1: (r.bottom - own.top) / k,
    };
  };
  const grown = parts
    .map((part) => {
      if (part.panel.isConnected && part.row.isConnected) {
        part.remember({ row: box(part.row), panel: box(part.panel) });
      }
      return { part, boxes: part.boxes };
    })
    .filter((p): p is { part: FusedPart; boxes: NonNullable<FusedPart['boxes']> } => !!p.boxes)
    .map(({ part, boxes: { row, panel } }) => {
      const t = ctx.length(part.progress, 1);
      return {
        x0: lerp(row.x0, panel.x0, t),
        y0: lerp(row.y0, panel.y0, t),
        x1: lerp(row.x1, panel.x1, t),
        y1: lerp(row.y1, panel.y1, t),
      };
    });
  return unionOutline(
    [{ x0: 0, y0: 0, x1: ctx.width, y1: ctx.height }, ...grown],
    ctx.radii[0],
    ctx.length('--join-radius', 10),
  );
}
