import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { resolve } from 'node:path';
import { createInterface } from 'node:readline';

export const cli = resolve('node_modules/.bin/bombadil');

export class StartupTimeout extends Error {}

function hitDemo(previous, hit) {
  return previous?.targets?.some(
    (b) => hit && hit.x >= b.left && hit.x <= b.right && hit.y >= b.top && hit.y <= b.bottom,
  );
}

function interacted(previous, action, target) {
  if (!action) {
    return false;
  }
  const hit = action.Click?.point;
  const onDemo = hitDemo(previous, hit);
  return (
    previous?.path === '/' + target.route &&
    (onDemo ||
      action.Custom ||
      (previous.focused && (action.PressKey || action.TypeText)) ||
      (!target.route && hit))
  );
}

function issueDetails(name, cells) {
  if (name === 'noConsoleErrors') {
    return cells.consoleErrors?.map((e) => e.message);
  }
  if (name === 'noUncaughtExceptions') {
    return cells.uncaughtExceptions?.map((e) => e.text);
  }
  return null;
}

function checkTrace(previous, timedOut, file) {
  if (!previous && timedOut) {
    throw new StartupTimeout('No browser state before timeout in ' + file);
  }
  if (!previous) {
    throw Error('Empty trace ' + file);
  }
}

export async function inspect(file, target) {
  const child = spawn(cli, ['trace', file, '--json'], { stdio: ['ignore', 'pipe', 'inherit'] });
  const done = once(child, 'close');
  const states = new Set();
  const issues = new Set();
  let interactions = 0;
  let previous;
  let timedOut = false;
  for await (const line of createInterface({ input: child.stdout })) {
    const { metadata: current, error } = JSON.parse(line);
    if (error?.kind === 'time_limit') {
      timedOut = true;
    }
    if (!current) {
      continue;
    }
    const { action, state, snapshots, violations } = current;
    const path = new URL(state.url).pathname;
    const cells = Object.fromEntries(snapshots.map((s) => [s.name, s.value]));
    if (interacted(previous, action, target)) {
      interactions++;
    }
    if (path === '/' + target.route) {
      for (const name of cells.demoStates ?? []) {
        states.add(name);
      }
    }
    previous = { path, targets: cells.targets, focused: cells.demoStates?.includes('focus') };
    for (const { name } of violations) {
      const detail = issueDetails(name, cells);
      issues.add(JSON.stringify([path, name, detail]));
    }
  }
  if ((await done)[0] !== 0) {
    throw Error('Unreadable trace ' + file);
  }
  checkTrace(previous, timedOut, file);
  return { interactions, states: [...states], issues: [...issues] };
}

export function classify(issue, head, base) {
  if (!head?.issues.includes(issue)) {
    return 'unconfirmed';
  }
  if (base?.issues.includes(issue)) {
    return 'existing';
  }
  if (!base || base.issues.length || !base.interactions || !head.interactions) {
    return 'unconfirmed';
  }
  return 'regression';
}

export function report(plan, rows) {
  const covered = new Set(rows.filter((r) => r.interactions).map((r) => r.target));
  const gaps = plan.targets.filter((t) => !covered.has(t));
  const show = (t) => '/' + t.route + (t.section ? '#' + t.section : '');
  const count = rows.reduce((sum, r) => sum + r.interactions, 0);
  return [
    '## Bombadil',
    '',
    `${covered.size} of ${plan.targets.length} targets exercised in ${rows.length} ${rows.length === 1 ? 'run' : 'runs'}. ${count} interactions on target.`,
    '',
    ...(gaps.length ? ['Coverage gaps: ' + gaps.map(show).join(', '), ''] : []),
    '| Target | Reason | Interactions | Observed states | Result | Trace folder |',
    '| --- | --- | ---: | --- | --- | --- |',
    ...rows.map(
      (r) =>
        `| ${show(r.target)} | ${r.target.reason} | ${r.interactions} | ${r.states.join(', ') || '–'} | ${r.results.join(', ') || (r.interactions ? 'pass' : 'coverage gap')} | ${r.folder} |`,
    ),
    '',
  ].join('\n');
}
