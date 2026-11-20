import { ChangeDetectionStrategy, Component, ViewEncapsulation, booleanAttribute, input } from '@angular/core';
import { RuIcon, ruArrowUpRight } from '../icons';

/**
 * A text link with a faint underline that darkens on hover. `external` adds a trailing arrow and opens
 * a new tab safely.
 *
 *   <a ruLink href="/changelog">Changelog</a>
 *   <a ruLink href="https://angular.dev" external>Angular</a>
 */
@Component({
  selector: 'a[ruLink]',
  imports: [RuIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'ru-link',
    '[attr.target]': 'external() ? "_blank" : null',
    '[attr.rel]': 'external() ? "noopener noreferrer" : null',
  },
  template: `<span class="ru-link-text"><ng-content /></span>@if (external()) {<ru-icon class="ru-link-arrow" [icon]="arrow" />}`,
  styleUrl: './link.scss',
})
export class RuLink {
  readonly external = input(false, { transform: booleanAttribute });
  protected readonly arrow = ruArrowUpRight;
}
