import type { ShapeGeometry } from './geometry';

/**
 * A bounded memo: the value for `key`, computed once and kept while it stays among the `size` most
 * recently used. Pages repeat the same few surfaces (buttons of one size, cards of one width), so
 * their paths are worked out once.
 */
export function lru<T>(size: number): (key: string, compute: () => T) => T {
  const cache = new Map<string, T>();
  let latest: string | undefined;
  return (key, compute) => {
    const hit = cache.get(key);
    if (hit !== undefined && key === latest) {
      return hit;
    }
    latest = key;
    if (hit !== undefined) {
      // Map keeps insertion order, so re-adding marks the key as the most recent.
      cache.delete(key);
      cache.set(key, hit);
      return hit;
    }
    const value = compute();
    cache.set(key, value);
    if (cache.size > size) {
      cache.delete(cache.keys().next().value!);
    }
    return value;
  };
}

function outlineKey({ points, radii }: ShapeGeometry): string {
  let key = '';
  for (const [x, y] of points) {
    key += `${x},${y} `;
  }
  return key + '/' + radii.join(' ');
}

// Runs of equal controls can reuse the key itself. Copy the numbers so a custom
// kind that mutates its points between frames cannot change the previous key.
interface RectKey {
  width: number;
  height: number;
  radius: number;
  smooth: number;
  ringOffset: number;
  key: string;
}

let lastRect: RectKey | undefined;

function uniformRect({ points, radii }: ShapeGeometry): boolean {
  if (points.length !== 4 || radii.length !== 4) {
    return false;
  }
  const [a, b, c, d] = points;
  return (
    a[0] === 0 &&
    a[1] === 0 &&
    b[1] === 0 &&
    d[0] === 0 &&
    b[0] === c[0] &&
    d[1] === c[1] &&
    radii[1] === radii[0] &&
    radii[2] === radii[0] &&
    radii[3] === radii[0]
  );
}

export function drawingKey(
  outlines: readonly ShapeGeometry[],
  smooth: number,
  ringOffset: number,
): string {
  if (outlines.length !== 1 || !uniformRect(outlines[0])) {
    return `${smooth} ${ringOffset} ${outlines.map(outlineKey).join(' | ')}`;
  }
  const [width, height] = outlines[0].points[2];
  const radius = outlines[0].radii[0];
  if (
    lastRect?.width === width &&
    lastRect.height === height &&
    lastRect.radius === radius &&
    lastRect.smooth === smooth &&
    lastRect.ringOffset === ringOffset
  ) {
    return lastRect.key;
  }
  const key = `r${width} ${height} ${radius} ${smooth} ${ringOffset}`;
  lastRect = { width, height, radius, smooth, ringOffset, key };
  return key;
}
