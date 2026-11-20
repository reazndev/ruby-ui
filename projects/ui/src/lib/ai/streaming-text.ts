import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, ViewEncapsulation, booleanAttribute, computed, effect, inject, input, untracked } from '@angular/core';
import { RuMotion } from '../foundations/motion/motion';
import { RuAnnouncer } from '../services/announcer';
import { RuCodeBlock } from '../data/code-block';
import { parseAnswer } from './markdown';

/**
 * How a new word arrives:
 * - `fade`: it fades in.
 * - `blur`: it fades in from a soft blur.
 * - `ink`: it fades in in the accent color and dries to the text color.
 */
export type RuRevealVariant = 'fade' | 'blur' | 'ink';

/** Gap between two words of one burst, so a burst flows in instead of popping (ms at speed ×1). */
const WORD_STEP = 24;
/** The flow never trails the stream by more than this (ms at speed ×1). */
const MAX_LAG = 220;

/**
 * Text that grows as tokens arrive and reveals each new word with a fade, word by word. Words
 * already on screen keep their DOM nodes, so nothing re-renders, jumps or restarts. Understands
 * paragraphs, headings, lists, inline code, bold and fenced code blocks (shown in `ru-code-block`).
 * Text that is already there when the component appears, or arrives while `streaming` is off,
 * shows at once.
 *
 *   <ru-streaming-text [text]="answer()" [streaming]="busy()" reveal="blur" />
 */
@Component({
  selector: 'ru-streaming-text',
  imports: [NgTemplateOutlet, RuCodeBlock],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'ru-stream',
    '[attr.data-reveal]': 'reveal()',
    '[attr.data-streaming]': 'streaming() ? "" : null',
    '[attr.aria-busy]': 'streaming() || null',
  },
  template: `
    <ng-template #line let-segments>
      @for (s of segments; track $index) {<ng-container>{{ s.lead }}</ng-container>@switch (s.style) {
          @case ('code') {<code class="ru-stream-code">@for (w of s.words; track w.i) {<span class="ru-w" [class.ru-w-in]="delay(w.i) >= 0" [style.animation-delay.ms]="delay(w.i)">{{ w.text }}</span>{{ w.space }}}</code>}
          @case ('strong') {<strong>@for (w of s.words; track w.i) {<span class="ru-w" [class.ru-w-in]="delay(w.i) >= 0" [style.animation-delay.ms]="delay(w.i)">{{ w.text }}</span>{{ w.space }}}</strong>}
          @default {@for (w of s.words; track w.i) {<span class="ru-w" [class.ru-w-in]="delay(w.i) >= 0" [style.animation-delay.ms]="delay(w.i)">{{ w.text }}</span>{{ w.space }}}}
        }}
    </ng-template>
    @for (b of blocks(); track $index + b.kind) {
      @switch (b.kind) {
        @case ('p') {
          <p><ng-container *ngTemplateOutlet="line; context: { $implicit: b.line }" /></p>
        }
        @case ('h') {
          <h4><ng-container *ngTemplateOutlet="line; context: { $implicit: b.line }" /></h4>
        }
        @case ('ul') {
          <ul>
            @for (item of b.items; track $index) {
              <li class="ru-stream-li"><ng-container *ngTemplateOutlet="line; context: { $implicit: item }" /></li>
            }
          </ul>
        }
        @case ('ol') {
          <ol>
            @for (item of b.items; track $index) {
              <li class="ru-stream-li"><ng-container *ngTemplateOutlet="line; context: { $implicit: item }" /></li>
            }
          </ol>
        }
        @case ('code') {
          <ru-code-block class="ru-stream-block" look="notch" [code]="b.code" [lang]="b.lang" [lineNumbers]="false" [copyable]="!b.open" />
        }
      }
    }
  `,
  styles: `
    .ru-stream {
      --stream-reveal: calc(var(--t-enter) * 1.6);
      display: flex;
      flex-direction: column;
      gap: 10px;
      min-width: 0;
      color: var(--fg);
      font: 400 15px/1.6 var(--font);
      overflow-wrap: anywhere;
    }
    .ru-stream > :is(p, h4, ul, ol) { margin: 0; }
    .ru-stream > h4 { font-size: 15px; font-weight: 650; letter-spacing: -0.01em; margin-top: 4px; }
    .ru-stream > :is(ul, ol) { display: flex; flex-direction: column; gap: 4px; padding-left: 22px; }
    .ru-stream-li::marker { color: var(--fg-3); }
    .ru-stream strong { font-weight: 650; }
    .ru-stream-code {
      padding: 1px 5px;
      border-radius: 6px;
      background: var(--n1-top, var(--hover-fill));
      box-shadow: inset 0 0 0 1px var(--row-line);
      font: 500 0.88em/1 var(--mono, ui-monospace, monospace);
    }
    .ru-stream-block { margin: 2px 0; }

    .ru-w-in { animation: ru-word-fade var(--stream-reveal) var(--ease-out) backwards; }
    .ru-stream[data-reveal='blur'] .ru-w-in { animation-name: ru-word-blur; }
    .ru-stream[data-reveal='ink'] .ru-w-in {
      animation:
        ru-word-fade var(--t-enter) var(--ease-out) backwards,
        ru-word-ink calc(var(--t-morph) * 2.4) var(--ease-out) backwards;
    }
    /* New code lines fade in while the answer streams. */
    .ru-stream[data-streaming] .ru-code-line { animation: ru-word-fade var(--stream-reveal) var(--ease-out) backwards; }

    @keyframes ru-word-fade { from { opacity: 0; } }
    @keyframes ru-word-blur { from { opacity: 0; filter: blur(5px); } }
    @keyframes ru-word-ink { from { color: var(--accent-fg); } }
  `,
})
export class RuStreamingText {
  /** Everything received so far. It may grow on every token. */
  readonly text = input.required<string>();
  /** While on, new words reveal; turn it off when the stream ends. */
  readonly streaming = input(false, { transform: booleanAttribute });
  readonly reveal = input<RuRevealVariant>('fade');

  private readonly motion = inject(RuMotion);
  /** Animation delay per word index; −1 means the word shows at once. */
  private delays: number[] = [];
  /** The time the next new word may start, so each burst flows in word by word. */
  private clock = 0;
  private parsed = '';

  constructor() {
    // The thread log stays silent while tokens stream (announcing each would be noise), so the
    // end of a stream is announced once.
    const announcer = inject(RuAnnouncer);
    let was = false;
    effect(() => {
      const streaming = this.streaming();
      untracked(() => {
        if (was && !streaming) void announcer.polite('Reply ready');
        was = streaming;
      });
    });
  }

  protected readonly blocks = computed(() => {
    const text = this.text();
    // A new answer (not a continuation) starts the reveal from scratch.
    if (!text.startsWith(this.parsed)) this.delays = [];
    this.parsed = text;
    return parseAnswer(text);
  });

  /**
   * The reveal delay of word `i`, fixed the first time the word renders. Read in the template so it
   * is decided in the same pass that creates the word's node.
   */
  protected delay(i: number): number {
    const known = this.delays[i];
    if (known !== undefined) return known;
    if (!this.streaming() || this.motion.instant()) return (this.delays[i] = -1);
    const now = performance.now();
    const step = this.motion.ms(WORD_STEP);
    this.clock = Math.max(now, Math.min(this.clock + step, now + this.motion.ms(MAX_LAG)));
    return (this.delays[i] = Math.round(this.clock - now));
  }
}
