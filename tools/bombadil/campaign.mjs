import { appendFileSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { EmptyTraceError, classify, inspect, report } from './results.mjs';

// On a cold runner Bombadil can exit successfully before Chrome records the first state.
export async function withDriverRetry(dir, seconds, attempt) {
  try {
    return await attempt(seconds);
  } catch (error) {
    if (!(error instanceof EmptyTraceError)) throw error;
    const log = readFileSync(join(dir, 'run.log'), 'utf8');
    if (!log.includes('time limit reached while waiting for driver')) throw error;
    console.warn('Driver timed out before the first state. Retrying once:', dir);
    renameSync(dir, dir + '-timeout');
    mkdirSync(dir);
    return attempt(Math.max(30, seconds));
  }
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
    const trace = join(dir, 'trace.bin');
    const { config, result } = await withDriverRetry(dir, seconds, async (limit) => {
      const config = await run({ target, round, dir, seconds: limit, stopEarly: !flagged.has(target) });
      return { config, result: await inspect(trace, config) };
    });
    const row = { target, folder, ...result, results: [] };
    rows.push(row);
    // Keep the first counterexample and let later visits run past known errors.
    if (row.issues.length) flagged.add(target);
    if (row.issues.every((issue) => findings.has(issue))) rmSync(trace);
    for (const issue of row.issues) {
      if (!findings.has(issue)) findings.set(issue, { config, trace, dir });
    }
    row.results = row.issues.map((issue) => JSON.parse(issue)[1] + ' (observed)');
    writeFileSync(join(root, 'summary.md'), report(plan, rows));
  }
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
    if (status === 'regression') failed = true;
  }
  for (const row of rows)
    row.results = row.issues.map(
      (issue) => JSON.parse(issue)[1] + ' (' + decisions.get(issue) + ')',
    );
  const summary = report(plan, rows);
  writeFileSync(join(root, 'summary.md'), summary);
  writeFileSync(join(root, 'results.json'), JSON.stringify(rows, null, 2));
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary);
  console.log(summary);
  if (failed) process.exitCode = 2;
}
