import { ChangeDetectionStrategy, Component, ViewEncapsulation, computed, inject, input, numberAttribute } from '@angular/core';
import { RuAvatar } from '../display/avatar';
import { RuIconData } from '../icons/format';
import { RuIcon } from '../icons/icon';
import { RuCard } from '../layout/card';
import { RuMarquee } from '../media/marquee';
import { RU_BLOCK_OPTIONS, RuBlock, RuBlockOptions } from './block';

export interface RuQuote {
  readonly text: string;
  readonly name: string;
  readonly role: string;
  readonly avatar?: string;
}

export interface RuLogo {
  readonly label: string;
  readonly icon?: RuIconData;
}

/**
 * A row of customer or client logos that loops slowly; pointing at it eases it to a stop, and at
 * Instant it holds still. Takes the shared block heading; an `eyebrow` alone ("Trusted by") reads
 * well beside it with `layout="aside"`.
 *
 *   <ru-logo-strip eyebrow="Trusted by" [logos]="clients" />
 */
@Component({
  selector: 'ru-logo-strip',
  imports: [RuBlock, RuMarquee, RuIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [RU_BLOCK_OPTIONS],
  host: { class: 'ru-logo-strip' },
  template: `
    <ru-block [options]="options">
      <ng-container ngProjectAs="[ruBlockHead]"><ng-content select="[ruBlockHead]" /></ng-container>
      <ru-marquee [speed]="speed()">
        @for (logo of logos(); track logo.label) {
          <span class="ru-logo">
            @if (logo.icon) {
              <ru-icon [icon]="logo.icon" />
            }
            {{ logo.label }}
          </span>
        }
      </ru-marquee>
    </ru-block>
  `,
  styleUrl: './quotes.scss',
})
export class RuLogoStrip {
  readonly logos = input.required<readonly RuLogo[]>();
  readonly speed = input(32, { transform: numberAttribute });

  protected readonly options = inject(RuBlockOptions);
}

/**
 * Testimonials: quote cards in two rows that loop in opposite directions. Pointing at a row eases
 * it to a stop. Takes the shared block heading.
 *
 *   <ru-quotes heading="Teams ship with it" [quotes]="quotes" />
 */
@Component({
  selector: 'ru-quotes',
  imports: [RuBlock, RuMarquee, RuAvatar, RuCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [RU_BLOCK_OPTIONS],
  host: { class: 'ru-quotes' },
  template: `
    <ru-block [options]="options">
      <ng-container ngProjectAs="[ruBlockHead]"><ng-content select="[ruBlockHead]" /></ng-container>
      <div class="ru-quotes-rows">
        @for (row of rows(); track $index) {
          <ru-marquee class="ru-quotes-row" [speed]="speed()" [reverse]="$odd">
            @for (q of row; track q.name) {
              <ru-card class="ru-quote-card">
                <figure>
                  <blockquote>{{ q.text }}</blockquote>
                  <figcaption>
                    <ru-avatar [name]="q.name" [src]="q.avatar" [size]="28" />
                    <span><b>{{ q.name }}</b>{{ q.role }}</span>
                  </figcaption>
                </figure>
              </ru-card>
            }
          </ru-marquee>
        }
      </div>
    </ru-block>
  `,
  styleUrl: './quotes.scss',
})
export class RuQuotes {
  readonly quotes = input.required<readonly RuQuote[]>();
  readonly speed = input(24, { transform: numberAttribute });

  protected readonly options = inject(RuBlockOptions);
  /** Two rows, each long enough to loop. */
  protected readonly rows = computed(() => {
    const q = this.quotes();
    const half = Math.ceil(q.length / 2);
    return [q.slice(0, half), q.slice(half)].filter((r) => r.length);
  });
}
