import assert from 'node:assert/strict';
import test from 'node:test';

import { exploreTarget } from './campaign.mjs';
import { affected, changedSections, dependencies, plan, routes } from './plan.mjs';
import { classify, report, StartupTimeout } from './results.mjs';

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

test('only major releases get a full PR sweep, even without changed components', () => {
  const ordinary = plan('changed', 'HEAD');
  assert.equal(ordinary.minutes, ordinary.targets.length ? 3 : 0);
  const release = plan('changed', 'HEAD', 0, true);
  assert.equal(release.minutes, 30);
  assert.deepEqual(new Set(release.targets.map((target) => target.route)), new Set(routes));
  assert.equal(plan('nightly', 'HEAD').minutes, 120);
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

test('only a driver startup timeout gets one longer attempt in a separate folder', async () => {
  const options = { dir: 'installation', seconds: 8, round: 2 };
  const attempts = [];
  const run = async (slot) => {
    attempts.push(slot);
    if (attempts.length === 1) {
      throw new StartupTimeout('Driver timed out');
    }
    return 'recorded';
  };
  assert.equal(await exploreTarget(run, options), 'recorded');
  assert.deepEqual(attempts, [options, { ...options, dir: 'installation/retry', seconds: 30 }]);
  for (const error of [new StartupTimeout('Still waiting'), new Error('Unreadable trace')]) {
    let calls = 0;
    await assert.rejects(
      exploreTarget(async () => {
        calls++;
        throw error;
      }, options),
      error,
    );
    assert.equal(calls, error instanceof StartupTimeout ? 2 : 1);
  }
});
