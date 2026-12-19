import { appendFileSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { classify, inspect, report, StartupTimeout } from './results.mjs';

// A cold browser can spend the entire short slot starting the driver. Keep both logs.
export async function exploreTarget(run, options) {
  try {
    return await run(options);
  } catch (error) {
    if (!(error instanceof StartupTimeout)) {
      throw error;
    }
    console.warn(error.message, 'Retrying once with a longer time limit.');
    return run({
      ...options,
      dir: join(options.dir, 'retry'),
      seconds: Math.max(30, 2 * options.seconds),
    });
  }
}

async function compareFindings(findings, baseBuild, run) {
  let failed = false;
  const decisions = new Map();
  const comparisons = new Map();
  for (const [issue, { config, trace, dir }] of findings) {
    let status = 'observed';
    if (baseBuild) {
      // A long trace can break several properties. Replay each trace only once.
      if (!comparisons.has(trace) && comparisons.size < 3) {
        const replay = async (name, build) => {
          const output = join(dir, name);
          const completed = await run({ target: config, dir: output, trace, build });
          return completed ? inspect(join(output, 'trace.bin'), config) : null;
        };
        const head = await replay('head');
        const base = head?.issues.some((key) => findings.has(key))
          ? await replay('base', baseBuild)
          : null;
        comparisons.set(trace, { head, base });
      }
      const { head, base } = comparisons.get(trace) ?? {};
      status = classify(issue, head, base);
    }
    decisions.set(issue, status);
    if (status === 'regression') {
      failed = true;
    }
  }
  return { failed, decisions };
}

export async function campaign(plan, root, run, baseBuild) {
  const rows = [];
  const deadline = Date.now() + plan.minutes * 60_000;
  const findings = new Map();
  const flagged = new Set();
  const rotation = Math.floor(Date.now() / 86400000);
  for (let i = 0; plan.targets.length && Date.now() < deadline - 5000; i++) {
    const target = plan.targets[i % plan.targets.length];
    const folder = String(i).padStart(3, '0') + '-' + (target.route || 'browse');
    const dir = join(root, folder);
    mkdirSync(dir);
    const round = rotation + (i % plan.targets.length) + Math.floor(i / plan.targets.length);
    const remaining = Math.floor((deadline - Date.now()) / 1000);
    const seconds = Math.min(
      60,
      remaining,
      Math.max(8, Math.floor(remaining / (plan.targets.length - (i % plan.targets.length))) - 3),
    );
    const { config, trace, result } = await exploreTarget(
      async (options) => {
        const config = await run(options);
        const trace = join(options.dir, 'trace.bin');
        return { config, trace, result: await inspect(trace, config) };
      },
      { target, round, dir, seconds, stopEarly: !flagged.has(target) },
    );
    const row = { target, folder, ...result, results: [] };
    rows.push(row);
    // Keep the first counterexample and let later visits run past known errors.
    if (row.issues.length) {
      flagged.add(target);
    }
    if (row.issues.every((issue) => findings.has(issue))) {
      rmSync(trace);
    }
    for (const issue of row.issues) {
      if (!findings.has(issue)) {
        findings.set(issue, { config, trace, dir });
      }
    }
    row.results = row.issues.map((issue) => JSON.parse(issue)[1] + ' (observed)');
    writeFileSync(join(root, 'summary.md'), report(plan, rows));
  }
  const { failed, decisions } = await compareFindings(findings, baseBuild, run);
  for (const row of rows) {
    row.results = row.issues.map(
      (issue) => JSON.parse(issue)[1] + ' (' + decisions.get(issue) + ')',
    );
  }
  const summary = report(plan, rows);
  writeFileSync(join(root, 'summary.md'), summary);
  writeFileSync(join(root, 'results.json'), JSON.stringify(rows, null, 2));
  if (process.env.GITHUB_STEP_SUMMARY) {
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary);
  }
  console.log(summary);
  if (failed) {
    process.exitCode = 2;
  }
}
