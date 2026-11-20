/**
 * One picture on a dot grid: a level 0..1 and a palette color index per dot, row by row.
 * Frames are cheap values; build a new one per state and hand it to the engine.
 */
export class DotFrame {
  readonly level: Float32Array;
  readonly color: Uint8Array;

  constructor(
    readonly cols: number,
    readonly rows: number,
  ) {
    this.level = new Float32Array(cols * rows);
    this.color = new Uint8Array(cols * rows);
  }

  /** Builds a frame from a function of the cell. Return a level, or `[level, color]`. */
  static of(cols: number, rows: number, fill: (x: number, y: number) => number | readonly [number, number]): DotFrame {
    const frame = new DotFrame(cols, rows);
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const v = fill(x, y);
        if (typeof v === 'number') frame.set(x, y, v);
        else frame.set(x, y, v[0], v[1]);
      }
    }
    return frame;
  }

  /**
   * Parses rows of characters: `.` or space is off, `#` is lit in color 0, `1`–`3` are lit in that
   * color, `+` is half lit in color 0. Rows may differ in length; the widest sets the width.
   */
  static parse(lines: readonly string[]): DotFrame {
    const cols = Math.max(...lines.map((l) => l.length));
    return DotFrame.of(cols, lines.length, (x, y) => {
      const ch = lines[y][x] ?? '.';
      if (ch === '#') return 1;
      if (ch === '+') return 0.5;
      if (ch >= '1' && ch <= '3') return [1, +ch];
      return 0;
    });
  }

  get(x: number, y: number): number {
    return this.inside(x, y) ? this.level[y * this.cols + x] : 0;
  }

  /** Sets one dot. Cells outside the grid are ignored, so callers can draw shapes that clip. */
  set(x: number, y: number, level = 1, color = 0): this {
    if (this.inside(x, y)) {
      const i = y * this.cols + x;
      this.level[i] = level;
      this.color[i] = color;
    }
    return this;
  }

  /** Copies the lit dots of `src` onto this frame at an offset, optionally recolored. */
  draw(src: DotFrame, ox = 0, oy = 0, color?: number): this {
    for (let y = 0; y < src.rows; y++) {
      for (let x = 0; x < src.cols; x++) {
        const i = y * src.cols + x;
        if (src.level[i] > 0) this.set(x + ox, y + oy, src.level[i], color ?? src.color[i]);
      }
    }
    return this;
  }

  /** A copy with every lit dot recolored. */
  tint(color: number): DotFrame {
    return new DotFrame(this.cols, this.rows).draw(this, 0, 0, color);
  }

  /** A copy turned a quarter turn clockwise `turns` times. Only for square frames. */
  rotate(turns = 1): DotFrame {
    const n = this.cols;
    let out: DotFrame = this;
    for (let k = 0; k < ((turns % 4) + 4) % 4; k++) {
      const src = out;
      out = DotFrame.of(n, n, (x, y) => [src.get(y, n - 1 - x), src.color[(n - 1 - x) * n + y]]);
    }
    return out;
  }

  private inside(x: number, y: number): boolean {
    return x >= 0 && y >= 0 && x < this.cols && y < this.rows;
  }
}

/** A stable pseudo-random number in 0..1 for a cell, so dissolves look random but repeat. */
export function dotHash(x: number, y: number, seed = 0): number {
  const s = Math.sin(x * 12.9898 + y * 78.233 + seed * 37.719) * 43758.5453;
  return s - Math.floor(s);
}

/** Solves a CSS cubic-bezier for use in canvas animation, so JS motion matches the CSS tokens. */
export function cubicBezier(x1: number, y1: number, x2: number, y2: number): (t: number) => number {
  const bez = (a: number, b: number, t: number) => 3 * a * (1 - t) ** 2 * t + 3 * b * (1 - t) * t * t + t ** 3;
  const slope = (a: number, b: number, t: number) => 3 * a * (1 - t) ** 2 + 6 * (b - a) * (1 - t) * t + 3 * (1 - b) * t * t;
  return (x) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 6; i++) {
      const d = slope(x1, x2, t);
      if (Math.abs(d) < 1e-6) break;
      t -= (bez(x1, x2, t) - x) / d;
    }
    return bez(y1, y2, Math.min(1, Math.max(0, t)));
  };
}

/** The `--ease-out` and `--ease-io` tokens as functions. */
export const DOT_EASE = {
  out: cubicBezier(0.23, 1, 0.32, 1),
  io: cubicBezier(0.65, 0, 0.35, 1),
} as const;
