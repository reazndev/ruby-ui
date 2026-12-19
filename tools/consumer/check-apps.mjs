import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  copyFileSync,
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';

const apps = process.argv.slice(2);
if (!apps.length) {
  throw Error('Pass paths to trusted consumer workspaces with a Bun lockfile.');
}
const temp = mkdtempSync(join(tmpdir(), 'ruby-apps-'));
const read = (file) => JSON.parse(readFileSync(file, 'utf8'));
const hash = (file) => createHash('sha256').update(readFileSync(file)).digest('hex');
const name = '@reazndev/ruby-ui';
function run(cwd, ...args) {
  execFileSync('bun', args, {
    cwd,
    stdio: 'inherit',
    env: { ...process.env, CI: 'true', NG_BUILD_MAX_WORKERS: '2' },
  });
}
function build(source, archive) {
  const dir = mkdtempSync(join(temp, 'app-'));
  try {
    check(dir, source, archive);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
function check(dir, source, archive) {
  const files = execFileSync('git', ['ls-files', '-co', '--exclude-standard', '-z'], {
    cwd: source,
    encoding: 'utf8',
  }).split('\0');
  for (const file of files) {
    if (!file || /(^|\/)(\.env($|\.)|node_modules\/|dist\/|\.npmrc$)/.test(file)) {
      continue;
    }
    const path = join(source, file);
    if (!existsSync(path) || !lstatSync(path).isFile()) {
      continue;
    }
    mkdirSync(dirname(join(dir, file)), { recursive: true });
    copyFileSync(path, join(dir, file));
  }
  const manifest = join(dir, 'package.json');
  const pkg = read(manifest);
  if (!pkg.dependencies[name] || !existsSync(join(dir, 'bun.lock'))) {
    throw Error('Expected a locked Ruby UI consumer.');
  }
  run(dir, 'install', '--ignore-scripts', '--frozen-lockfile');
  const library = join(dir, 'node_modules', name);
  const before = Object.keys(read(join(library, 'package.json')).exports);
  if (archive) {
    const file = 'ruby-' + hash(archive) + '.tgz';
    copyFileSync(archive, join(dir, file));
    pkg.dependencies[name] = 'file:./' + file;
    writeFileSync(manifest, JSON.stringify(pkg));
    run(dir, 'install', '--ignore-scripts');
    if (hash(join(library, 'design-catalog.json')) !== hash('dist/ui/design-catalog.json')) {
      throw Error('Wrong candidate catalog');
    }
    const exports = read(join(library, 'package.json')).exports;
    const removed = before.filter((key) => !(key in exports));
    if (removed.length) {
      throw Error('Removed public entry points: ' + removed.join(', '));
    }
  }
  run(dir, 'run', 'ng', 'build');
}
try {
  if (hash('dist/ui/design-catalog.json') !== hash('projects/ui/design-catalog.json')) {
    throw Error('Stale build. Run bun run ng build ui before checking consumers.');
  }
  const archive = join(temp, 'candidate.tgz');
  run('dist/ui', 'pm', 'pack', '--ignore-scripts', '--filename', archive, '--quiet');
  for (const app of apps) {
    for (const candidate of [false, true]) {
      const label = app + (candidate ? ' candidate' : ' pinned');
      try {
        build(resolve(app), candidate ? archive : null);
        console.log('PASS', label);
      } catch (error) {
        console.error('FAIL', label, error.message);
        process.exitCode = 1;
      }
    }
  }
} finally {
  rmSync(temp, { force: true, recursive: true });
}
