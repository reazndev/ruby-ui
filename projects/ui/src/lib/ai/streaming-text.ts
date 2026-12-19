import { NgTemplateOutlet } from '@angular/common';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  untracked,
  ViewEncapsulation,
} from '@angular/core';

import { answerParser, type RubySegment } from './markdown';
import { RubyCodeBlock } from '../data/code-block';
import { RubyAutoSkeleton } from '../feedback/auto-skeleton/auto-skeleton';
import { RubyMotion } from '../foundations/motion/motion';
import { RubyAnnouncer } from '../services/announcer';
import { injectRubyLabels } from '../services/labels';

/** Gap between two words of one burst, so a burst flows in instead of popping (ms at speed ×1). */
const WORD_STEP = 24;
/** The flow never trails the stream by more than this (ms at speed ×1). */
const MAX_LAG = 220;

/**
 * How a word appears: blurring in (`ruby-w-in`), only fading in (`ruby-w-fade`) when a burst outruns
 * the flow and would start dozens of blur filters at once, or at once (no class).
 */
interface Reveal {
  readonly look: '' | 'ruby-w-in' | 'ruby-w-fade';
  readonly delay: number;
}
const AT_ONCE: Reveal = { look: '', delay: 0 };

// Completed chunks keep their input reference, so Angular only checks the growing tail.
@Component({
  selector: 'span[rubyStreamSegment]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: ':host { display: contents; }',
  template: `
    @switch (segment().style) {
      @case ('code') {
        <code class="ruby-stream-code">
          @for (w of segment().words; track w.i) {
            <span
              class="ruby-w {{ reveal()(w.i).look }}"
              [style.animation-delay.ms]="reveal()(w.i).delay"
              >{{ w.text }}</span
            >{{ w.space }}
          }
        </code>
      }
      @case ('strong') {
        <strong>
          @for (w of segment().words; track w.i) {
            <span
              class="ruby-w {{ reveal()(w.i).look }}"
              [style.animation-delay.ms]="reveal()(w.i).delay"
              >{{ w.text }}</span
            >{{ w.space }}
          }
        </strong>
      }
      @default {
        @for (w of segment().words; track w.i) {
          <span
            class="ruby-w {{ reveal()(w.i).look }}"
            [style.animation-delay.ms]="reveal()(w.i).delay"
            >{{ w.text }}</span
          >{{ w.space }}
        }
      }
    }
  `,
})
class StreamSegment {
  readonly segment = input.required<RubySegment>();
  readonly reveal = input.required<(index: number) => Reveal>();
}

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
  imports: [NgTemplateOutlet, RubyCodeBlock, RubyAutoSkeleton, StreamSegment],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'ruby-stream',
    '[attr.data-streaming]': 'streaming() ? "" : null',
    '[attr.aria-busy]': 'streaming() || null',
  },
  template: `
    <ng-template
      #line
      let-segments
    >
      @for (s of segments; track $index) {
        <ng-container>{{ s.lead }}</ng-container
        ><span
          rubyStreamSegment
          [segment]="s"
          [reveal]="reveal"
        ></span>
      }
    </ng-template>
    @if (waiting()) {
      <p
        class="ruby-stream-wait"
        [rubySkeleton]="true"
        >{{ sample }}</p
      >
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
              <li class="ruby-stream-li"
                ><ng-container *ngTemplateOutlet="line; context: { $implicit: item }"
              /></li>
            }
          </ul>
        }
        @case ('ol') {
          <ol>
            @for (item of b.items; track $index) {
              <li class="ruby-stream-li"
                ><ng-container *ngTemplateOutlet="line; context: { $implicit: item }"
              /></li>
            }
          </ol>
        }
        @case ('code') {
          <ruby-code-block
            class="ruby-stream-block"
            [code]="b.code"
            [lang]="b.lang"
            [lineNumbers]="false"
            [copyable]="!b.open"
          />
        }
      }
    }
  `,
  styles: `
    /* Public knobs (docs/restyling.md): --ruby-streaming-text-font-size, -gap. Each is only read,
       with today's value as the fallback. */
    .ruby-stream {
      --stream-reveal: calc(var(--t-enter) * 1.6);
      display: flex;
      flex-direction: column;
      gap: var(--ruby-streaming-text-gap, 10px);
      min-width: 0;
      color: var(--fg);
      font: 400 var(--ruby-streaming-text-font-size, 15px)/1.6 var(--font);
      overflow-wrap: anywhere;
    }
    .ruby-stream > :is(p, h4, ul, ol) {
      margin: 0;
    }
    .ruby-stream > h4 {
      font-size: var(--ruby-streaming-text-font-size, 15px);
      font-weight: 650;
      letter-spacing: -0.01em;
      margin-top: 4px;
    }
    .ruby-stream > :is(ul, ol) {
      display: flex;
      flex-direction: column;
      gap: 4px;
      padding-left: 22px;
    }
    .ruby-stream-li::marker {
      color: var(--fg-3);
    }
    .ruby-stream strong {
      font-weight: 650;
    }
    .ruby-stream-code {
      padding: 1px 5px;
      border-radius: 6px;
      background: var(--n1-top, var(--hover-fill));
      box-shadow: inset 0 0 0 1px var(--row-line);
      font: 500 0.88em/1 var(--mono, ui-monospace, monospace);
    }
    .ruby-stream-block {
      margin: 2px 0;
    }

    .ruby-w-in {
      animation: ruby-word-blur var(--stream-reveal) var(--ease-out) backwards;
    }
    .ruby-w-fade {
      animation: ruby-word-fade var(--stream-reveal) var(--ease-out) backwards;
    }
    /* New code lines fade in while the answer streams. */
    .ruby-stream[data-streaming] .ruby-code-line {
      animation: ruby-word-fade var(--stream-reveal) var(--ease-out) backwards;
    }

    @keyframes ruby-word-fade {
      from {
        opacity: 0;
      }
    }
    @keyframes ruby-word-blur {
      from {
        opacity: 0;
        filter: blur(5px);
      }
    }
  `,
})
export class RubyStreamingText {
  private readonly labels = injectRubyLabels();
  /** Everything received so far. It may grow on every token. */
  readonly text = input.required<string>();
  /** While on, new words reveal; turn it off when the stream ends. */
  readonly streaming = input(false, { transform: booleanAttribute });

  /** Streaming with nothing received yet: skeleton lines hold the answer's place. */
  protected readonly waiting = computed(() => this.streaming() && this.text() === '');
  /** Sets the skeleton's line lengths: one full line and a shorter one. */
  protected readonly sample =
    'An answer is on its way and will begin streaming here in a moment, word by word.';

  private readonly motion = inject(RubyMotion);
  /** How each word appears, by word index. */
  private reveals: Reveal[] = [];
  /** The time the next new word may start, so each burst flows in word by word. */
  private clock = 0;
  private readonly parse = answerParser();
  private parsed = '';

  protected readonly blocks = computed(() => {
    const text = this.text();
    // A new answer (not a continuation) starts the reveal from scratch.
    if (!text.startsWith(this.parsed)) {
      this.reveals = [];
    }
    this.parsed = text;
    return this.parse(text);
  });

  constructor() {
    // The thread log stays silent while tokens stream (announcing each would be noise), so the
    // end of a stream is announced once.
    const announcer = inject(RubyAnnouncer);
    let was = false;
    effect(() => {
      const streaming = this.streaming();
      untracked(() => {
        if (was && !streaming) {
          announcer.polite(this.labels.replyReady).catch((error: unknown) => reportError(error));
        }
        was = streaming;
      });
    });
  }

  /**
   * How word `i` appears, fixed the first time the word renders. Read in the template so it is
   * decided in the same pass that creates the word's node.
   */
  protected readonly reveal = (i: number): Reveal => {
    const known = this.reveals.at(i);
    if (known) {
      return known;
    }
    if (!this.streaming() || this.motion.instant()) {
      return (this.reveals[i] = AT_ONCE);
    }
    const now = performance.now();
    const latest = now + this.motion.ms(MAX_LAG);
    const next = this.clock + this.motion.ms(WORD_STEP);
    this.clock = Math.max(now, Math.min(next, latest));
    return (this.reveals[i] = {
      look: next > latest ? 'ruby-w-fade' : 'ruby-w-in',
      delay: Math.round(this.clock - now),
    });
  };
}
