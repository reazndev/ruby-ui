import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { affected, dependencies, budget, changedSections, plan, routes } from './plan.mjs';
import { withDriverRetry } from './campaign.mjs';
import { EmptyTraceError, classify, report } from './results.mjs';

test('the weekly jobs cover the entire registry exactly once', () => {
  const shards = [0, 1].map((n) => plan('weekly', null, n));
  assert.equal(
    shards.reduce((n, s) => n + s.minutes, 0),
    480,
  );
  const scheduled = shards.flatMap((s) => s.targets.map((t) => t.route));
  assert.equal(new Set(scheduled).size, scheduled.length);
  assert.deepEqual(scheduled.sort(), [...routes].sort());
  assert.ok(scheduled.includes('dialog') && scheduled.includes(''));
});

test('consumer traversal stops at cycles and shared showcase chrome', () => {
  const kit = 'projects/showcase/src/app/kit/kit.ts';
  const graph = new Map([
    ['a', ['b', kit]],
    ['b', ['a', 'page']],
    [kit, ['other']],
  ]);
  assert.deepEqual(
    [...affected(['a'], graph)],
    [
      ['a', 0],
      ['b', 1],
      [kit, 1],
      ['page', 2],
    ],
  );
  assert.equal(affected([kit], graph).get('other'), 1);
});

test('changed and added example anchors skip untouched siblings', () => {
  const section = (title, content) => `<sc-section title="${title}">${content}</sc-section>`;
  const same = section('Default', 'button');
  const before = same + section('With search', 'one');
  const after = same + section('With search', 'two') + section('New: long list', 'three');
  assert.deepEqual(changedSections(before, after), ['with-search', 'new-long-list']);
  assert.deepEqual(changedSections(before, before), []);
});

test('a shared foundation gets thirty minutes', () => {
  assert.deepEqual(
    [1, 2, 12].map((n) => budget(n, false)),
    [5, 10, 15],
  );
  assert.equal(budget(1, true), 30);
});

test('only a matching head replay and clean exercised base establish a regression', () => {
  const hit = { issues: ['issue'], interactions: 2 };
  const clean = { issues: [], interactions: 2 };
  assert.equal(classify('issue', hit, clean), 'regression');
  assert.equal(classify('issue', hit, hit), 'existing');
  for (const [head, base] of [
    [null, clean],
    [hit, null],
    [clean, clean],
    [hit, { ...clean, interactions: 0 }],
    [hit, { ...hit, issues: ['other'] }],
  ]) {
    assert.equal(classify('issue', head, base), 'unconfirmed');
  }
});

test('unreached examples appear as coverage gaps even without errors', () => {
  const target = { route: 'dialog', section: 'long-content' };
  const text = report({ targets: [target] }, [
    { target, interactions: 0, states: [], results: [] },
  ]);
  assert.match(text, /Coverage gaps: \/dialog#long-content/);
  assert.doesNotMatch(text, /\| pass \|/);
});

test('height changes reach the affected examples through library imports', () => {
  const consumers = affected(['projects/ui/src/lib/effects/animate-height.ts'], dependencies());
  for (const page of ['fx-animate-height', 'pat-auth', 'field-upload']) {
    assert.ok(
      consumers.has('projects/showcase/src/app/pages/' + page + '/' + page + '-page.ts'),
      page,
    );
  }
});

test('only an empty trace from a driver timeout gets one longer attempt', async (t) => {
  const root = mkdtempSync(join(tmpdir(), 'ruby-driver-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const dir = join(root, '000-tabs');
  mkdirSync(dir);
  const log = join(dir, 'run.log');
  const timeout = 'time limit reached while waiting for driver, stopping';
  writeFileSync(log, 'finished');
  const empty = () => {
    throw new EmptyTraceError();
  };
  await assert.rejects(withDriverRetry(dir, 9, empty), EmptyTraceError);

  writeFileSync(log, timeout);
  const corrupt = () => {
    throw Error('Unreadable trace');
  };
  await assert.rejects(withDriverRetry(dir, 9, corrupt), /Unreadable trace/);

  const attempts = [];
  await assert.rejects(withDriverRetry(dir, 9, (seconds) => {
    attempts.push(seconds);
    writeFileSync(log, timeout);
    empty();
  }), EmptyTraceError);
  assert.deepEqual(attempts, [9, 30]);
  assert.equal(readFileSync(dir + '-timeout/run.log', 'utf8'), timeout);
});
