import { describe, expect, it } from 'vitest';
import { RUBY_EASE, easeIo, easeOut } from './easing';
import { RUBY_BOUNCE, RubySpring, springCurve, springEasing } from './spring';

function expectForward(sample: (t: number) => number) {
  const values = Array.from({ length: 1001 }, (_, i) => sample(i / 1000));
  expect(values[0]).toBe(0);
  expect(values.at(-1)).toBe(1);
  expect(values.every((value, i) => i === 0 || value >= values[i - 1])).toBe(true);
}

describe('Eased motion', () => {
  it('approaches the endpoint without crossing it, even with legacy bounce values', () => {
    expectForward(easeIo);
    expectForward(easeOut);
    for (const bounce of [...Object.values(RUBY_BOUNCE), 0.12, 0.42, 1]) {
      expectForward(springCurve(bounce));
      expect(springEasing(bounce)).toBe(RUBY_EASE.out);
    }
  });

  it('stays between the current position and each new target after an interruption', () => {
    for (const delta of [-5, 0.01]) {
      const move = new RubySpring(0);
      move.to(100, 300, 0);
      const start = move.at(30);
      move.to(start + delta, 500, 30);
      expect(move.at(30)).toBe(start);
      expect(move.settled(529)).toBe(false);
      expect(move.settled(530)).toBe(true);
      const points = Array.from({ length: 501 }, (_, i) => move.at(30 + i));
      expect(points.every((v, i) => i === 0 || (v - points[i - 1]) * delta >= 0)).toBe(true);
      expect(points.at(-1)).toBe(start + delta);
    }
  });

  it('lands immediately at Instant speed', () => {
    const move = new RubySpring(1);
    move.to(0, 0, 10);
    expect(move.at(10)).toBe(0);
    expect(move.settled(10)).toBe(true);
  });
});
