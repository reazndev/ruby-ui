import { ChangeDetectionStrategy, Component, ViewEncapsulation, input } from '@angular/core';
import { RubyIcon } from '../icons/icon';
import { RubyIconData } from '../icons/format';

/** One piece of inline metadata, led by an optional icon. */
@Component({
  selector: '[rubyMetaItem]',
  imports: [RubyIcon],
  template: `@if (icon(); as i) {<ruby-icon [icon]="i" />}<ng-content />`,
  host: { class: 'ruby-meta-item' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RubyMetaItem {
  readonly icon = input<RubyIconData>();
}

/**
 * Inline metadata, such as when something changed and on which branch. Each item leads with its
 * icon and space separates the items; they wrap as a group on narrow screens. Each child element
 * is one item.
 *
 *   <ruby-meta>
 *     <span rubyMetaItem [icon]="rubyClock">{{ at | rubyRelativeTime }}</span>
 *     <span rubyMetaItem [icon]="rubyGitBranch">main</span>
 *   </ruby-meta>
 *
 * Pair it with `RubyRelativeTimePipe` (lib/data) for times.
 */
@Component({
  selector: 'ruby-meta',
  template: '<ng-content />',
  host: { class: 'ruby-meta' },
  styles: `
    .ruby-meta {
      display: inline-flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 4px 14px;
      min-width: 0;
      font: var(--weight-content) 12px/1.4 var(--font);
      color: var(--fg-2);
      font-variant-numeric: tabular-nums;
    }
    .ruby-meta > * { display: inline-flex; align-items: center; gap: 5px; min-width: 0; white-space: nowrap; }
    .ruby-meta ruby-icon { font-size: 14px; color: var(--fg-3); }
  `,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RubyMeta {}

export const RubyMetaImports = [RubyMeta, RubyMetaItem] as const;
