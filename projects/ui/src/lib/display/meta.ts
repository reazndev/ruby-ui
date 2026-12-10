import { ChangeDetectionStrategy, Component, ViewEncapsulation, input } from '@angular/core';
import { RuIcon } from '../icons/icon';
import { RuIconData } from '../icons/format';

/** One piece of inline metadata, led by an optional icon. */
@Component({
  selector: '[ruMetaItem]',
  imports: [RuIcon],
  template: `@if (icon(); as i) {<ru-icon [icon]="i" />}<ng-content />`,
  host: { class: 'ru-meta-item' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RuMetaItem {
  readonly icon = input<RuIconData>();
}

/**
 * Inline metadata, such as when something changed and on which branch. Each item leads with its
 * icon and space separates the items; they wrap as a group on narrow screens. Each child element
 * is one item.
 *
 *   <ru-meta>
 *     <span ruMetaItem [icon]="ruClock">{{ at | ruRelativeTime }}</span>
 *     <span ruMetaItem [icon]="ruGitBranch">main</span>
 *   </ru-meta>
 *
 * Pair it with `RuRelativeTimePipe` (lib/data) for times.
 */
@Component({
  selector: 'ru-meta',
  template: '<ng-content />',
  host: { class: 'ru-meta' },
  styles: `
    .ru-meta {
      display: inline-flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 4px 14px;
      min-width: 0;
      font: var(--weight-content) 12px/1.4 var(--font);
      color: var(--fg-2);
      font-variant-numeric: tabular-nums;
    }
    .ru-meta > * { display: inline-flex; align-items: center; gap: 5px; min-width: 0; white-space: nowrap; }
    .ru-meta ru-icon { font-size: 14px; color: var(--fg-3); }
  `,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RuMeta {}
