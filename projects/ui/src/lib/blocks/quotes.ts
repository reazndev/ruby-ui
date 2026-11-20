import { ChangeDetectionStrategy, Component, ViewEncapsulation, computed, input, numberAttribute, signal } from '@angular/core';
import { RuAvatar } from '../display/avatar';
import { RuContentSwap } from '../effects/content-swap';
import { RuIconData } from '../icons/format';
import { RuIcon } from '../icons/icon';
import { RuLayer } from '../foundations/shape/layer';
import { RuShape } from '../foundations/shape/shape';
import { RuInteractive } from '../foundations/interactions/interactive';
import { RuMarquee } from '../media/marquee';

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
 * Instant it holds still.
 *
 *   <ru-logo-strip [logos]="clients" />
 */
@Component({
  selector: 'ru-logo-strip',
  imports: [RuMarquee, RuIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ru-logo-strip' },
  template: `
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
  `,
  styleUrl: './quotes.scss',
})
export class RuLogoStrip {
  readonly logos = input.required<readonly RuLogo[]>();
  readonly speed = input(32, { transform: numberAttribute });
}

/**
 * - `rail`: quote cards in two rows that loop in opposite directions.
 * - `swap`: one large quote at a time; the people below pick it, and the quote slides in the
 *   direction of travel.
 */
export type RuQuotesLook = 'rail' | 'swap';

/**
 * Testimonials.
 *
 *   <ru-quotes [quotes]="quotes" look="swap" />
 */
@Component({
  selector: 'ru-quotes',
  imports: [RuMarquee, RuAvatar, RuContentSwap, RuShape, RuLayer, RuInteractive],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ru-quotes', '[attr.data-look]': 'look()' },
  template: `
    @if (look() === 'rail') {
      @for (row of rows(); track $index) {
        <ru-marquee class="ru-quotes-row" [speed]="24" [reverse]="$odd">
          @for (q of row; track q.name) {
            <figure class="ru-quote-card" ruShape ruLayer="1">
              <blockquote>{{ q.text }}</blockquote>
              <figcaption>
                <ru-avatar [name]="q.name" [src]="q.avatar" [size]="28" />
                <span><b>{{ q.name }}</b>{{ q.role }}</span>
              </figcaption>
            </figure>
          }
        </ru-marquee>
      }
    } @else {
      <ru-content-swap class="ru-quote-stage" [key]="index()" [direction]="direction()" distance="24px">
        <figure class="ru-quote-big">
          <blockquote>{{ current().text }}</blockquote>
          <figcaption><b>{{ current().name }}</b> · {{ current().role }}</figcaption>
        </figure>
      </ru-content-swap>
      <div class="ru-quote-people" role="group" aria-label="Pick a quote">
        @for (q of quotes(); track q.name; let i = $index) {
          <button
            type="button"
            class="ru-quote-person"
            ruInteractive
            [attr.aria-pressed]="i === index()"
            [attr.aria-label]="q.name"
            (click)="pick(i)"
          >
            <ru-avatar [name]="q.name" [src]="q.avatar" [size]="36" />
          </button>
        }
      </div>
    }
  `,
  styleUrl: './quotes.scss',
})
export class RuQuotes {
  readonly quotes = input.required<readonly RuQuote[]>();
  readonly look = input<RuQuotesLook>('rail');

  protected readonly index = signal(0);
  protected readonly direction = signal(1);
  protected readonly current = computed(() => this.quotes()[this.index()] ?? this.quotes()[0]);
  /** Two rows for the rail, each long enough to loop. */
  protected readonly rows = computed(() => {
    const q = this.quotes();
    const half = Math.ceil(q.length / 2);
    return [q.slice(0, half), q.slice(half)].filter((r) => r.length);
  });

  protected pick(i: number): void {
    if (i === this.index()) return;
    this.direction.set(i > this.index() ? 1 : -1);
    this.index.set(i);
  }
}
