import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const read = (file) => fs.readFileSync(file, 'utf8');
const docs = JSON.parse(read('projects/showcase/public/component-docs.json'));
const app = fs.mkdtempSync(path.join(os.tmpdir(), 'ruby-consumer-'));
const write = (file, contents) => fs.writeFileSync(path.join(app, file), contents);
const run = (command, ...args) => execFileSync(command, args, { cwd: app, stdio: 'inherit' });

try {
  const archive = 'ruby-ui.tgz';
  execFileSync(
    'bun',
    ['pm', 'pack', '--ignore-scripts', '--filename', path.join(app, archive), '--quiet'],
    { cwd: 'dist/ui' },
  );
  const dependencies = Object.fromEntries(
    [
      '@angular/build',
      '@angular/cli',
      '@angular/compiler-cli',
      '@angular/compiler',
      '@angular/core',
      '@angular/common',
      '@angular/platform-browser',
      'typescript',
      'rxjs',
      '@angular/forms',
      '@angular/router',
      '@angular/cdk',
      'ng-primitives',
    ].map((name) => [name, JSON.parse(read('node_modules/' + name + '/package.json')).version]),
  );
  dependencies['@reazndev/ruby-ui'] = 'file:./' + archive;
  write('package.json', JSON.stringify({ name: 'ruby-consumer', private: true, dependencies }));
  run('bun', 'install', '--ignore-scripts', '--linker', 'hoisted');
  const pkg = JSON.parse(read(path.join(app, 'node_modules/@reazndev/ruby-ui/package.json')));
  assert.equal(pkg.version, JSON.parse(read('projects/ui/package.json')).version);
  assert.equal(pkg.license, 'MIT');
  const installed = path.join(app, 'node_modules/@reazndev/ruby-ui');
  assert.ok(
    !fs.readdirSync(path.join(installed, 'fesm2022')).some((file) => file.endsWith('.map')),
    'Unexpected source maps',
  );
  for (const [key, source] of Object.entries(
    JSON.parse(read('projects/ui/package.json')).exports,
  )) {
    const entry = pkg.exports[key];
    const files = source.endsWith('.ts') ? [entry?.types, entry?.default] : [entry];
    for (const file of files) {
      assert.ok(file && fs.existsSync(path.join(installed, file)), 'Missing export ' + key);
    }
  }
  for (const file of ['llms.txt', 'llms-full.txt', 'api.md', pkg.schematics]) {
    assert.ok(read(path.join(installed, file)).length, 'Empty package asset ' + file);
  }
  for (const link of read(path.join(installed, 'llms.txt')).matchAll(
    /\((components\/[^)]+\.md)\)/g,
  )) {
    const guide = read(path.join(installed, link[1]));
    assert.ok(
      guide.includes('## Example structure') && guide.includes('## Complete example'),
      link[1],
    );
  }
  assert.equal(read(path.join(app, 'node_modules/@reazndev/ruby-ui/LICENSE')), read('LICENSE'));
  const install = `npm install ${pkg.name}@${pkg.version}`;
  for (const file of ['README.md', 'projects/ui/README.md']) {
    assert.ok(read(file).includes(install), `${file} must document ${install}`);
  }
  // The showcase builds each package manager's command from this one spec.
  const spec = `PACKAGE = '${pkg.name}@${pkg.version}'`;
  assert.ok(
    read('projects/showcase/src/app/kit/doc-content.ts').includes(spec),
    `doc-content.ts must set ${spec}`,
  );
  assert.ok(pkg.peerDependencies['@angular/router']);

  const sample = (file) => read(file).split('```ts\n')[1].split('\n```')[0];
  const button = sample('README.md');
  assert.equal(sample(path.join(app, 'node_modules/@reazndev/ruby-ui/README.md')), button);
  assert.ok(read('projects/showcase/src/app/kit/doc-content.ts').includes(button));
  write('button.ts', button);
  write('styles.scss', read('README.md').split('```scss\n')[1].split('\n```')[0]);
  write(
    'index.html',
    '<!doctype html><html><head><base href="/"></head><body><app-save></app-save></body></html>',
  );
  write(
    'main.ts',
    "import { bootstrapApplication } from '@angular/platform-browser';\nimport { SaveButton } from './button';\nbootstrapApplication(SaveButton);",
  );
  const catalog = JSON.parse(read(path.join(installed, 'design-catalog.json')));
  assert.equal(catalog.version, pkg.version);
  assert.ok(catalog.components.length);
  const entries = new Set();
  for (const component of catalog.components) {
    assert.ok(fs.existsSync(path.join(installed, component.guide)));
    for (const { name, imports } of component.symbols) {
      for (const spec of imports) {
        entries.add(
          'import type { ' +
            name +
            ' as Check' +
            entries.size +
            ' } from ' +
            JSON.stringify(spec) +
            ';',
        );
      }
    }
  }
  write('catalog.ts', [...entries].join('\n'));
  console.log('Checking', entries.size, 'public catalog imports');
  const files = ['main.ts', 'catalog.ts'];
  for (const [route, page] of Object.entries(docs)) {
    const examples = Object.values(page.examples).flatMap((e) => (e.full ? [e, e.full] : [e]));
    for (const [index, example] of examples.entries()) {
      const dir = path.join(route, String(index));
      fs.mkdirSync(path.join(app, dir), { recursive: true });
      for (const lang of ['html', 'ts']) {
        write(path.join(dir, 'example.' + lang), example[lang]);
      }
      files.push(path.join(dir, 'example.ts'));
    }
  }
  write(
    'tsconfig.json',
    JSON.stringify({
      compilerOptions: {
        target: 'ES2022',
        module: 'preserve',
        experimentalDecorators: true,
        skipLibCheck: true,
        types: [],
      },
      angularCompilerOptions: { strictTemplates: true },
      files,
    }),
  );
  write(
    'angular.json',
    JSON.stringify({
      version: 1,
      projects: {
        consumer: {
          root: '',
          projectType: 'application',
          architect: {
            build: {
              builder: '@angular/build:application',
              options: {
                browser: 'main.ts',
                index: 'index.html',
                styles: ['styles.scss'],
                tsConfig: 'tsconfig.json',
                aot: true,
              },
            },
          },
        },
      },
    }),
  );
  run('node_modules/.bin/ngc', '-p', 'tsconfig.json', '--noEmit');
  console.log(`Compiled the README and ${files.length - 2} examples against ${archive}.`);
  const surface = files.find((file) => file.startsWith('surface/'));
  assert.ok(surface);
  fs.appendFileSync(path.join(app, 'main.ts'), `\nimport './${surface.slice(0, -3)}';`);
  write('tsconfig.app.json', JSON.stringify({ extends: './tsconfig.json', files: ['main.ts'] }));
  run('node_modules/.bin/ng', 'build', '--ts-config', 'tsconfig.app.json');
} finally {
  fs.rmSync(app, { recursive: true, force: true });
}
