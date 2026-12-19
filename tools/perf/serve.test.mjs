import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

import { startShowcase } from './serve.mjs';

test('parallel builds use their own ports and fail closed on a missing build', async (t) => {
  const sites = [];
  for (const name of ['a', 'b']) {
    const root = mkdtempSync(join(tmpdir(), 'ruby-site-'));
    t.after(() => rmSync(root, { recursive: true, force: true }));
    await assert.rejects(startShowcase(root), /Missing index/);
    writeFileSync(join(root, 'index.html'), name);
    const site = await startShowcase(root);
    t.after(site.stop);
    sites.push(site);
    const response = await fetch(site.origin);
    assert.equal(response.headers.get('x-showcase-run'), site.id);
    assert.equal(await response.text(), name);
  }
  assert.notEqual(sites[0].origin, sites[1].origin);
  await assert.rejects(startShowcase('tools/consumer/app', Number(new URL(sites[0].origin).port)), {
    code: 'EADDRINUSE',
  });
});
