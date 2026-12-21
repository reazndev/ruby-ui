import { describe, expect, it } from 'vitest';

import { dragVelocity, rubberBand, tween, undoRubberBand } from './drag';
import { easeOut } from './easing';

describe('Drag helpers', () => {
  it('damps a drag past the end and never passes the limit', () => {
    expect(rubberBand(0, 100)).toBe(0);
    const reach = [10, 50, 200, 1000, 100000].map((over) => rubberBand(over, 100));
    expect(reach.every((r, i) => r > 0 && r < 100 && (i === 0 || r > reach[i - 1]))).toBe(true);
    expect(reach[0]).toBeLessThan(10);
    expect(rubberBand(-50, 100)).toBe(-rubberBand(50, 100));
    expect(rubberBand(0, 0)).toBe(0);
  });

  it('finds the drag distance behind a rubber band', () => {
    expect.hasAssertions();
    [0, 30, -80, 400].forEach((over) =>
      expect(undoRubberBand(rubberBand(over, 100), 100)).toBeCloseTo(over),
    );
    expect(undoRubberBand(0, 0)).toBe(0);
  });

  it('reads the speed from the first and last sample', () => {
    expect(dragVelocity([], 0)).toBe(0);
    expect(dragVelocity([[0, 0]], 0)).toBe(0);
    expect(
      dragVelocity(
        [
          [0, 10],
          [40, 30],
          [80, 50],
        ],
        80,
      ),
    ).toBe(0.5);
    expect(
      dragVelocity(
        [
          [0, 50],
          [50, 0],
        ],
        50,
      ),
    ).toBe(-1);
  });

  it('has no speed left once the pointer rested before the release', () => {
    const fast = [
      [0, 0],
      [40, 80],
    ] as const;
    expect(dragVelocity(fast, 50)).toBe(2);
    expect(dragVelocity(fast, 600)).toBe(0);
  });

  it('lands at once at Instant', () => {
    const seen: number[] = [];
    let done = false;
    tween(
      0,
      easeOut,
      (p) => seen.push(p),
      () => (done = true),
    );
    expect(seen).toEqual([1]);
    expect(done).toBe(true);
  });
});
