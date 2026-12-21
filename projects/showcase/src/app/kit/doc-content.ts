import { Location } from '@angular/common';
import { computed, inject, Injectable, linkedSignal, resource } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { PAGES } from '@showcase/pages/registry';
import { filter, map } from 'rxjs';

import type { DocApiGroup } from './doc-api';
import type { DocSource } from './doc-example';

export const INSTALL_EXAMPLE = `import { Component } from '@angular/core';
import { RubyButtonImports } from '@reazndev/ruby-ui/button';

@Component({
  selector: 'app-save',
  imports: [RubyButtonImports],
  template: '<button rubyButton variant="primary">Save changes</button>',
})
export class SaveButton {}`;
/** The package spec install commands add, with the package manager's own verb in front. */
export const PACKAGE = '@reazndev/ruby-ui@0.1.0';
export const INSTALL = 'bun add ' + PACKAGE;
export const STYLES = "@use '@reazndev/ruby-ui/styles/ruby';";
export const REQUIREMENTS =
  'This version uses Angular 22.3, Angular CDK 22, ng-primitives 0.132 and RxJS 7.8.';

interface ComponentDoc {
  examples: Record<string, DocSource>;
  api?: DocApiGroup[];
  guides?: string[];
  /** The page's own import line, from its component path. */
  imports?: string;
}

function isDocIndex(value: unknown): value is Record<string, ComponentDoc> {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    return false;
  }
  return Object.values(value).every(
    (doc: unknown) =>
      doc !== null &&
      typeof doc === 'object' &&
      'examples' in doc &&
      doc.examples !== null &&
      typeof doc.examples === 'object',
  );
}

const setup = [
  REQUIREMENTS,
  'Run bunx ng add @reazndev/ruby-ui (npx with npm) or install manually.',
  'API reference: https://ui.rubylabs.design/api.md',
  '```bash',
  INSTALL,
  '# or',
  'npm install ' + PACKAGE,
  '```',
  'Add this to the top of the global styles.scss file.',
  '```scss',
  STYLES,
  '```',
].join('\n');

export function copyText(title: string, guides: string[], example?: DocSource): string {
  const sections = ['# ruby-ui · ' + title, setup];
  for (const guide of guides) {
    const body = guide.replace(/<!-- api:.*?-->(?:\r?\n)?/g, '');
    sections.push(body.trim());
  }
  if (example) {
    sections.push('## Angular example');
    for (const lang of ['ts', 'html'] as const) {
      const source = (example.full ?? example)[lang];
      const fence = source.includes('```') ? '````' : '```';
      sections.push(['example.' + lang, fence + lang, source, fence].join('\n'));
    }
  }
  return sections.join('\n\n');
}

const pathOf = (url: string) => url.split(/[?#]/)[0].replace(/^\//, '');

@Injectable({ providedIn: 'root' })
export class DocContent {
  readonly current = toSignal(
    inject(Router).events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map((event) => pathOf(event.urlAfterRedirects)),
    ),
    { initialValue: pathOf(inject(Location).path()) },
  );
  private readonly route = computed(() => this.current().split('/')[0]);
  readonly page = computed(() => PAGES.find((page) => page.path === this.route()));

  readonly needsReference = computed(
    () => this.route() !== '' && !['changelog', 'installation'].includes(this.route()),
  );
  // Don't fetch on a landing page. Once requested, keep the static index alive across those
  // pages too: setting resource params back to undefined discards the parsed index, making
  // retained routes tear down their examples and API before the same JSON arrives again.
  private readonly indexRequested = linkedSignal<boolean, true | undefined>({
    source: this.needsReference,
    computation: (needed, previous) => (needed ? true : previous?.value),
  });
  readonly reference = resource({
    params: this.indexRequested,
    loader: async ({ abortSignal }) => {
      const response = await fetch(new URL('component-docs.json', document.baseURI), {
        signal: abortSignal,
      });
      if (!response.ok) {
        throw new Error('Unable to load component docs');
      }
      const index: unknown = await response.json();
      if (!isDocIndex(index)) {
        throw new Error('Invalid component docs');
      }
      return index;
    },
  });
  readonly doc = computed(() =>
    this.needsReference() && this.reference.hasValue()
      ? this.reference.value()[this.route()]
      : undefined,
  );
  private readonly guides = resource({
    params: () => this.doc()?.guides,
    loader: ({ params, abortSignal }) =>
      Promise.all(
        params.map(async (file) => {
          const response = await fetch(new URL('guides/' + file, document.baseURI), {
            signal: abortSignal,
          });
          if (!response.ok) {
            throw new Error('Unable to load component guide');
          }
          return response.text();
        }),
      ),
  });

  readonly canCopy = computed(() => this.route() === 'installation' || !!this.doc());
  readonly forAI = computed(() => {
    const title = this.page()?.title ?? '';
    if (this.route() === 'installation') {
      return copyText(title, ['## Use a component\n```ts\n' + INSTALL_EXAMPLE + '\n```']);
    }
    const page = this.doc();
    if (!page || this.guides.isLoading()) {
      return '';
    }
    // The compiled example still works when a Markdown file is unavailable.
    return copyText(
      title,
      this.guides.hasValue() ? this.guides.value() : [],
      Object.values(page.examples)[0],
    );
  });
}
