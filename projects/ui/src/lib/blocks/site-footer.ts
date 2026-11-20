import { ChangeDetectionStrategy, Component, ViewEncapsulation, computed, input } from '@angular/core';
import { RuLink } from '../actions/link';
import { RuAppearanceSettings } from '../patterns/appearance/appearance';
import { RuDotHeadline } from './dot-headline';

export interface RuFooterLink {
  readonly label: string;
  readonly href: string;
}

export interface RuFooterColumn {
  readonly heading: string;
  readonly links: readonly RuFooterLink[];
}

/**
 * - `columns`: brand on the left, link columns on the right, a note and the controls below.
 * - `wordmark`: the same, closed by a dot-matrix wordmark that fills the width.
 */
export type RuFooterLook = 'columns' | 'wordmark';

/**
 * A site footer: the brand (projected as `[ruFooterBrand]`), link columns, a short note and the
 * theme and motion speed controls, which apply to the whole site and are remembered.
 *
 *   <ru-site-footer [columns]="links" note="© 2026 Ruby Labs" look="wordmark" wordmark="RUBY">
 *     <a ruFooterBrand href="/">Ruby</a>
 *   </ru-site-footer>
 */
@Component({
  selector: 'ru-site-footer',
  imports: [RuLink, RuAppearanceSettings, RuDotHeadline],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ru-site-footer', '[attr.data-look]': 'look()' },
  template: `
    <footer class="ru-footer-inner">
      <div class="ru-footer-top">
        <div class="ru-footer-brand"><ng-content select="[ruFooterBrand]" /></div>
        <nav class="ru-footer-cols" aria-label="Footer">
          @for (col of columns(); track col.heading) {
            <div class="ru-footer-col">
              <h3>{{ col.heading }}</h3>
              <ul>
                @for (link of col.links; track link.label) {
                  <li><a ruLink [href]="link.href">{{ link.label }}</a></li>
                }
              </ul>
            </div>
          }
        </nav>
      </div>
      @if (look() === 'wordmark' && wordmark()) {
        <ru-dot-headline class="ru-footer-mark" [words]="words()" [label]="wordmark()" [maxDot]="24" />
      }
      <div class="ru-footer-bottom">
        <p class="ru-footer-note">{{ note() }}</p>
        <ru-appearance-settings look="compact" />
      </div>
    </footer>
  `,
  styleUrl: './site-footer.scss',
})
export class RuSiteFooter {
  readonly columns = input<readonly RuFooterColumn[]>([]);
  readonly note = input('');
  readonly look = input<RuFooterLook>('columns');
  /** Text of the dot wordmark in the `wordmark` look; letters, digits and basic punctuation. */
  readonly wordmark = input('');

  protected readonly words = computed(() => [this.wordmark()]);
}
