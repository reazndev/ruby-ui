import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  ViewEncapsulation,
  afterNextRender,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { RuCodeFrame, RuCodeFrameLook } from './code-frame';
import { RuCodeTokens, dedent } from './code-block';
import { RuCodeLang, RuToken, highlightLines } from './highlight';

export type RuDiffKind = 'add' | 'del' | 'ctx' | 'hunk';

export interface RuDiffLine {
  readonly kind: RuDiffKind;
  /** Line number in the old file (removed and context lines). */
  readonly old?: number;
  /** Line number in the new file (added and context lines). */
  readonly new?: number;
  readonly tokens: readonly RuToken[];
}

/** One row of the split view: the old side and the new side, either may be empty. */
export interface RuDiffPair {
  readonly left?: RuDiffLine;
  readonly right?: RuDiffLine;
  readonly hunk?: RuDiffLine;
}

/**
 * - `unified`: one column, removed lines above added lines.
 * - `split`: old and new side by side; falls back to unified below 560px.
 */
export type RuDiffLayout = 'unified' | 'split';

/** - `tint`: changed rows get a tinted fill. - `bar`: rows stay clear; a colored bar marks the gutter. */
export type RuDiffLook = 'tint' | 'bar';

const MARK: Record<string, RuDiffKind> = { '+': 'add', '-': 'del', ' ': 'ctx' };

/** Parses a unified diff body: `+`, `-` and space prefixes, `@@ -a,b +c,d @@` hunk headers. */
export function parseDiff(diff: string, lang: RuCodeLang): RuDiffLine[] {
  let oldNo = 1;
  let newNo = 1;
  return dedent(diff)
    .split('\n')
    .map((raw): RuDiffLine => {
      const hunk = /^@@ -(\d+)(?:,\d+)? \+(\d+)/.exec(raw);
      if (hunk) {
        [oldNo, newNo] = [+hunk[1], +hunk[2]];
        return { kind: 'hunk', tokens: [{ text: raw, kind: '' }] };
      }
      const kind = MARK[raw[0]] ?? 'ctx';
      const text = MARK[raw[0]] ? raw.slice(1) : raw;
      const tokens = highlightLines(text, lang)[0];
      if (kind === 'add') return { kind, new: newNo++, tokens };
      if (kind === 'del') return { kind, old: oldNo++, tokens };
      return { kind, old: oldNo++, new: newNo++, tokens };
    });
}

/** Pairs removed and added runs side by side; context lines sit on both sides. */
export function pairDiff(lines: readonly RuDiffLine[]): RuDiffPair[] {
  const pairs: RuDiffPair[] = [];
  let dels: RuDiffLine[] = [];
  let adds: RuDiffLine[] = [];
  const flush = () => {
    Array.from({ length: Math.max(dels.length, adds.length) }, (_, i) => pairs.push({ left: dels[i], right: adds[i] }));
    dels = [];
    adds = [];
  };
  for (const line of lines) {
    if (line.kind === 'del') {
      if (adds.length) flush();
      dels.push(line);
    } else if (line.kind === 'add') adds.push(line);
    else {
      flush();
      pairs.push(line.kind === 'hunk' ? { hunk: line } : { left: line, right: line });
    }
  }
  flush();
  return pairs;
}

const SPLIT_MIN = 560;
const MARKS: Record<RuDiffKind, string> = { add: '+', del: '−', ctx: '', hunk: '' };

/**
 * Added and removed lines with line-number gutters, in the code block's well.
 *
 *   <ru-diff lang="ts" filename="clamp.ts" [diff]="patch" view="split" />
 *
 * `diff` is a unified diff body (`+`/`-`/space prefixes, optional `@@` hunk headers).
 */
@Component({
  selector: 'ru-diff',
  imports: [RuCodeFrame, RuCodeTokens, NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ru-diff', '[attr.data-look]': 'look()' },
  template: `
    <ru-code-frame [filename]="filename()" [look]="frame()">
      @if (split()) {
        <div class="ru-diff-split" role="table" aria-label="Changes, side by side">
          @for (pair of pairs(); track $index) {
            @if (pair.hunk; as h) {
              <div class="ru-diff-hunk" role="row"><span class="ru-code-text" role="cell" [ruCodeTokens]="h.tokens"></span></div>
            } @else {
              <div class="ru-diff-pair" role="row">
                <ng-container *ngTemplateOutlet="side; context: { $implicit: pair.left, no: pair.left?.old }" />
                <ng-container *ngTemplateOutlet="side; context: { $implicit: pair.right, no: pair.right?.new }" />
              </div>
            }
          }
        </div>
      } @else {
        <pre class="ru-code ru-diff-unified"><code>@for (line of lines(); track $index) {@if (line.kind === 'hunk') {<span class="ru-diff-hunk"><span class="ru-code-text" [ruCodeTokens]="line.tokens"></span></span>} @else {<span class="ru-code-line" [attr.data-kind]="line.kind"><span class="ru-code-no" aria-hidden="true">{{ line.old }}</span><span class="ru-code-no" aria-hidden="true">{{ line.new }}</span><span class="ru-diff-mark">{{ mark(line) }}</span><span class="ru-code-text" [ruCodeTokens]="line.tokens"></span></span>}}</code></pre>
      }
    </ru-code-frame>
    <ng-template #side let-line let-no="no">
      <span class="ru-code-line" role="cell" [attr.data-kind]="line?.kind ?? 'empty'">
        <span class="ru-code-no" aria-hidden="true">{{ no }}</span>
        <span class="ru-diff-mark">{{ mark(line) }}</span>
        <span class="ru-code-text" [ruCodeTokens]="line?.tokens ?? []"></span>
      </span>
    </ng-template>
  `,
})
export class RuDiffView {
  readonly diff = input.required<string>();
  readonly lang = input<RuCodeLang>('ts');
  readonly filename = input<string>();
  readonly view = input<RuDiffLayout>('unified');
  readonly look = input<RuDiffLook>('tint');
  readonly frame = input<RuCodeFrameLook>('tab');

  protected readonly lines = computed(() => parseDiff(this.diff(), this.lang()));
  protected readonly pairs = computed(() => pairDiff(this.lines()));
  private readonly wide = signal(true);
  protected readonly split = computed(() => this.view() === 'split' && this.wide());

  /** The gutter marker, so a change reads without color too. */
  protected mark(line: RuDiffLine | undefined): string {
    return line ? MARKS[line.kind] : '';
  }

  constructor() {
    const host: HTMLElement = inject(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const ro = new ResizeObserver(([entry]) => this.wide.set(entry.contentRect.width >= SPLIT_MIN));
      ro.observe(host);
      destroyRef.onDestroy(() => ro.disconnect());
    });
  }
}
