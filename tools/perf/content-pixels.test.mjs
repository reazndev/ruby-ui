import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import test from 'node:test';

import { identify } from './content-pixels.mjs';

const { PNG } = createRequire(import.meta.url)('playwright-core/lib/utilsBundle');
const fixture = (row, heading) => {
  const image = new PNG({ width: 80, height: 80 });
  image.data.fill(255);
  for (let y = 0; y < image.height; y++) {
    if (y < 20 ? !heading : !row) {
      continue;
    }
    for (let x = 10; x < 70; x += 4) {
      const i = 4 * (y * 80 + x);
      image.data.fill(0, i, i + 3);
    }
  }
  return PNG.sync.write(image);
};
const empty = fixture(false, false),
  final = fixture(true, true);
const region = { left: 5, right: 76, top: 25, bottom: 65 };
const frame = (stamp, png) => ({ stamp, data: png.toString('base64') });

test('ignores pre-click paint and a heading-only frame, accepts the actual row', () => {
  const frames = [frame(99, final), frame(140, final), frame(112, fixture(false, true))];
  const result = identify(empty, final, region, frames, 100);
  assert.equal(result.time, 40);
  assert.deepEqual(result.audit.scores, [
    [12, 0],
    [40, 1],
  ]);
  assert.deepEqual(result.image, final);
});

test('missing, unchanged or blank target never substitutes a timing', () => {
  assert.equal(identify(empty, final, region, [], 100).time, null);
  assert.equal(identify(final, final, region, [frame(120, final)], 100).time, null);
  assert.equal(identify(final, empty, region, [frame(120, empty)], 100).time, null);
  assert.equal(identify(empty, final, region, [frame(114, empty)], 100).time, null);
});
