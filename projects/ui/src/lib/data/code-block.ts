import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  Directive,
  effect,
  ElementRef,
  inject,
  input,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';

import { RubyCodeFrame, RubyCodeTab } from './code-frame';
import { canReusePrefix, highlightLines, type RubyCodeLang, type RubyToken } from './highlight';
import { injectRubyDefaults } from '../foundations/config/defaults';
import { nonZeroOr } from '../foundations/numeric';

/** Drops blank lines at both ends and the indent every line shares, so template literals read naturally. */
export function dedent(code: string): string {
  const lines = code.split('\n');
  const first = lines.findIndex((l) => l.trim() !== '');
  const last = lines.length - [...lines].reverse().findIndex((l) => l.trim() !== '');
  const body = first < 0 ? [] : lines.slice(first, last);
  const indent = body.reduce(
    (n, line) => (line.trim() !== '' ? Math.min(n, line.length - line.trimStart().length) : n),
    Infinity,
  );
  return body.map((l) => l.slice(indent)).join('\n');
}

/** Fills `parent` with highlighted tokens as spans, set as text so code is never parsed as HTML. */
function drawTokens(parent: Element, tokens: readonly RubyToken[]): void {
  // The server DOM has no replaceChildren or append.
  while (parent.firstChild) {
    parent.removeChild(parent.firstChild);
  }
  tokens.forEach(({ text, kind }) => {
    const span = parent.appendChild(parent.ownerDocument.createElement('span'));
    if (kind !== '') {
      span.className = `t-${kind}`;
    }
    span.textContent = text;
  });
}

const sameTokens = (a: readonly RubyToken[] | undefined, b: readonly RubyToken[]) =>
  a === b ||
  (a?.length === b.length && a.every((t, i) => t.text === b[i].text && t.kind === b[i].kind));

function codeLine(doc: Document, tokens: readonly RubyToken[], index: number): HTMLElement {
  const line = doc.createElement('span');
  line.className = 'ruby-code-line';
  const no = line.appendChild(doc.createElement('span'));
  no.className = 'ruby-code-no';
  no.setAttribute('aria-hidden', 'true');
  no.textContent = String(index + 1);
  const text = line.appendChild(doc.createElement('span'));
  text.className = 'ruby-code-text';
  drawTokens(text, tokens);
  return line;
}

/**
 * Renders one line of highlighted tokens into its host as text spans. Plain DOM instead of a view
 * per token: a page of code blocks holds thousands of tokens.
 */
@Directive({ selector: '[rubyCodeTokens]' })
export class RubyCodeTokens {
  readonly tokens = input.required<readonly RubyToken[]>({ alias: 'rubyCodeTokens' });

  constructor() {
    const host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    effect(() => drawTokens(host, this.tokens()));
  }
}

/**
 * Highlighted code in a −1 well, with a file name, a copy button and line numbers.
 *
 *   <ruby-code-block lang="ts" filename="clamp.ts" [code]="source" />
 *   <ruby-code-block lang="bash" [lineNumbers]="false" code="npm i @reazndev/ruby-ui" />
 *
 * A `[rubyCodeTab]` child takes the file name's place in the tab, e.g. a menu that switches the code.
 *
 * Languages: ts, html, scss, json, bash and text, from a small built-in highlighter.
 */
@Component({
  selector: 'ruby-code-block',
  imports: [RubyCodeFrame],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ruby-code-block', '[attr.lang]': 'null' },
  template: `
    <ruby-code-frame
      [filename]="filename()"
      [languageIcon]="languageIcon()"
      [copy]="copyable() ? source() : undefined"
      [tab]="tab() !== undefined"
    >
      <ng-content
        select="[rubyCodeTab]"
        ngProjectAs="[rubyCodeTab]"
      />
      <pre
        class="ruby-code"
        [attr.data-numbers]="lineNumbers() ? '' : null"
        [style.--code-digits]="digits()"
      ><code #code></code></pre>
    </ruby-code-frame>
  `,
})
export class RubyCodeBlock {
  readonly code = input.required<string>();
  readonly lang = input<RubyCodeLang>('ts');
  readonly filename = input<string>();
  /** Shows the language's logo in the file tab, picked from `filename`. */
  readonly languageIcon = input(true, { transform: booleanAttribute });
  readonly lineNumbers = input(injectRubyDefaults('codeBlock').lineNumbers ?? true, {
    transform: booleanAttribute,
  });
  readonly copyable = input(injectRubyDefaults('codeBlock').copyable ?? true, {
    transform: booleanAttribute,
  });
  /** Renders only the first lines, for a folded preview. Copy still copies the whole source. */
  readonly maxLines = input<number>();
  protected readonly tab = contentChild(RubyCodeTab);

  protected readonly source = computed(() => dedent(this.code()));
  private cached?: { source: string; lang: RubyCodeLang; lines: RubyToken[][] };
  private readonly lines = computed(() => {
    const source = this.source();
    const lang = this.lang();
    const cached = this.cached;
    const start =
      cached?.lang === lang && source.startsWith(cached.source)
        ? cached.source.lastIndexOf('\n') + 1
        : 0;
    // Multiline strings and comments can recolor earlier lines. Fall back to the full
    // highlighter for those languages' openers and when its size guard changes.
    const reuse = start > 0 && cached && canReusePrefix(source, lang, start);
    const lines =
      reuse === true
        ? [...cached.lines.slice(0, -1), ...highlightLines(source.slice(start), lang)]
        : highlightLines(source, lang);
    this.cached = { source, lang, lines };
    return lines;
  });
  /** Digits of the last line number, folded lines included, so every line reserves the same gutter. */
  protected readonly digits = computed(() => String(this.lines().length).length);
  private readonly codeEl = viewChild.required<ElementRef<HTMLElement>>('code');

  constructor() {
    let drawn: ReadonlyArray<readonly RubyToken[]> = [];
    effect(() => {
      const code = this.codeEl().nativeElement;
      const lines = this.lines();
      const count = nonZeroOr(
        Math.max(0, Math.min(lines.length, Math.floor(this.maxLines() ?? Infinity))),
        0,
      );
      // Unchanged lines keep their elements: unfolding adds only the hidden lines, and streamed
      // code redraws only the lines that grew.
      while (code.childElementCount > count) {
        code.lastElementChild!.remove();
      }
      // Array.from, not spread: the server DOM's children list is not iterable.
      Array.from(code.children).forEach((line, i) => {
        if (!sameTokens(drawn[i], lines[i])) {
          // The line stays, so a fade it started when it was added is not started over.
          drawTokens(line.querySelector('.ruby-code-text')!, lines[i]);
        }
      });
      for (let i = code.childElementCount; i < count; i++) {
        code.appendChild(codeLine(code.ownerDocument, lines[i], i));
      }
      drawn = lines;
    });
  }
}
