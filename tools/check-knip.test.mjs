import { expect, test } from 'bun:test';

import { newFindings } from './check-knip.mjs';

const issue = { file: 'src/profile.ts', exports: [{ name: 'title', line: 42 }] };
const known = ['exports src/profile.ts title'];

test('moving an export does not create a new finding', () => {
  expect(newFindings({ issues: [issue] }, known)).toEqual([]);
});

test('a fixed finding cannot offset a new one', () => {
  const next = { ...issue, file: 'src/account.ts' };
  expect(newFindings({ issues: [next] }, known)).toEqual(['exports src/account.ts title']);
});

test('a new issue for the same symbol still fails', () => {
  const next = { ...issue, types: [{ name: 'title' }] };
  expect(newFindings({ issues: [next] }, known)).toEqual(['types src/profile.ts title']);
});
