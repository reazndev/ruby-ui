import { describe, expect, it } from 'vitest';
import { ArrowState, arrowAt } from './arrow';

const top: ArrowState = { side: 'top', center: 80, scale: 1 };
const bottom: ArrowState = { side: 'bottom', center: 96, scale: 1 };

describe('hover card arrow', () => {
  it('retracts on the original edge before growing on the opposite edge', () => {
    expect(arrowAt(top, bottom, 0)).toEqual(top);
    expect(arrowAt(top, bottom, 0.25)).toMatchObject({ side: 'top', scale: expect.closeTo(0.5) });
    expect(arrowAt(top, bottom, 0.5)?.scale).toBe(0);
    expect(arrowAt(top, bottom, 0.75)).toMatchObject({ side: 'bottom', scale: expect.closeTo(0.5) });
    expect(arrowAt(top, bottom, 1)).toEqual(bottom);
  });

  it('leaves the plain half of the glide flat in both directions', () => {
    expect(arrowAt(null, bottom, 0.25)).toBeNull();
    expect(arrowAt(bottom, null, 0.75)).toBeNull();
    expect(arrowAt(null, bottom, 0.75)?.scale).toBeCloseTo(0.5);
    expect(arrowAt(bottom, null, 0.25)?.scale).toBeCloseTo(0.5);
  });

  it('slides along one edge without retracting', () => {
    const halfway = arrowAt(top, { ...top, center: 120 }, 0.5);
    expect(halfway?.center).toBeCloseTo(100);
    expect(halfway?.scale).toBe(1);
  });

  it('continues from the visible arrow when a glide reverses', () => {
    const partial = arrowAt(top, bottom, 0.25);
    expect(arrowAt(partial, top, 0)).toEqual(partial);
    expect(arrowAt(partial, top, 1)).toEqual(top);
  });
});
