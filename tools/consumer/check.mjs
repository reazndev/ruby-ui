#!/usr/bin/env node
/*
 * Consumer build check: builds the library, packs it with npm and builds two apps against the
 * tarball, the way an app outside this repo would.
 *
 * - `full` (app/full.ts) uses provideRuby with every withRuby* feature and a component from each
 *   entry point the central config touches. It must build with no NG3004 or TypeScript error.
 * - `lean` (app/lean.ts) sets only the motion speed. Its bundle must hold none of the opt-in
 *   features. It builds without name mangling, so the class and function names stay searchable.
 *
 *   node tools/consumer/check.mjs
 */
import { execFileSync, spawnSync } from 'node:child_process';
import {
  cpSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { generateGuides } from '../api-docs/component-guides.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const ng = join(root, 'node_modules/@angular/cli/bin/ng.js');
const temp = mkdtempSync(join(tmpdir(), 'ruby-consumer-'));
const env = { ...process.env, NG_BUILD_MAX_WORKERS: process.env.NG_BUILD_MAX_WORKERS ?? '1' };
const read = (path) => JSON.parse(readFileSync(path, 'utf8'));
const write = (path, value) => writeFileSync(path, JSON.stringify(value, null, 2) + '\n');
/**
 * What only the opt-in features bring in. The English label is one RUBY_LABELS_EN holds, which
 * stays out of an app that shows no library text.
 */
const optIn = [
  'design-catalog.json',
  'sourceDigest',
  'RubyInstantNav',
  'RubyRouteReuse',
  'RouterPreloader',
  'NgpToastManager',
  'paletteCss',
  'Previous page',
];

// Release builds install with --ignore-scripts, so the guides may not exist yet.
generateGuides();
execFileSync(process.execPath, [ng, 'build', 'ui'], { cwd: root, env, stdio: 'inherit' });

// The repo's own dependencies stand in for the app's; only ruby-ui comes from the tarball.
const modules = join(temp, 'node_modules');
mkdirSync(modules);
for (const name of readdirSync(join(root, 'node_modules'))) {
  if (name.startsWith('.') || name === '@reazndev') {
    continue;
  }
  symlinkSync(join(root, 'node_modules', name), join(modules, name), 'dir');
}
const pkg = join(modules, '@reazndev/ruby-ui');
mkdirSync(pkg, { recursive: true });
const [packed] = JSON.parse(
  execFileSync(
    'npm',
    [
      'pack',
      join(root, 'dist/ui'),
      '--ignore-scripts',
      '--json',
      '--cache',
      join(temp, 'npm-cache'),
    ],
    { cwd: temp, env, encoding: 'utf8' },
  ),
);
execFileSync('tar', ['-xzf', join(temp, packed.filename), '-C', pkg, '--strip-components=1']);

cpSync(join(root, 'tools/consumer/app'), join(temp, 'src'), { recursive: true });
write(join(temp, 'package.json'), {
  name: 'ruby-consumer',
  private: true,
  dependencies: read(join(root, 'package.json')).dependencies,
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
write(join(temp, 'src/tsconfig.app.json'), {
  extends: '../tsconfig.json',
  compilerOptions: { types: [] },
  files: ['full.ts', 'lean.ts'],
});
const app = (name) => ({
  projectType: 'application',
  root: 'src',
  sourceRoot: 'src',
  prefix: 'consumer',
  architect: {
    build: {
      builder: '@angular/build:application',
      options: {
        outputPath: `dist/${name}`,
        browser: `src/${name}.ts`,
        index: 'src/index.html',
        tsConfig: 'src/tsconfig.app.json',
        styles: ['src/styles.scss'],
      },
    },
  },
});
write(join(temp, 'angular.json'), {
  version: 1,
  cli: { analytics: false },
  projects: { full: app('full'), lean: app('lean') },
});

function build(name, extraEnv = {}) {
  const run = spawnSync(process.execPath, [ng, 'build', name], {
    cwd: temp,
    encoding: 'utf8',
    env: { ...env, ...extraEnv },
  });
  process.stdout.write(run.stdout);
  process.stderr.write(run.stderr);
  return { ok: run.status === 0, log: run.stdout + run.stderr };
}

const failures = [];
const full = build('full');
if (!full.ok) {
  failures.push('full: the build failed');
}
if (/NG3004|TS\d{4,5}/.test(full.log)) {
  failures.push('full: the build printed an NG3004 or TypeScript error');
}

const lean = build('lean', { NG_BUILD_MANGLE: '0' });
if (!lean.ok) {
  failures.push('lean: the build failed');
} else {
  const browser = join(temp, 'dist/lean/browser');
  const bundle = readdirSync(browser)
    .filter((file) => file.endsWith('.js'))
    .map((file) => readFileSync(join(browser, file), 'utf8'))
    .join('\n');
  // Without this name the bundle was mangled after all, and the search below proves nothing.
  if (!bundle.includes('RubyMotion')) {
    failures.push('lean: RubyMotion is missing, so names were mangled');
  }
  optIn
    .filter((name) => bundle.includes(name))
    .forEach((name) => failures.push(`lean: the bundle holds ${name}`));
}

if (failures.length) {
  failures.forEach((failure) => console.error(failure));
  console.error(`Consumer app kept in ${temp}`);
  process.exit(1);
}
rmSync(temp, { recursive: true, force: true });
console.log(`Consumer build check passed with ${packed.filename}.`);
