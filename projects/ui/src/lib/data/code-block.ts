import { ChangeDetectionStrategy, Component, ViewEncapsulation, booleanAttribute, computed, input } from '@angular/core';
import { RubyCodeFrame } from './code-frame';
import { RubyCodeLang, RubyToken, highlightLines } from './highlight';

/** Drops blank lines at both ends and the indent every line shares, so template literals read naturally. */
export function dedent(code: string): string {
  const lines = code.replace(/\t/g, '  ').split('\n');
  const first = lines.findIndex((l) => l.trim());
  const last = lines.length - [...lines].reverse().findIndex((l) => l.trim());
  const body = first < 0 ? [] : lines.slice(first, last);
  const indent = Math.min(...body.filter((l) => l.trim()).map((l) => l.length - l.trimStart().length));
  return body.map((l) => l.slice(indent)).join('\n');
}

/** Renders one line of highlighted tokens as text spans. */
@Component({
  selector: '[rubyCodeTokens]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `@for (t of tokens(); track $index) {<span [class]="t.kind && 't-' + t.kind">{{ t.text }}</span>}`,
})
export class RubyCodeTokens {
  readonly tokens = input.required<readonly RubyToken[]>({ alias: 'rubyCodeTokens' });
}

/**
 * Highlighted code in a −1 well, with a file name, a copy button and line numbers.
 *
 *   <ruby-code-block lang="ts" filename="clamp.ts" [code]="source" />
 *   <ruby-code-block lang="bash" [lineNumbers]="false" code="npm i @reazndev/ruby-ui" />
 *
 * Languages: ts, html, scss, json, bash and text, from a small built-in highlighter.
 */
@Component({
  selector: 'ruby-code-block',
  imports: [RubyCodeFrame, RubyCodeTokens],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ruby-code-block' },
  template: `
    <ruby-code-frame [filename]="filename()" [languageIcon]="languageIcon()" [copy]="copyable() ? source() : undefined">
      <pre class="ruby-code" [attr.data-numbers]="lineNumbers() ? '' : null"><code>@for (line of lines(); track $index) {<span class="ruby-code-line"><span class="ruby-code-no" aria-hidden="true">{{ $index + 1 }}</span><span class="ruby-code-text" [rubyCodeTokens]="line"></span></span>}</code></pre>
    </ruby-code-frame>
  `,
})
export class RubyCodeBlock {
  readonly code = input.required<string>();
  readonly lang = input<RubyCodeLang>('ts');
  readonly filename = input<string>();
  /** Shows the language's logo in the file tab, picked from `filename`. */
  readonly languageIcon = input(true, { transform: booleanAttribute });
  readonly lineNumbers = input(true, { transform: booleanAttribute });
  readonly copyable = input(true, { transform: booleanAttribute });

  protected readonly source = computed(() => dedent(this.code()));
  protected readonly lines = computed(() => highlightLines(this.source(), this.lang()));
}
