import { describe, expect, it } from 'vitest';

import { nonZeroOr } from './numeric';

describe('nonZeroOr', () => {
  it('uses the default for missing measures, invalid CSS and zero divisors', () => {
    expect.hasAssertions();
    for (const value of [null, undefined, Number.NaN, 0, -0]) {
      expect(nonZeroOr(value, 1)).toBe(1);
    }
  });

  it('preserves negative offsets and fractional values', () => {
    expect(nonZeroOr(-2, 1)).toBe(-2);
    expect(nonZeroOr(0.25, 1)).toBe(0.25);
  });
});
