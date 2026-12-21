import { NgTemplateOutlet } from '@angular/common';
import {
  afterNextRender,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  signal,
  ViewEncapsulation,
} from '@angular/core';

import { dedent, RubyCodeTokens } from './code-block';
import { RubyCodeFrame } from './code-frame';
import { highlightLines, type RubyCodeLang, type RubyToken } from './highlight';
import { type RubyMeasure, rubySizes } from '../foundations/layout/sizes';
import { injectRubyLabels } from '../services/labels';

export type RubyDiffKind = 'add' | 'del' | 'ctx' | 'hunk';

export interface RubyDiffLine {
  readonly kind: RubyDiffKind;
  /** Line number in the old file (removed and context lines). */
  readonly old?: number;
  /** Line number in the new file (added and context lines). */
  readonly new?: number;
  readonly tokens: readonly RubyToken[];
}

/** One row of the split view: the old side and the new side, either may be empty. */
export interface RubyDiffPair {
  readonly left?: RubyDiffLine;
  readonly right?: RubyDiffLine;
  readonly hunk?: RubyDiffLine;
}

/**
 * - `unified`: one column, removed lines above added lines.
 * - `split`: old and new side by side; falls back to unified below 560px.
 */
export type RubyDiffLayout = 'unified' | 'split';

const MARK: Partial<Record<string, RubyDiffKind>> = { '+': 'add', '-': 'del', ' ': 'ctx' };

/** Parses a unified diff body: `+`, `-` and space prefixes, `@@ -a,b +c,d @@` hunk headers. */
export function parseDiff(diff: string, lang: RubyCodeLang): RubyDiffLine[] {
  let oldNo = 1;
  let newNo = 1;
  return dedent(diff)
    .split('\n')
    .map((raw): RubyDiffLine => {
      const hunk = /^@@ -(\d+)(?:,\d+)? \+(\d+)/.exec(raw);
      if (hunk) {
        [oldNo, newNo] = [+hunk[1], +hunk[2]];
        return { kind: 'hunk', tokens: [{ text: raw, kind: '' }] };
      }
      const kind = MARK[raw[0]] ?? 'ctx';
      const text = MARK[raw[0]] !== undefined ? raw.slice(1) : raw;
      const tokens = highlightLines(text, lang)[0];
      if (kind === 'add') {
        return { kind, new: newNo++, tokens };
      }
      if (kind === 'del') {
        return { kind, old: oldNo++, tokens };
      }
      return { kind, old: oldNo++, new: newNo++, tokens };
    });
}

/** Pairs removed and added runs side by side; context lines sit on both sides. */
export function pairDiff(lines: readonly RubyDiffLine[]): RubyDiffPair[] {
  const pairs: RubyDiffPair[] = [];
  let dels: RubyDiffLine[] = [];
  let adds: RubyDiffLine[] = [];
  const flush = () => {
    Array.from({ length: Math.max(dels.length, adds.length) }, (_, i) =>
      pairs.push({ left: dels[i], right: adds[i] }),
    );
    dels = [];
    adds = [];
  };
  for (const line of lines) {
    if (line.kind === 'del') {
      if (adds.length > 0) {
        flush();
      }
      dels.push(line);
    } else if (line.kind === 'add') {
      adds.push(line);
    } else {
      flush();
      pairs.push(line.kind === 'hunk' ? { hunk: line } : { left: line, right: line });
    }
  }
  flush();
  return pairs;
}

const SPLIT_MIN = 560;
const MARKS: Record<RubyDiffKind, string> = { add: '+', del: '−', ctx: '', hunk: '' };

/**
 * Added and removed lines with line-number gutters, in the code block's well. Changed rows get a
 * tinted fill and a + or − mark, so a change reads without color too.
 *
 *   <ruby-diff lang="ts" filename="clamp.ts" [diff]="patch" view="split" />
 *
 * `diff` is a unified diff body (`+`/`-`/space prefixes, optional `@@` hunk headers).
 */
@Component({
  selector: 'ruby-diff',
  imports: [RubyCodeFrame, RubyCodeTokens, NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ruby-diff' },
  template: `
    <ruby-code-frame
      [filename]="filename()"
      [languageIcon]="languageIcon()"
    >
      @if (split()) {
        <div
          class="ruby-diff-split"
          [style.--code-digits]="digits()"
          role="table"
          [attr.aria-label]="labels.diffSideBySide"
        >
          @for (pair of pairs(); track $index) {
            @if (pair.hunk; as h) {
              <div
                class="ruby-diff-hunk"
                role="row"
                ><span
                  class="ruby-code-text"
                  role="cell"
                  [rubyCodeTokens]="h.tokens"
                ></span
              ></div>
            } @else {
              <div
                class="ruby-diff-pair"
                role="row"
              >
                <ng-container
                  *ngTemplateOutlet="side; context: { $implicit: pair.left, no: pair.left?.old }"
                />
                <ng-container
                  *ngTemplateOutlet="side; context: { $implicit: pair.right, no: pair.right?.new }"
                />
              </div>
            }
          }
        </div>
      } @else {
        <pre
          class="ruby-code ruby-diff-unified"
          [style.--code-digits]="digits()"
        ><code>@for (line of lines(); track $index) {@if (line.kind === 'hunk') {<span class="ruby-diff-hunk"><span
          class="ruby-code-text"
          [rubyCodeTokens]="line.tokens"></span></span>} @else {<span
          class="ruby-code-line"
          [attr.data-kind]="line.kind"><span
          class="ruby-code-no"
          aria-hidden="true">{{ line.old }}</span><span
          class="ruby-code-no"
          aria-hidden="true">{{ line.new }}</span><span class="ruby-diff-mark">{{ mark(line) }}</span><span
          class="ruby-code-text"
          [rubyCodeTokens]="line.tokens"></span></span>}}</code></pre>
      }
    </ruby-code-frame>
    <ng-template
      #side
      let-line
      let-no="no"
    >
      <span
        class="ruby-code-line"
        role="cell"
        [attr.data-kind]="line?.kind ?? 'empty'"
      >
        <span
          class="ruby-code-no"
          aria-hidden="true"
          >{{ no }}</span
        >
        <span class="ruby-diff-mark">{{ mark(line) }}</span>
        <span
          class="ruby-code-text"
          [rubyCodeTokens]="line?.tokens ?? []"
        ></span>
      </span>
    </ng-template>
  `,
})
export class RubyDiffView {
  protected readonly labels = injectRubyLabels();
  readonly diff = input.required<string>();
  readonly lang = input<RubyCodeLang>('ts');
  readonly filename = input<string>();
  /** Shows the language's logo in the file tab, picked from `filename`. */
  readonly languageIcon = input(true, { transform: booleanAttribute });
  readonly view = input<RubyDiffLayout>('unified');

  protected readonly lines = computed(() => parseDiff(this.diff(), this.lang()));
  protected readonly pairs = computed(() => pairDiff(this.lines()));
  /** Digits of the longest line number, so every row reserves the same gutter. */
  protected readonly digits = computed(
    () =>
      String(this.lines().reduce((max, l) => Math.max(max, l.old ?? 0, l.new ?? 0), 0)).length,
  );
  private readonly wide = signal(true);
  protected readonly split = computed(() => this.view() === 'split' && this.wide());

  constructor() {
    const host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);
    const resized: RubyMeasure = ([entry]) => this.wide.set(entry.contentRect.width >= SPLIT_MIN);
    afterNextRender({
      // The shared observer's first report re-renders after the first paint. A narrow split view
      // would flash its two columns, so it takes its own first measure.
      earlyRead: () => {
        if (this.view() === 'split') {
          this.wide.set(host.clientWidth >= SPLIT_MIN);
        }
      },
      write: () => rubySizes.observe(host, resized),
    });
    destroyRef.onDestroy(() => rubySizes.unobserve(host, resized));
  }

  /** The gutter marker, so a change reads without color too. */
  protected mark(line: RubyDiffLine | undefined): string {
    return line ? MARKS[line.kind] : '';
  }
}
