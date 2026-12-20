import { NgTemplateOutlet } from '@angular/common';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  Directive,
  inject,
  input,
  numberAttribute,
  TemplateRef,
  ViewEncapsulation,
} from '@angular/core';

import { RUBY_BLOCK_OPTIONS, RubyBlock, RubyBlockOptions } from './block';
import { RubyAvatar } from '../display/avatar';
import { type RubyIconData } from '../icons/format';
import { RubyIcon } from '../icons/icon';
import { RubyCard } from '../layout/card';
import { RubyMarquee } from '../media/marquee';

export interface RubyQuote {
  readonly text: string;
  readonly name: string;
  readonly role: string;
  readonly avatar?: string;
}

export interface RubyQuoteContext {
  readonly $implicit: RubyQuote;
  /** The quote's place in `quotes`. */
  readonly index: number;
}

/**
 * Custom content for each testimonial card, in place of the quote, avatar, name and role. The card
 * keeps its surface and its place in the looping rows. Loop copies are static clones, so keep
 * buttons and links out of it.
 *
 *   <ng-template rubyQuote let-quote><app-review [review]="quote" /></ng-template>
 */
@Directive({ selector: 'ng-template[rubyQuote]' })
export class RubyQuoteTemplate {
  static ngTemplateContextGuard(
    _dir: RubyQuoteTemplate,
    _context: unknown,
  ): _context is RubyQuoteContext {
    return true;
  }
  readonly template = inject<TemplateRef<RubyQuoteContext>>(TemplateRef);
}

export interface RubyLogo {
  readonly label: string;
  /** Filled SVG path in a 24 × 24 viewBox. Takes precedence over icon. */
  readonly path?: string;
  readonly icon?: RubyIconData;
}

/**
 * A row of customer or client logos that loops slowly; pointing at it eases it to a stop, and at
 * Instant it holds still. Takes the shared block heading; an `eyebrow` alone ("Trusted by") reads
 * well beside it with `layout="aside"`.
 *
 *   <ruby-logo-strip eyebrow="Trusted by" [logos]="clients" />
 */
@Component({
  selector: 'ruby-logo-strip',
  imports: [RubyBlock, RubyMarquee, RubyIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [RUBY_BLOCK_OPTIONS],
  host: { class: 'ruby-logo-strip' },
  template: `
    <ruby-block [options]="options">
      <ng-container ngProjectAs="[rubyBlockHead]"
        ><ng-content select="[rubyBlockHead]"
      /></ng-container>
      <ruby-marquee [speed]="speed()">
        @for (logo of logos(); track logo.label) {
          <span class="ruby-logo">
            @if (logo.path) {
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
                focusable="false"
              >
                <path [attr.d]="logo.path" />
              </svg>
            } @else if (logo.icon) {
              <ruby-icon [icon]="logo.icon" />
            }
            {{ logo.label }}
          </span>
        }
      </ruby-marquee>
    </ruby-block>
  `,
  styleUrl: './quotes.scss',
})
export class RubyLogoStrip {
  readonly logos = input.required<readonly RubyLogo[]>();
  readonly speed = input(32, { transform: numberAttribute });

  protected readonly options = inject(RubyBlockOptions);
}

/**
 * Testimonials: quote cards in two rows that loop in opposite directions. Pointing at a row eases
 * it to a stop. Takes the shared block heading, and a `rubyQuote` template for the cards.
 *
 *   <ruby-quotes heading="Teams ship with it" [quotes]="quotes" />
 */
@Component({
  selector: 'ruby-quotes',
  imports: [NgTemplateOutlet, RubyBlock, RubyMarquee, RubyAvatar, RubyCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [RUBY_BLOCK_OPTIONS],
  host: { class: 'ruby-quotes' },
  template: `
    <ruby-block [options]="options">
      <ng-container ngProjectAs="[rubyBlockHead]"
        ><ng-content select="[rubyBlockHead]"
      /></ng-container>
      <div
        class="ruby-quotes-rows"
        [class.ruby-quotes-equal]="equalHeight()"
      >
        @for (row of rows(); track $index; let r = $index) {
          <ruby-marquee
            class="ruby-quotes-row"
            [speed]="speed()"
            [reverse]="$odd"
          >
            @for (q of row; track q.name) {
              <ruby-card class="ruby-quote-card">
                @if (quoteSlot(); as custom) {
                  <ng-container
                    *ngTemplateOutlet="
                      custom.template;
                      context: { $implicit: q, index: r * firstRow() + $index }
                    "
                  />
                } @else {
                  <figure>
                    <blockquote>{{ q.text }}</blockquote>
                    <figcaption>
                      <ruby-avatar
                        [name]="q.name"
                        [src]="q.avatar"
                        [size]="28"
                      />
                      <span
                        ><b>{{ q.name }}</b
                        >{{ q.role }}</span
                      >
                    </figcaption>
                  </figure>
                }
              </ruby-card>
            }
          </ruby-marquee>
        }
      </div>
    </ruby-block>
  `,
  styleUrl: './quotes.scss',
})
export class RubyQuotes {
  readonly quotes = input.required<readonly RubyQuote[]>();
  /** Match every card in both rows to the tallest quote. */
  readonly equalHeight = input(false, { transform: booleanAttribute });
  readonly speed = input(24, { transform: numberAttribute });

  protected readonly options = inject(RubyBlockOptions);
  protected readonly quoteSlot = contentChild(RubyQuoteTemplate);
  /** How many quotes the first row holds; the second row takes the rest. */
  protected readonly firstRow = computed(() => Math.ceil(this.quotes().length / 2));
  /** Two rows, each long enough to loop. */
  protected readonly rows = computed(() => {
    const q = this.quotes();
    const half = this.firstRow();
    return [q.slice(0, half), q.slice(half)].filter((r) => r.length > 0);
  });
}
