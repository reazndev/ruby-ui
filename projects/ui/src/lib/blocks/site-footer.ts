import { NgTemplateOutlet } from '@angular/common';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  contentChild,
  Directive,
  inject,
  input,
  TemplateRef,
  ViewEncapsulation,
} from '@angular/core';

import { RubyBlock, type RubyBlockLayout } from './block';
import { RubyLink } from '../actions/link';
import { RubyThemeToggle } from '../patterns/theme-toggle/theme-toggle';
import { injectRubyLabels } from '../services/labels';

export interface RubyFooterLink {
  readonly label: string;
  readonly href: string;
}

export interface RubyFooterColumn {
  readonly heading: string;
  readonly links: readonly RubyFooterLink[];
}

export interface RubyFooterLinkContext {
  readonly $implicit: RubyFooterLink;
}

/**
 * Custom content for every footer link. The footer keeps the anchor and its `href`, and names the
 * link by `label`.
 *
 *   <ng-template rubyFooterLink let-link>{{ link.label }} <ruby-badge>New</ruby-badge></ng-template>
 */
@Directive({ selector: 'ng-template[rubyFooterLink]' })
export class RubyFooterLinkTemplate {
  static ngTemplateContextGuard(
    _dir: RubyFooterLinkTemplate,
    _context: unknown,
  ): _context is RubyFooterLinkContext {
    return true;
  }
  readonly template = inject<TemplateRef<RubyFooterLinkContext>>(TemplateRef);
}

/**
 * The footer shows a brand, link columns, a note and an optional theme button.
 * The brand sits beside the columns in the aside layout and above them on narrow
 * screens or in the stacked layout.
 *
 *   <ruby-site-footer [columns]="links" note="© 2026 Ruby Labs">
 *     <a rubyFooterBrand href="/">Ruby</a>
 *   </ruby-site-footer>
 */
@Component({
  selector: 'ruby-site-footer',
  imports: [NgTemplateOutlet, RubyBlock, RubyLink, RubyThemeToggle],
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
                      [attr.aria-label]="linkTemplate() ? link.label : null"
                    >
                      @if (linkTemplate(); as custom) {
                        <ng-container
                          *ngTemplateOutlet="custom.template; context: { $implicit: link }"
                        />
                      } @else {
                        <ng-container>{{ link.label }}</ng-container>
                      }
                    </a></li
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
          <button rubyThemeToggle></button>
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
  protected readonly linkTemplate = contentChild(RubyFooterLinkTemplate);
}
