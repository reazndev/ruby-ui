/*
 * Shape helpers for media. Framework-free.
 */
import { type ShapeGeometry, shapePath } from '../foundations/shape/geometry';

/** A G2 rounded rectangle as a CSS `path()` for clip-path, for media that animates its own box. */
export function roundedClip(width: number, height: number, radius: number, smooth: number): string {
  const r = Math.max(0, Math.min(radius, width / 2, height / 2));
  const g: ShapeGeometry = {
    points: [
      [0, 0],
      [width, 0],
      [width, height],
      [0, height],
    ],
    radii: [r, r, r, r],
  };
  return `path('${shapePath(g, smooth)}')`;
}
