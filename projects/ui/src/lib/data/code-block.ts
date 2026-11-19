import { ChangeDetectionStrategy, Component, ViewEncapsulation, booleanAttribute, computed, input } from '@angular/core';
import { RuCodeFrame, RuCodeFrameLook } from './code-frame';
import { RuCodeLang, RuToken, highlightLines } from './highlight';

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
  selector: '[ruCodeTokens]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `@for (t of tokens(); track $index) {<span [class]="t.kind && 't-' + t.kind">{{ t.text }}</span>}`,
})
export class RuCodeTokens {
  readonly tokens = input.required<readonly RuToken[]>({ alias: 'ruCodeTokens' });
}

/**
 * Highlighted code in a −2 well, with a file name, a copy button and line numbers.
 *
 *   <ru-code-block lang="ts" filename="clamp.ts" [code]="source" />
 *   <ru-code-block lang="bash" look="notch" [lineNumbers]="false" code="npm i @ruby/ui" />
 *
 * Languages: ts, html, scss, json, bash and text, from a small built-in highlighter.
 */
@Component({
  selector: 'ru-code-block',
  imports: [RuCodeFrame, RuCodeTokens],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ru-code-block' },
  template: `
    <ru-code-frame [filename]="filename()" [copy]="copyable() ? source() : undefined" [look]="look()">
      <pre class="ru-code" [attr.data-numbers]="lineNumbers() ? '' : null"><code>@for (line of lines(); track $index) {<span class="ru-code-line"><span class="ru-code-no" aria-hidden="true">{{ $index + 1 }}</span><span class="ru-code-text" [ruCodeTokens]="line"></span></span>}</code></pre>
    </ru-code-frame>
  `,
})
export class RuCodeBlock {
  readonly code = input.required<string>();
  readonly lang = input<RuCodeLang>('ts');
  readonly filename = input<string>();
  readonly look = input<RuCodeFrameLook>('tab');
  readonly lineNumbers = input(true, { transform: booleanAttribute });
  readonly copyable = input(true, { transform: booleanAttribute });

  protected readonly source = computed(() => dedent(this.code()));
  protected readonly lines = computed(() => highlightLines(this.source(), this.lang()));
}
