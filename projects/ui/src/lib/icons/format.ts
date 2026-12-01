/*
 * The ruby-ui icon format, shared by the runtime and by tools/icons/build.mjs (which imports this
 * file directly, so keep it free of Angular imports and non-erasable TypeScript).
 *
 * Every icon is exactly RU_ICON_STROKES strokes of RU_ICON_SEGMENTS cubic segments in a 24×24 box,
 * so any icon can morph point by point into any other. See docs/icons.md.
 */

/** Strokes (open or closed subpaths) per icon. */
export const RU_ICON_STROKES = 10;
/** Cubic segments per stroke. */
export const RU_ICON_SEGMENTS = 16;
/** Points per stroke: the start point, then three per segment. */
export const RU_ICON_POINTS = RU_ICON_SEGMENTS * 3 + 1;

/** Where a drawing comes from. */
export type RuIconSource = 'lucide' | 'hugeicons';

/** One drawing of an icon. `data` holds only the used strokes, packed; empty strokes are implied. */
export interface RuIconDrawing {
  readonly source: RuIconSource;
  /** The icon's name in its source set (`home-01` in Hugeicons). */
  readonly ref: string;
  readonly data: string;
}

/**
 * A generated icon: one concept with up to one drawing per source set. `ru-icon` draws the one
 * for the active set (see `RuIconSet`) and falls back to the other.
 */
export interface RuIconData {
  readonly name: string;
  readonly lucide?: RuIconDrawing;
  readonly hugeicons?: RuIconDrawing;
}

// Each coordinate is stored in 12 bits as two characters: (value + OFFSET) * SCALE, rounded.
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const SCALE = 100;
const OFFSET = 4;
const CHARS_PER_STROKE = RU_ICON_POINTS * 4;

/** Packs strokes (each a flat [x0, y0, x1, y1, …] list of RU_ICON_POINTS points) into a string. */
export function encodeStrokes(strokes: readonly (readonly number[])[]): string {
  return strokes
    .flat()
    .map((v) => {
      const q = Math.round((v + OFFSET) * SCALE);
      if (q < 0 || q > 4095) throw new Error(`Coordinate ${v} is outside the icon range`);
      return ALPHABET[q >> 6] + ALPHABET[q & 63];
    })
    .join('');
}

/** Unpacks the used strokes of an icon. */
export function decodeStrokes(data: string): Float64Array[] {
  const index = (c: string) => ALPHABET.indexOf(c);
  return Array.from({ length: data.length / CHARS_PER_STROKE }, (_, s) => {
    const base = s * CHARS_PER_STROKE;
    return Float64Array.from({ length: RU_ICON_POINTS * 2 }, (_, i) => {
      const at = base + i * 2;
      return ((index(data[at]) << 6) | index(data[at + 1])) / SCALE - OFFSET;
    });
  });
}
