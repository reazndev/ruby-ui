import { expect, it } from 'vitest';

import { offsetGeometry, type ShapeGeometry, shapePath } from './geometry';
import { drawingKey } from './memo';

const rectangle = (width: number, height: number, radius: number): ShapeGeometry => ({
  points: [
    [0, 0],
    [width, 0],
    [width, height],
    [0, height],
  ],
  radii: [radius, radius, radius, radius],
});

it('fits a rectangle like the general path with a redundant edge point', () => {
  expect.hasAssertions();
  for (const radius of [0, 6.25, 14, 999]) {
    const rect = rectangle(80.75, 36.5, radius);
    const split: ShapeGeometry = {
      points: [rect.points[0], [20, 0], ...rect.points.slice(1)],
      radii: [radius, ...rect.radii],
    };
    for (const smooth of [0, 0.6, 1]) {
      expect(shapePath(rect, smooth)).toBe(shapePath(split, smooth));
    }
    for (const offset of [-20, -1.75, 0, 2.5]) {
      expect(offsetGeometry(rect, offset)).toEqual(offsetGeometry(split, offset));
    }
  }
});

it('recomputes a cached key when a custom kind edits its rectangle in place', () => {
  const radii = [8, 8, 8, 8];
  const outline = { ...rectangle(40, 30, 8), radii };
  const key = () => drawingKey([outline], 0.6, 2);
  const original = key();
  radii.fill(9);
  expect(key()).not.toBe(original);
  radii.fill(8);
  expect(key()).toBe(original);
  radii[1] = 9;
  expect(key()).not.toBe(original);
});
