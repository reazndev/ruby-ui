import { readdirSync, readFileSync } from 'node:fs';
import { dirname, relative, resolve, sep } from 'node:path';

import ts from 'typescript';

const root = resolve('projects/ui/src/lib');
const edges = new Map();
for (const file of readdirSync(root, { recursive: true })) {
  if (!file.endsWith('.ts') || file.endsWith('.spec.ts')) {
    continue;
  }
  const from = file.split(sep)[0];
  const full = resolve(root, file);
  const imports = ts.preProcessFile(readFileSync(full, 'utf8')).importedFiles;
  for (const { fileName } of imports) {
    const to = fileName.startsWith('.')
      ? relative(root, resolve(dirname(full), fileName)).split(sep)[0]
      : fileName.match(/^@reazndev\/ruby-ui\/([^/]+)/)?.[1];
    if (!to || from === to || to === '..') {
      continue;
    }
    if (!edges.has(from)) {
      edges.set(from, new Map());
    }
    edges.get(from).set(to, file);
  }
}

const done = new Set();
function visit(name, trail) {
  if (done.has(name)) {
    return;
  }
  if (trail.includes(name)) {
    const cycle = [...trail.slice(trail.indexOf(name)), name];
    const files = cycle.slice(1).map((next, i) => edges.get(cycle[i]).get(next));
    throw new Error('Entry point cycle ' + cycle.join(' → ') + '\n' + files.join('\n'));
  }
  for (const to of edges.get(name)?.keys() ?? []) {
    visit(to, [...trail, name]);
  }
  done.add(name);
}
for (const name of edges.keys()) {
  visit(name, []);
}
console.log('Checked ' + done.size + ' library folders for import cycles.');
