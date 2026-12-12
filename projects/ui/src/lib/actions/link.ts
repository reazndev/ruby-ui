import { ChangeDetectionStrategy, Component, ViewEncapsulation, booleanAttribute, input } from '@angular/core';
import { RubyIcon, rubyArrowUpRight } from '../icons';

/**
 * A text link with a faint underline that darkens on hover. `external` adds a trailing arrow and opens
 * a new tab safely.
 *
 *   <a rubyLink href="/changelog">Changelog</a>
 *   <a rubyLink href="https://angular.dev" external>Angular</a>
 */
@Component({
  selector: 'a[rubyLink]',
  imports: [RubyIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'ruby-link',
    '[attr.target]': 'external() ? "_blank" : null',
    '[attr.rel]': 'external() ? "noopener noreferrer" : null',
  },
  template: `<span class="ruby-link-text"><ng-content /></span>@if (external()) {<ruby-icon class="ruby-link-arrow" [icon]="arrow" />}`,
  styleUrl: './link.scss',
})
export class RubyLink {
  readonly external = input(false, { transform: booleanAttribute });
  protected readonly arrow = rubyArrowUpRight;
}
