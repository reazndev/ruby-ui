import { describe, expect, it } from 'vitest';

import { segments } from './link-underline';

describe('link underline', () => {
  it('keeps the round caps inside the text width', () => {
    expect(segments(0, 30, 12, [])).toBe('M0.75 12H29.25');
  });

  it('leaves room for both caps around a descender', () => {
    expect(segments(0, 30, 12, [[9, 11]])).toBe('M0.75 12H7M13 12H29.25');
  });

  it('merges nearby cuts in visual order without drawing dots between them', () => {
    expect(
      segments(-20, 20, 24, [
        [1, 5],
        [-5, -1],
      ]),
    ).toBe('M-19.25 24H-7M7 24H19.25');
  });

  it('clips gaps at the ends of the line', () => {
    expect(
      segments(0, 20, 12, [
        [-1, 4],
        [14, 21],
      ]),
    ).toBe('M6 12H12');
  });
});
