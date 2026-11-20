import { ChangeDetectionStrategy, Component, ViewEncapsulation, input } from '@angular/core';
import { RuLink } from '../actions/link';
import { RuAppearanceSettings } from '../patterns/appearance/appearance';
import { RuBlock, RuBlockLayout } from './block';

export interface RuFooterLink {
  readonly label: string;
  readonly href: string;
}

export interface RuFooterColumn {
  readonly heading: string;
  readonly links: readonly RuFooterLink[];
}

/**
 * A site footer: the brand (projected as `[ruFooterBrand]`), link columns, a short note and the
 * theme and motion speed controls, which apply to the whole site and are remembered. `layout`
 * places the brand beside the columns (`aside`, stacked on narrow containers) or above them.
 *
 *   <ru-site-footer [columns]="links" note="© 2026 Ruby Labs">
 *     <a ruFooterBrand href="/">Ruby</a>
 *   </ru-site-footer>
 */
@Component({
  selector: 'ru-site-footer',
  imports: [RuBlock, RuLink, RuAppearanceSettings],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ru-site-footer' },
  template: `
    <footer class="ru-footer-inner">
      <ru-block class="ru-footer-top" [layout]="layout()" align="start">
        <div ruBlockHead class="ru-footer-brand"><ng-content select="[ruFooterBrand]" /></div>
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
      </ru-block>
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
  readonly layout = input<RuBlockLayout>('aside');
}
