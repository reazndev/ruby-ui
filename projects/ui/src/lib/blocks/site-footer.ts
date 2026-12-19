import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  input,
  ViewEncapsulation,
} from '@angular/core';

import { RubyBlock, type RubyBlockLayout } from './block';
import { RubyLink } from '../actions/link';
import { RubyAppearanceSettings } from '../patterns/appearance/appearance';
import { injectRubyLabels } from '../services/labels';

export interface RubyFooterLink {
  readonly label: string;
  readonly href: string;
}

export interface RubyFooterColumn {
  readonly heading: string;
  readonly links: readonly RubyFooterLink[];
}

/**
 * A site footer: the brand (projected as `[rubyFooterBrand]`), link columns, a short note and the
 * theme and motion speed controls, which apply to the whole site and are remembered. `layout`
 * places the brand beside the columns (`aside`, stacked on narrow containers) or above them.
 *
 *   <ruby-site-footer [columns]="links" note="© 2026 Ruby Labs">
 *     <a rubyFooterBrand href="/">Ruby</a>
 *   </ruby-site-footer>
 */
@Component({
  selector: 'ruby-site-footer',
  imports: [RubyBlock, RubyLink, RubyAppearanceSettings],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ruby-site-footer' },
  template: `
    <footer class="ruby-footer-inner">
      <ruby-block
        class="ruby-footer-top"
        [layout]="layout()"
        align="start"
      >
        <div
          rubyBlockHead
          class="ruby-footer-brand"
          ><ng-content select="[rubyFooterBrand]"
        /></div>
        <nav
          class="ruby-footer-cols"
          [attr.aria-label]="labels.footer"
        >
          @for (col of columns(); track col.heading) {
            <div class="ruby-footer-col">
              <h3>{{ col.heading }}</h3>
              <ul>
                @for (link of col.links; track link.label) {
                  <li
                    ><a
                      rubyLink
                      [href]="link.href"
                      >{{ link.label }}</a
                    ></li
                  >
                }
              </ul>
            </div>
          }
        </nav>
      </ruby-block>
      <div class="ruby-footer-bottom">
        <p class="ruby-footer-note">{{ note() }}</p>
        @if (appearance()) {
          @defer (on viewport) {
            <ruby-appearance-settings look="compact" />
          } @placeholder {
            <div
              class="ruby-footer-space"
              aria-hidden="true"
            ></div>
          }
        }
      </div>
    </footer>
  `,
  styleUrl: './site-footer.scss',
})
export class RubySiteFooter {
  protected readonly labels = injectRubyLabels();
  readonly columns = input<readonly RubyFooterColumn[]>([]);
  readonly note = input('');
  readonly appearance = input(true, { transform: booleanAttribute });
  readonly layout = input<RubyBlockLayout>('aside');
}
