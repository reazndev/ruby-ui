import { ChangeDetectionStrategy, Component, ViewEncapsulation, computed, input, numberAttribute } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { RuHoverCard, RuHoverCardTrigger } from '../overlays/hover-card';
import { RuIcon, ruArrowUpRight } from '../icons';

/** Where a statement comes from. */
export interface RuCitationSource {
  readonly title: string;
  /** Opens in a new tab. Without it the marker only shows the card. */
  readonly href?: string;
  /** The site's name; defaults to the link's host ("nature.com"). */
  readonly site?: string;
  /** A short passage from the source that backs the statement. */
  readonly snippet?: string;
  /** A small logo for the site; without it the card shows the site's first letter. */
  readonly icon?: string;
}

/** `number`: a small numbered marker in the text, like a footnote. `chip`: the site's name in a pill, for a source list. */
export type RuCitationLook = 'number' | 'chip';

/**
 * An inline citation for an AI answer: a small raised marker in the text that shows its source in
 * a hover card (pointer rest or keyboard focus): the site, the title, the passage it relies on and
 * the address. With `href`, the marker is a link that opens the source in a new tab.
 *
 *   Ruby is a red gemstone<ru-citation [index]="1" [source]="sources[0]" />.
 *   <ru-citation look="chip" [source]="sources[1]" />
 */
@Component({
  selector: 'ru-citation',
  imports: [NgTemplateOutlet, RuHoverCard, RuHoverCardTrigger, RuIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ru-citation-host' },
  template: `
    @if (source().href) {
      <a
        class="ru-citation"
        [attr.data-look]="look()"
        [href]="source().href"
        target="_blank"
        rel="noopener noreferrer"
        [attr.aria-label]="label()"
        [ruHoverCardTrigger]="card"
      >
        <ng-container *ngTemplateOutlet="face" />
      </a>
    } @else {
      <button type="button" class="ru-citation" [attr.data-look]="look()" [attr.aria-label]="label()" [ruHoverCardTrigger]="card">
        <ng-container *ngTemplateOutlet="face" />
      </button>
    }

    <ng-template #face>
      @if (look() === 'chip') {
        <span class="ru-citation-mark" aria-hidden="true">
          @if (source().icon) {
            <img [src]="source().icon" alt="" />
          } @else {
            {{ initial() }}
          }
        </span>
        <span>{{ site() }}</span>
      } @else {
        {{ index() }}
      }
    </ng-template>

    <ng-template #card>
      <ru-hover-card class="ru-citation-card">
        <div class="ru-citation-site">
          <span class="ru-citation-mark" aria-hidden="true">
            @if (source().icon) {
              <img [src]="source().icon" alt="" />
            } @else {
              {{ initial() }}
            }
          </span>
          <span>{{ site() }}</span>
          @if (look() === 'number') {
            <span class="ru-citation-n">{{ index() }}</span>
          }
        </div>
        <div class="ru-citation-title">{{ source().title }}</div>
        @if (source().snippet) {
          <p class="ru-citation-snippet">{{ source().snippet }}</p>
        }
        @if (source().href) {
          <div class="ru-citation-url"><span>{{ path() }}</span><ru-icon [icon]="open" /></div>
        }
      </ru-hover-card>
    </ng-template>
  `,
  styleUrl: './citation.scss',
})
export class RuCitation {
  readonly source = input.required<RuCitationSource>();
  /** The number on the marker. */
  readonly index = input(1, { transform: numberAttribute });
  readonly look = input<RuCitationLook>('number');

  protected readonly open = ruArrowUpRight;
  private readonly url = computed(() => {
    try {
      return this.source().href ? new URL(this.source().href!, 'https://x.invalid') : null;
    } catch {
      return null;
    }
  });
  protected readonly site = computed(() => this.source().site ?? this.url()?.hostname.replace(/^www\./, '') ?? this.source().title);
  protected readonly initial = computed(() => (this.site()[0] ?? '?').toUpperCase());
  protected readonly path = computed(() => {
    const u = this.url();
    return u ? `${u.hostname.replace(/^www\./, '')}${u.pathname === '/' ? '' : u.pathname}` : '';
  });
  protected readonly label = computed(() => `Source ${this.look() === 'number' ? this.index() + ': ' : ''}${this.source().title}, ${this.site()}`);
}
