import { shapePath } from '../../foundations/shape/geometry';

/** Corner smoothing of the base preset (`--smooth`). */
const SMOOTH = 0.6;

/**
 * A G2 rounded rectangle centred on (cx, cy), from the shape engine's geometry. A radius of half
 * the shorter side comes out as a true circle or pill.
 */
export function g2Rect(width: number, height: number, radius: number, cx = 0, cy = 0): string {
  const w = Math.max(0.5, width) / 2;
  const h = Math.max(0.5, height) / 2;
  const r = Math.min(radius, w, h);
  return shapePath(
    {
      points: [
        [cx - w, cy - h],
        [cx + w, cy - h],
        [cx + w, cy + h],
        [cx - w, cy + h],
      ],
      radii: [r, r, r, r],
    },
    SMOOTH,
  );
}

/** The same rectangle with its top-left at (0, 0), for `clip-path: path()` on a box of that size. */
export function g2Box(width: number, height: number, radius: number): string {
  return g2Rect(width, height, radius, width / 2, height / 2);
}

/** The cursor moves by transform. Only a change of shape needs a new SVG path. */
export function cursorOutline(path: SVGPathElement): (w: number, h: number, r: number) => void {
  let width: number;
  let height: number;
  let radius: number;
  return (w: number, h: number, r: number) => {
    if (w === width && h === height && r === radius) {
      return;
    }
    path.setAttribute('d', g2Rect(w, h, r));
    width = w;
    height = h;
    radius = r;
  };
}
