// RUBY_SPEEDS in motion.ts is the source of every speed factor; $speeds in _tokens.scss mirrors it
// for the CSS. This keeps the two from drifting.
//
//   node --test tools/tokens/speeds.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const read = (path) => readFileSync(new URL(`../../projects/ui/${path}`, import.meta.url), 'utf8');

test('$speeds in _tokens.scss matches the RUBY_SPEEDS factors', () => {
  const table = read('src/lib/foundations/motion/motion.ts').match(
    /RUBY_SPEEDS = \[([\s\S]*?)\] as const/,
  )[1];
  const factors = [...table.matchAll(/factor: ([\d.]+)/g)].map(([, factor]) => Number(factor));
  const speeds = read('styles/_tokens.scss')
    .match(/\$speeds: \(([^)]*)\)/)[1]
    .split(',')
    .map(Number);
  assert.equal(factors.length, 4);
  assert.deepEqual(speeds, factors);
});
