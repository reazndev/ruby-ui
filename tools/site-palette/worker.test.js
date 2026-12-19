import assert from 'node:assert/strict';
import { test } from 'node:test';

import worker from './src/index.js';

const origin = 'https://ui.rubylabs.design';
const request = () =>
  new Request('https://example.org', {
    headers: { Origin: origin },
    method: 'POST',
    body: new URLSearchParams({ url: 'https://example.com', token: 'test' }),
  });
const env = {
  TURNSTILE_SECRET: 'test',
  VERIFY_LIMITER: { limit: async () => ({ success: true }) },
};

test('requires a secret and limits requests before contacting Turnstile', async () => {
  assert.equal((await worker.fetch(request(), {})).status, 503);
  const denied = { limit: async () => ({ success: false }) };
  assert.equal((await worker.fetch(request(), { ...env, VERIFY_LIMITER: denied })).status, 429);
});

test('checks the site, action and success before reading cached colors', async (t) => {
  const valid = { success: true, action: 'palette', hostname: new URL(origin).hostname };
  let result;
  t.mock.method(globalThis, 'fetch', async () => Response.json(result));
  for (const overrides of [
    { success: false },
    { action: 'other' },
    { hostname: 'other.example' },
  ]) {
    result = { ...valid, ...overrides };
    assert.equal((await worker.fetch(request(), env)).status, 403);
  }
  result = valid;
  const colors = { bg: '#123456', accent: null };
  const response = await worker.fetch(request(), { ...env, RESULTS: { get: async () => colors } });
  assert.deepEqual(await response.json(), colors);
});
