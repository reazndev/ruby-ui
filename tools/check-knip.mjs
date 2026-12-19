import { readFileSync } from 'node:fs';

export function newFindings(report, baseline) {
  const known = new Set(baseline);
  const added = [];
  for (const { file, ...categories } of report.issues) {
    for (const [category, entries] of Object.entries(categories)) {
      for (const { name } of entries) {
        const key = category === 'files' ? `files ${file}` : [category, file, name].join(' ');
        if (!known.has(key)) {
          added.push(key);
        }
      }
    }
  }
  return added.sort();
}

if (import.meta.main) {
  const baseline = JSON.parse(readFileSync('knip-baseline.json', 'utf8'));
  const result = Bun.spawnSync(['bun', 'run', '--silent', 'knip:full', '--reporter', 'json'], {
    stderr: 'inherit',
  });
  if (result.signalCode || ![0, 1].includes(result.exitCode)) {
    throw new Error('Knip could not complete the scan.');
  }
  const report = JSON.parse(result.stdout.toString());
  if (result.exitCode === 1 && !report.issues.length) {
    throw new Error('Knip failed without reporting findings.');
  }
  const added = newFindings(report, baseline);
  if (added.length) {
    console.error('New Knip findings\n' + added.join('\n'));
    process.exitCode = 1;
  } else {
    console.log('No new Knip findings. Run bun run knip:full to see existing findings.');
  }
}
