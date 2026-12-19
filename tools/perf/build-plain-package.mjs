#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import {
  cpSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));
const dist = resolve(process.argv[2] ?? join(root, 'dist/ui'));
const temp = mkdtempSync(join(tmpdir(), 'ruby-plain-package-'));
const out = resolve(process.argv[3] ?? join(root, 'dist/perf-plain-package'));
const env = { ...process.env, NG_BUILD_MAX_WORKERS: process.env.NG_BUILD_MAX_WORKERS ?? '1' };
const read = (path) => JSON.parse(readFileSync(path, 'utf8'));
const write = (path, value) => writeFileSync(path, JSON.stringify(value, null, 2) + '\n');
const run = (bin, args, cwd = temp) => execFileSync(bin, args, { cwd, env, encoding: 'utf8' });
const dependencyDir = join(temp, 'node_modules');
mkdirSync(dependencyDir);
const sourceDeps = join(root, 'node_modules');

// Use the exact peer versions pinned in the repository. Only Ruby UI itself is
// materialized from the npm tarball; Angular resolves it as a normal package, with no tsconfig aliases.
for (const name of readdirSync(sourceDeps)) {
  if (name.startsWith('.') || name === '@reazndev') {
    continue;
  }
  symlinkSync(join(sourceDeps, name), join(dependencyDir, name), 'dir');
}
const scope = join(dependencyDir, '@reazndev');
const pkg = join(scope, 'ruby-ui');
mkdirSync(pkg, { recursive: true });
const cache = join(temp, 'npm-cache');
const [packed] = JSON.parse(
  run('npm', ['pack', dist, '--ignore-scripts', '--json', '--cache', cache]),
);
run('tar', ['-xzf', join(temp, packed.filename), '-C', pkg, '--strip-components=1']);

const project = 'projects/perf-plain';
cpSync(join(root, project), join(temp, project), { recursive: true });
const scss = join(temp, project, 'src/styles.scss');
const styles = readFileSync(scss, 'utf8');
writeFileSync(
  scss,
  styles.replace("@use '../../ui/styles/ruby';", "@use '@reazndev/ruby-ui/styles/ruby';"),
);

const manifest = read(join(root, 'package.json'));
write(join(temp, 'package.json'), {
  name: 'perf-plain-consumer',
  private: true,
  dependencies: manifest.dependencies,
});
const ts = JSON.parse(
  readFileSync(join(root, 'tsconfig.json'), 'utf8')
    .split('\n')
    .filter((line) => !line.trimStart().startsWith('/*'))
    .join('\n'),
);
delete ts.compilerOptions.paths;
delete ts.references;
write(join(temp, 'tsconfig.json'), ts);
const angular = read(join(root, 'angular.json'));
angular.projects = { 'perf-plain': angular.projects['perf-plain'] };
angular.projects['perf-plain'].architect.build.options.outputPath = out;
write(join(temp, 'angular.json'), angular);
execFileSync(
  process.execPath,
  [
    join(sourceDeps, '@angular/cli/bin/ng.js'),
    'build',
    'perf-plain',
    '--configuration',
    'production',
  ],
  { cwd: temp, env, stdio: 'inherit' },
);
console.log('Consumer tarball:', packed.filename, 'from', relative(root, dist) || dist);
console.log('Production output:', out);
