import { expect, it } from 'vitest';

import { ditherDiffuse, ditherOrdered } from './dither';
import { bayer } from './noise';
import { Luminance } from './source';

const shades = Float32Array.from([0, 0.28, 0.35, 0.75, 0.8, 0.35, 0.6, 0.3, 0.4, 0.65, 0.4, 1]);

it('writes palette indices into the supplied buffer for each dithering algorithm', () => {
  const result = new Uint8Array(shades.length);
  ditherOrdered(shades, 4, 2, bayer(2), result);
  expect([...result]).toEqual([0, 0, 1, 1, 0, 0, 0, 0, 1, 1, 1, 1]);
  ditherDiffuse(shades.slice(), 4, 2, 'atkinson', result);
  expect([...result]).toEqual([0, 0, 0, 1, 1, 0, 1, 0, 0, 1, 1, 1]);
  ditherDiffuse(shades.slice(), 4, 2, 'floyd-steinberg', result);
  expect([...result]).toEqual([0, 0, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1]);
});

it('eases the contrast range between live frames and measures stills independently', () => {
  const meter = new Luminance();
  meter.values = new Float32Array(2);
  const still = Uint8ClampedArray.of(0, 0, 0, 255, 128, 128, 128, 255);
  meter.measure(Uint8ClampedArray.of(0, 0, 0, 255, 255, 255, 255, 255), true);
  meter.measure(still, true);
  expect(meter.values[1]).toBeCloseTo(128 / (255 + (128 - 255) * 0.1));
  meter.measure(still);
  expect([...meter.values]).toEqual([0, 1]);
});
