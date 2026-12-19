import assert from 'node:assert/strict';
import test from 'node:test';

import { summarize } from './nav-stats.mjs';

const series = (...times) => times.map((paint) => ({ paint }));

test('nearest rank, even median and strict 50 ms budget', () => {
  const samples = series(90, 80, 53, 35, 40, 50, 60, 70, 20, 10);
  assert.deepEqual(summarize(samples), {
    attempts: 10,
    missed: 0,
    median: 51.5,
    p90: 80,
    max: 90,
    under50: 4,
  });
});

test('uses individual navigations and ranks errors and timeouts last', () => {
  const samples = [...series(12, 14, 200), ...series(15, 16, 17)];
  assert.equal(summarize(samples).p90, 200);
  assert.equal(summarize([...samples, { error: 'timeout' }]).p90, null);
  assert.equal(summarize([...series(12, 12, 12, 12, 12, 12, 12, 12, 12), {}]).p90, 12);
  assert.equal(summarize([{ paint: 2, error: 'failed' }, {}]).median, null);
  assert.throws(() => summarize([]));
});
