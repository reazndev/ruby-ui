import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

// These guides give the component imports and class members alongside a template.
// Compile the actual fences so a missing import cannot be supplied by the showcase.
const guides = [
  'call-to-action',
  'dock',
  'form-field',
  'hotkey',
  'morphing-dialog',
  'number-field',
  'rating',
  'table',
  'theme-and-motion-settings',
  'toast-card',
  'icons',
];

export function quickStarts(dir) {
  return guides.map((guide) => {
    const icons = guide === 'icons';
    const file = icons ? 'icons.md' : `components/${guide}.md`;
    const doc = fs.readFileSync(new URL('../../docs/' + file, import.meta.url), 'utf8');
    const section = doc.split(icons ? '## API\n' : '## Quick start\n')[1].split('\n## ')[0];
    const snippets = [...section.matchAll(/^```ts\n([\s\S]*?)^```/gm)].map((m) => m[1]);
    const example = snippets.find((snippet) => snippet.includes('// imports:'));
    const template = section.match(/^```html\n([\s\S]*?)^```/m)?.[1];
    assert.ok(example && template, 'Missing quick start in ' + file);
    const [imports, components, declarations] = example.split(/\/\/ imports: (\[[^\]]+\]).*\n/);
    const [types, fields] = declarations.includes('// In the component')
      ? declarations.split('// In the component')
      : ['', declarations];
    const name = 'guide-' + guide + '.ts';
    fs.writeFileSync(
      path.join(dir, name),
      `
      import { Component } from '@angular/core';
      ${imports}
      ${types}
      @Component({imports: ${components}, template: ${JSON.stringify(template)}})
      export class QuickStart { ${fields} }
    `,
    );
    return name;
  });
}
