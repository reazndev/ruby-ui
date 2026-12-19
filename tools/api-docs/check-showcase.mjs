import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { lintFiles } from './lint-examples.mjs';
import { quickStarts } from './quick-starts.mjs';
import { setupExamples } from './setup-examples.mjs';
import { checkMarkup, checkTypescript } from '../lint/angular.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const docs = JSON.parse(
  fs.readFileSync(path.join(root, 'projects/showcase/public/component-docs.json')),
);
const dir = fs.mkdtempSync(path.join(root, '.docs-check-'));
try {
  const files = quickStarts(dir);
  for (const [file, example] of Object.entries(setupExamples)) {
    const folder = path.join(dir, file);
    fs.mkdirSync(folder);
    fs.writeFileSync(path.join(folder, 'example.ts'), example.ts);
    fs.writeFileSync(path.join(folder, 'example.html'), example.html);
    files.push(path.join(file, 'example.ts'));
  }
  const lint = [];
  const shown = [];
  for (const [route, page] of Object.entries(docs)) {
    const folder = path.join(dir, route);
    fs.mkdirSync(folder);
    const examples = Object.values(page.examples);
    for (const [section, example] of Object.entries(page.examples)) {
      assert.doesNotMatch(
        example.html,
        /<sc-|class="(?:[\w-]*controls|(?:sig-)?tweak)"/,
        `${route} ${section} includes playground controls`,
      );
    }
    const sources = examples.flatMap((e) => (e.full ? [e, e.full] : [e]));
    for (const example of examples.filter((e) => e.playground)) {
      lint.push(...checkMarkup(example.playground, route + ' playground'));
    }
    for (const [index, example] of sources.entries()) {
      const name = 'example-' + (index + 1);
      lint.push(...checkMarkup(example.html, route + '/' + name + '.html'));
      shown.push(path.join(folder, name + '.ts'));
      fs.writeFileSync(path.join(folder, name + '.html'), example.html);
      fs.writeFileSync(
        path.join(folder, name + '.ts'),
        example.ts.replace("'./example.html'", `'./${name}.html'`),
      );
      files.push(path.join(route, name + '.ts'));
    }
  }
  for (const issue of lintFiles(dir).diagnostics) {
    if (shown.includes(path.resolve(issue.filename))) {
      lint.push(issue.filename + ' ' + issue.code + ' ' + issue.message);
    }
  }
  lint.push(...checkTypescript(shown, true));
  assert.equal(lint.length, 0, 'Shown examples break lint rules:\n' + lint.join('\n'));
  const config = path.join(dir, 'tsconfig.json');
  fs.writeFileSync(
    config,
    JSON.stringify({
      extends: '../tsconfig.json',
      compilerOptions: { rootDir: '..', types: [], noEmit: true },
      angularCompilerOptions: { strictTemplates: true },
      files,
    }),
  );
  execFileSync('ngc', ['-p', config], { stdio: 'inherit' });
  console.log(`Compiled ${files.length} showcase and guide examples.`);
} finally {
  fs.rmSync(dir, { recursive: true, force: true });
}
