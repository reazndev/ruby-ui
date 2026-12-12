import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, ViewEncapsulation, booleanAttribute, computed, effect, inject, input, untracked } from '@angular/core';
import { RubyMotion } from '../foundations/motion/motion';
import { RubyAnnouncer } from '../services/announcer';
import { RubyCodeBlock } from '../data/code-block';
import { RubyAutoSkeleton } from '../feedback/auto-skeleton/auto-skeleton';
import { parseAnswer } from './markdown';

/** Gap between two words of one burst, so a burst flows in instead of popping (ms at speed ×1). */
const WORD_STEP = 24;
/** The flow never trails the stream by more than this (ms at speed ×1). */
const MAX_LAG = 220;

/**
 * Text that grows as tokens arrive and reveals each new word from a soft blur, word by word. Words
 * already on screen keep their DOM nodes, so nothing re-renders, jumps or restarts. Understands
 * paragraphs, headings, lists, inline code, bold and fenced code blocks (shown in `ruby-code-block`).
 * Text that is already there when the component appears, or arrives while `streaming` is off,
 * shows at once. Streaming with no text yet, skeleton lines hold its place.
 *
 *   <ruby-streaming-text [text]="answer()" [streaming]="busy()" />
 */
@Component({
  selector: 'ruby-streaming-text',
  imports: [NgTemplateOutlet, RubyCodeBlock, RubyAutoSkeleton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'ruby-stream',
    '[attr.data-streaming]': 'streaming() ? "" : null',
    '[attr.aria-busy]': 'streaming() || null',
  },
  template: `
    <ng-template #line let-segments>
      @for (s of segments; track $index) {<ng-container>{{ s.lead }}</ng-container>@switch (s.style) {
          @case ('code') {<code class="ruby-stream-code">@for (w of s.words; track w.i) {<span class="ruby-w" [class.ruby-w-in]="delay(w.i) >= 0" [style.animation-delay.ms]="delay(w.i)">{{ w.text }}</span>{{ w.space }}}</code>}
          @case ('strong') {<strong>@for (w of s.words; track w.i) {<span class="ruby-w" [class.ruby-w-in]="delay(w.i) >= 0" [style.animation-delay.ms]="delay(w.i)">{{ w.text }}</span>{{ w.space }}}</strong>}
          @default {@for (w of s.words; track w.i) {<span class="ruby-w" [class.ruby-w-in]="delay(w.i) >= 0" [style.animation-delay.ms]="delay(w.i)">{{ w.text }}</span>{{ w.space }}}}
        }}
    </ng-template>
    @if (waiting()) {
      <p class="ruby-stream-wait" [rubySkeleton]="true">{{ sample }}</p>
    }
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
              <li class="ruby-stream-li"><ng-container *ngTemplateOutlet="line; context: { $implicit: item }" /></li>
            }
          </ul>
        }
        @case ('ol') {
          <ol>
            @for (item of b.items; track $index) {
              <li class="ruby-stream-li"><ng-container *ngTemplateOutlet="line; context: { $implicit: item }" /></li>
            }
          </ol>
        }
        @case ('code') {
          <ruby-code-block class="ruby-stream-block" [code]="b.code" [lang]="b.lang" [lineNumbers]="false" [copyable]="!b.open" />
        }
      }
    }
  `,
  styles: `
    .ruby-stream {
      --stream-reveal: calc(var(--t-enter) * 1.6);
      display: flex;
      flex-direction: column;
      gap: 10px;
      min-width: 0;
      color: var(--fg);
      font: 400 15px/1.6 var(--font);
      overflow-wrap: anywhere;
    }
    .ruby-stream > :is(p, h4, ul, ol) { margin: 0; }
    .ruby-stream > h4 { font-size: 15px; font-weight: 650; letter-spacing: -0.01em; margin-top: 4px; }
    .ruby-stream > :is(ul, ol) { display: flex; flex-direction: column; gap: 4px; padding-left: 22px; }
    .ruby-stream-li::marker { color: var(--fg-3); }
    .ruby-stream strong { font-weight: 650; }
    .ruby-stream-code {
      padding: 1px 5px;
      border-radius: 6px;
      background: var(--n1-top, var(--hover-fill));
      box-shadow: inset 0 0 0 1px var(--row-line);
      font: 500 0.88em/1 var(--mono, ui-monospace, monospace);
    }
    .ruby-stream-block { margin: 2px 0; }

    .ruby-w-in { animation: ruby-word-blur var(--stream-reveal) var(--ease-out) backwards; }
    /* New code lines fade in while the answer streams. */
    .ruby-stream[data-streaming] .ruby-code-line { animation: ruby-word-fade var(--stream-reveal) var(--ease-out) backwards; }

    @keyframes ruby-word-fade { from { opacity: 0; } }
    @keyframes ruby-word-blur { from { opacity: 0; filter: blur(5px); } }
  `,
})
export class RubyStreamingText {
  /** Everything received so far. It may grow on every token. */
  readonly text = input.required<string>();
  /** While on, new words reveal; turn it off when the stream ends. */
  readonly streaming = input(false, { transform: booleanAttribute });

  /** Streaming with nothing received yet: skeleton lines hold the answer's place. */
  protected readonly waiting = computed(() => this.streaming() && !this.text());
  /** Sets the skeleton's line lengths: one full line and a shorter one. */
  protected readonly sample = 'An answer is on its way and will begin streaming here in a moment, word by word.';

  private readonly motion = inject(RubyMotion);
  /** Animation delay per word index; −1 means the word shows at once. */
  private delays: number[] = [];
  /** The time the next new word may start, so each burst flows in word by word. */
  private clock = 0;
  private parsed = '';

  constructor() {
    // The thread log stays silent while tokens stream (announcing each would be noise), so the
    // end of a stream is announced once.
    const announcer = inject(RubyAnnouncer);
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
