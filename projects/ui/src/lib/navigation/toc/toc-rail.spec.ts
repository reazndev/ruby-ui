import { describe, expect, it } from 'vitest';

import { tocRailPath } from './toc-rail';

describe('TOC progress rail', () => {
  it('runs straight through links of one level and ends each fill at the centre of its link', () => {
    const { d, ends } = tocRailPath([
      { top: 0, bottom: 30, level: 1 },
      { top: 31, bottom: 61, level: 1 },
    ]);
    expect(d).toBe('M4 5 L4 25 L4 36 L4 56');
    expect(ends).toEqual([10, 41]);
  });

  it('bends into the subsection indent and back out', () => {
    const { d, ends } = tocRailPath([
      { top: 0, bottom: 30, level: 1 },
      { top: 31, bottom: 61, level: 2 },
      { top: 62, bottom: 92, level: 1 },
    ]);
    expect(d).toContain('C4 30.5 14 30.5 14 36');
    expect(d).toContain('C14 61.5 4 61.5 4 67');
    // The S is longer than the straight drop it replaces.
    expect(ends[1] - ends[0]).toBeGreaterThan(31);
    expect(ends[2] - ends[1]).toBeCloseTo(ends[1] - ends[0], 5);
  });

  it('draws nothing without links', () => {
    expect(tocRailPath([])).toEqual({ d: '', ends: [] });
  });
});
