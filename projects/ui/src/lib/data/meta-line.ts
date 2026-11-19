import { ChangeDetectionStrategy, Component, ViewEncapsulation, input } from '@angular/core';
import { RuIcon, RuIconData } from '../icons';

/**
 * - `dots`: plain text runs separated by middle dots.
 * - `chips`: each item is a small recessed pill.
 * - `icons`: each item leads with its icon; space separates them.
 */
export type RuMetaLook = 'dots' | 'chips' | 'icons';

/** One piece of inline metadata, with an optional leading icon. */
@Component({
  selector: '[ruMetaItem]',
  imports: [RuIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ru-meta-item' },
  template: `@if (icon(); as i) {<ru-icon [icon]="i" />}<ng-content />`,
})
export class RuMetaItem {
  readonly icon = input<RuIconData>();
}

/**
 * Inline metadata like "Updated 2h ago · main". Items wrap as a group on narrow screens.
 *
 *   <ru-meta-line>
 *     <span ruMetaItem>Updated {{ at | ruRelativeTime }}</span>
 *     <span ruMetaItem [icon]="ruGitBranch">main</span>
 *   </ru-meta-line>
 */
@Component({
  selector: 'ru-meta-line',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ru-meta-line', '[attr.data-look]': 'look()' },
  template: `<ng-content />`,
  styleUrl: './meta-line.scss',
})
export class RuMetaLine {
  readonly look = input<RuMetaLook>('dots');
}
