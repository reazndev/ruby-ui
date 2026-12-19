/*
 * The glyph atlas of Living ASCII. Framework-free.
 *
 * Ported from living-ascii by Yusen (MIT, https://github.com/yusen-dev/living-ascii).
 * Each cell is a 5×7 bitmap. Cells over strands get a stroke turned to the strands' heading
 * (8 angles × 4 weights); cells with no clear direction get a density ramp. Each stroke weight
 * lights about the same number of pixels at every angle, so flat strands do not read darker than
 * slanted ones.
 */

export const GLYPH_W = 5;
export const GLYPH_H = 7;
export const STROKE_ANGLES = 8;

/** Hand-drawn 5×7 bitmaps, dark to bright, rows top-down. The last column and the top row stay blank as spacing. */
const RAMP: ReadonlyArray<readonly string[]> = [
  ['.....', '.....', '.....', '.....', '.....', '.....', '.....'],
  ['.....', '.....', '.....', '.....', '.....', '..#..', '.....'],
  ['.....', '.....', '..#..', '.....', '.....', '..#..', '.....'],
  ['.....', '.....', '.....', '.###.', '.....', '.....', '.....'],
  ['.....', '.....', '..#..', '.###.', '..#..', '.....', '.....'],
  ['.....', '.....', '.###.', '.....', '.###.', '.....', '.....'],
  ['.....', '.....', '..##.', '.#..#', '.#..#', '..##.', '.....'],
  ['.....', '..#..', '#.#.#', '.###.', '#.#.#', '..#..', '.....'],
  ['.....', '.#.#.', '#####', '.#.#.', '#####', '.#.#.', '.....'],
  ['..##.', '.#..#', '.#.##', '.#.##', '.#...', '..###', '.....'],
];

/** [half length, lit pixels], light to heavy. */
const WEIGHTS: ReadonlyArray<readonly [number, number]> = [
  [1.6, 3],
  [3.6, 6],
  [3.6, 10],
  [3.6, 14],
];

export interface GlyphAtlas {
  /** One byte per pixel, glyphs side by side, rows bottom-up (GL order). */
  readonly bytes: Uint8Array;
  readonly width: number;
  readonly count: number;
  /** How many ramp glyphs come before the strokes. */
  readonly ramp: number;
  /** The share of its cell each glyph lights, for the color solve. */
  readonly covers: Float32Array;
}

type Bitmap = readonly string[];

/** A stroke at `theta` (y up) inside the 4×6 box, rows bottom-up. Centred on a pixel, so a one-pixel line stays one pixel wide. */
function stroke(theta: number, halfLen: number, halfThick: number): Bitmap {
  const dx = Math.cos(theta);
  const dy = Math.sin(theta);
  return Array.from({ length: GLYPH_H }, (_, y) =>
    Array.from({ length: GLYPH_W }, (_, x) => {
      if (x === GLYPH_W - 1 || y === 0) {
        return '.';
      }
      let hit = 0;
      for (let sy = 0; sy < 4; sy++) {
        for (let sx = 0; sx < 4; sx++) {
          const px = x + (sx + 0.5) / 4 - 1.5;
          const py = y + (sy + 0.5) / 4 - 3.5;
          if (Math.abs(-px * dy + py * dx) <= halfThick && Math.abs(px * dx + py * dy) <= halfLen) {
            hit++;
          }
        }
      }
      return hit >= 5 ? '#' : '.';
    }).join(''),
  );
}

const lit = (g: Bitmap): number => g.join('').split('#').length - 1;

/** The stroke that lights closest to `target` pixels while still reading as a line. */
function fitStroke(theta: number, halfLen: number, target: number): Bitmap {
  let best = stroke(theta, halfLen, 0.2);
  let bestCost = Infinity;
  for (let hl = 0.8; hl <= 4.6; hl += 0.1) {
    for (let ht = 0.2; ht <= hl * 0.5; ht += 0.05) {
      const g = stroke(theta, hl, ht);
      const cost = Math.abs(lit(g) - target) * 10 + Math.abs(hl - halfLen) + ht * 0.1;
      if (cost < bestCost) {
        [best, bestCost] = [g, cost];
      }
    }
  }
  return best;
}

let cached: GlyphAtlas | null = null;

/** Builds the atlas once (about 20 ms) and shares it between every instance. */
export function glyphAtlas(): GlyphAtlas {
  if (cached) {
    return cached;
  }
  const strokes = WEIGHTS.flatMap(([halfLen, target]) =>
    Array.from({ length: STROKE_ANGLES }, (_, b) =>
      fitStroke((b / STROKE_ANGLES) * Math.PI, halfLen, target),
    ),
  );
  const glyphs = [...RAMP.map((g) => [...g].reverse()), ...strokes];
  const width = GLYPH_W * glyphs.length;
  const bytes = new Uint8Array(width * GLYPH_H);
  glyphs.forEach((g, gi) =>
    g.forEach((row, y) =>
      [...row].forEach((c, x) => c === '#' && (bytes[y * width + gi * GLYPH_W + x] = 255)),
    ),
  );
  cached = {
    bytes,
    width,
    count: glyphs.length,
    ramp: RAMP.length,
    covers: Float32Array.from(glyphs, (g) => lit(g) / (GLYPH_W * GLYPH_H)),
  };
  return cached;
}
