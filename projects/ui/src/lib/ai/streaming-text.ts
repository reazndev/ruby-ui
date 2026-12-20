import { NgTemplateOutlet } from '@angular/common';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  input,
  output,
  untracked,
  ViewEncapsulation,
} from '@angular/core';

import { answerParser, type RubySegment } from './markdown';
import { RubyCodeBlock } from '../data/code-block';
import { RubyAutoSkeleton } from '../feedback/auto-skeleton/auto-skeleton';
import { RubyMotion } from '../foundations/motion/motion';
import { RubyScrollFade } from '../layout/scroll-fade';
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

/** A click on a link in the answer. Call `event.preventDefault()` to route it yourself. */
export interface RubyStreamLinkClick {
  /** The link's target, already checked: http(s), mailto or a path inside the app. */
  readonly href: string;
  readonly event: MouseEvent;
}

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
      @case ('em') {
        <em>
          @for (w of segment().words; track w.i) {
            <span
              class="ruby-w {{ reveal()(w.i).look }}"
              [style.animation-delay.ms]="reveal()(w.i).delay"
              >{{ w.text }}</span
            >{{ w.space }}
          }
        </em>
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
 * paragraphs, headings, lists, quotes, tables, inline code, bold, italics, links and fenced code
 * blocks (shown in `ruby-code-block`). A link stays plain text until it is complete, and only
 * http(s), mailto and in-app paths become links; `(linkClick)` lets the app route them.
 * Text that is already there when the component appears, or arrives while `streaming` is off,
 * shows at once. Streaming with no text yet, skeleton lines hold its place.
 *
 *   <ruby-streaming-text [text]="answer()" [streaming]="busy()" />
 */
@Component({
  selector: 'ruby-streaming-text',
  imports: [NgTemplateOutlet, RubyCodeBlock, RubyAutoSkeleton, RubyScrollFade, StreamSegment],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'ruby-stream',
    '[attr.data-streaming]': 'streaming() ? "" : null',
    '[attr.aria-busy]': 'streaming() || null',
    '(click)': 'clicked($event)',
  },
  template: `
    <ng-template
      #line
      let-segments
    >
      @for (s of segments; track $index) {
        <ng-container>{{ s.lead }}</ng-container>
        @if (s.style === 'link') {
          <!-- No href until the link is complete and its target is allowed: plain text till then. -->
          <a
            class="ruby-stream-link"
            [attr.href]="s.href"
            [attr.rel]="s.href && external.test(s.href) ? 'noopener noreferrer' : null"
          >
            @for (p of s.parts; track $index) {
              <ng-container>{{ p.lead }}</ng-container
              ><span
                rubyStreamSegment
                [segment]="p"
                [reveal]="reveal"
              ></span>
            }
          </a>
        } @else {
          <span
            rubyStreamSegment
            [segment]="s"
            [reveal]="reveal"
          ></span>
        }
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
        @case ('quote') {
          <blockquote>
            @for (para of b.paragraphs; track $index) {
              <p><ng-container *ngTemplateOutlet="line; context: { $implicit: para }" /></p>
            }
          </blockquote>
        }
        @case ('table') {
          <!-- Focusable only while it scrolls, so keyboard users can scroll a wide table. -->
          <div
            class="ruby-stream-table"
            rubyScrollFade
            #fade="rubyScrollFade"
            [attr.tabindex]="fade.start() || fade.end() ? 0 : null"
          >
            <table>
              <thead>
                <tr>
                  @for (cell of b.head; track $index) {
                    <th
                      scope="col"
                      [style.text-align]="b.align[$index]"
                      ><ng-container *ngTemplateOutlet="line; context: { $implicit: cell }"
                    /></th>
                  }
                </tr>
              </thead>
              @if (b.rows.length) {
                <tbody>
                  @for (row of b.rows; track $index) {
                    <tr>
                      @for (cell of row; track $index) {
                        <td [style.text-align]="b.align[$index]"
                          ><ng-container *ngTemplateOutlet="line; context: { $implicit: cell }"
                        /></td>
                      }
                    </tr>
                  }
                </tbody>
              }
            </table>
          </div>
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
    .ruby-stream > :is(p, h4, ul, ol, blockquote),
    .ruby-stream blockquote > p {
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
    .ruby-stream-link {
      border-radius: 4px;
    }
    .ruby-stream-link[href] {
      color: var(--accent-fg);
      text-decoration: underline;
      text-decoration-color: color-mix(in srgb, currentColor 40%, transparent);
      text-underline-offset: 0.15em;
      transition: text-decoration-color var(--t-hover) var(--ease-out);
    }
    .ruby-stream-link[href]:hover {
      text-decoration-color: currentColor;
    }
    .ruby-stream > blockquote {
      display: flex;
      flex-direction: column;
      gap: 6px;
      padding-left: 14px;
      box-shadow: inset 2px 0 var(--row-line);
      color: var(--fg-2);
    }
    .ruby-stream-table {
      overflow-x: auto;
      border-radius: 6px;
    }
    .ruby-stream-table table {
      min-width: 100%;
      border-collapse: collapse;
      font-size: 0.93em;
      font-variant-numeric: tabular-nums;
      line-height: 1.45;
      overflow-wrap: normal;
    }
    .ruby-stream-table :is(th, td) {
      padding: 6px 12px;
      box-shadow: inset 0 -1px var(--row-line);
      text-align: start;
      vertical-align: top;
    }
    .ruby-stream-table :is(th, td):first-child {
      padding-left: 0;
    }
    .ruby-stream-table th {
      color: var(--fg-2);
      font-weight: 600;
    }
    .ruby-stream-table tbody tr:last-child td {
      box-shadow: none;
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
  /**
   * A link in the answer was clicked. Links only have allowed targets, and the browser follows
   * them unless the handler calls `event.preventDefault()`, for example to route inside the app.
   * In-app paths come from the model's text too: check the target against the routes the user
   * may open before you navigate.
   */
  readonly linkClick = output<RubyStreamLinkClick>();

  /** An http(s) link, in any letter case, which opens with `rel="noopener noreferrer"`. */
  protected readonly external = /^https?:/i;
  /** Streaming with nothing received yet: skeleton lines hold the answer's place. */
  protected readonly waiting = computed(() => this.streaming() && this.text() === '');
  /** Sets the skeleton's line lengths: one full line and a shorter one. */
  protected readonly sample =
    'An answer is on its way and will begin streaming here in a moment, word by word.';

  private readonly motion = inject(RubyMotion);
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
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
    // Once the stream ends, a link or marker left unfinished at the end reads as text.
    return this.parse(text, !this.streaming());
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

  protected clicked(event: MouseEvent): void {
    const link =
      event.target instanceof Element ? event.target.closest('a.ruby-stream-link') : null;
    const href = link?.getAttribute('href');
    // A nested answer reports its own links.
    if (href != null && link?.closest('.ruby-stream') === this.host) {
      this.linkClick.emit({ href, event });
    }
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
