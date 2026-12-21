import assert from 'node:assert/strict';
import { test } from 'node:test';

import worker from './src/index.js';

const origin = 'https://ui.rubylabs.design';
const request = () =>
  new Request('https://example.org', {
    headers: { Origin: origin },
    method: 'POST',
    body: new URLSearchParams({ url: 'https://example.com' }),
  });
const env = {
  REQUEST_LIMITER: { limit: async () => ({ success: true }) },
};

test('limits requests before reading cached colors', async () => {
  const denied = { limit: async () => ({ success: false }) };
  assert.equal((await worker.fetch(request(), { ...env, REQUEST_LIMITER: denied })).status, 429);
});

test('returns cached colors without a browser', async () => {
  const colors = { bg: '#123456', accent: null };
  const response = await worker.fetch(request(), { ...env, RESULTS: { get: async () => colors } });
  assert.deepEqual(await response.json(), colors);
});
