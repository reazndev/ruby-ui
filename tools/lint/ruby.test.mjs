import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { expect, it } from 'bun:test';

import { checkMarkup, checkTypescript } from './angular.mjs';
import { formatAttributes } from './attributes.mjs';
import { showcaseRoutes } from '../api-docs/guides.cjs';
import { fixExamples, lintFiles } from '../api-docs/lint-examples.mjs';

function fixture(text, check) {
  const dir = mkdtempSync('.docs-check-');
  try {
    const file = join(dir, 'example.ts');
    writeFileSync(file, text);
    check(lintFiles(dir).diagnostics, file);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

it('wraps at two attributes and counts a two-way binding once', () => {
  const tag = '<app-tab a [(value)]="text" />';
  expect(checkMarkup(tag, 'fixture.html').join('')).toContain('attributes-per-line');
  expect(formatAttributes(tag)).toBe('<app-tab\n  a\n  [(value)]="text" />');
  const single = '<app-tab [(value)]="text" />';
  expect(formatAttributes(single)).toBe(single);
  expect(checkMarkup('<app-tab\n    a\n    b\n  />', 'fixture.html')).toEqual([]);
});

it('preserves the accessible control exceptions', () => {
  expect(checkMarkup('<button rubySearchClear></button>', 'fixture.html')).toEqual([]);
  expect(checkMarkup('<button></button>', 'fixture.html').join('')).toContain('elements-content');
});

it('removes unused names from generated snippets without dropping used ones', () => {
  const example = {
    ts: "import { signal, input } from '@angular/core';\nexport const value = signal(0);",
  };
  fixExamples([example]);
  expect(example.ts).toBe(
    "import { signal } from '@angular/core';\nexport const value = signal(0);",
  );
});

it('checks Bun, Angular and type-aware signal diagnostics in examples', () => {
  fixture(
    `
      import { Component, signal } from '@angular/core';
      @Component({selector:'wrong-name', template:'<img>'})
      export class Example {
        readonly open = signal(false);
        ngOnInit() { this.open(); }
        test(): any { if (this.open) { return true; } }
      }
    `,
    (diagnostics, file) => {
      expect(diagnostics.some((d) => d.code.includes('no-explicit-any'))).toBe(true);
      const errors = checkTypescript([file], true).join('\n');
      expect(errors).toContain('component-selector');
      expect(errors).toContain('use-lifecycle-interface');
      expect(errors).toContain('alt-text');
      expect(errors).toContain('no-uncalled-signals');
    },
  );
});

it('reports unused catch bindings and trailing parameters, but permits intentional omissions', () => {
  fixture(
    `
      export function pick(first, used, unused, _optional) { return used; }
      const { ignored, ...rest } = getValue();
      const [_skip, item] = getList();
      try { consume(rest, item); } catch (_failure) {}
    `,
    (diagnostics) => {
      const issues = diagnostics.filter((d) => d.code.endsWith('(no-unused-vars)'));
      expect(issues).toHaveLength(2);
      expect(issues.map((d) => d.message).join(' ')).toContain("'_failure'");
      expect(issues.map((d) => d.message).join(' ')).toContain("'unused'");
    },
  );
});

it('keeps strict checks on literal precision, expressions, declarations and whitespace', () => {
  fixture(
    `
      export const rounded = 0.10000000000000000001;
      export const constant = true && getValue();
      export function take({}) { return 1; }
      declare namespace Private {}
      enabled && start();
      // Non-breaking\u00a0space
    `,
    (issues) => {
      const diagnostics = issues.map((d) => d.code);
      expect(diagnostics).toEqual(
        expect.arrayContaining([
          'eslint(no-loss-of-precision)',
          'eslint(no-constant-binary-expression)',
          'eslint(no-empty-pattern)',
          'typescript(no-namespace)',
          'eslint(no-unused-expressions)',
          'eslint(no-irregular-whitespace)',
        ]),
      );
    },
  );
});

it('finds showcase routes when the formatter wraps their imports', () => {
  expect(showcaseRoutes().get('act-button-group')).toBe('button-group');
});
