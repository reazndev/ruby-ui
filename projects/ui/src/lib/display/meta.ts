import { ChangeDetectionStrategy, Component, ViewEncapsulation, input } from '@angular/core';

/**
 * - `dots`: items separated by a middle dot. Linear's "Updated 2h ago · main".
 * - `icons`: each item leads with its own icon, no separators.
 * - `chips`: each item in a small −1 pill.
 */
export type RuMetaVariant = 'dots' | 'icons' | 'chips';

/**
 * Inline metadata. Each child element is one item.
 *
 *   <ru-meta><span>Updated {{ at | ruRelativeTime }}</span><span>main</span></ru-meta>
 *
 * Pair it with `RuRelativeTimePipe` (lib/data) for times.
 */
@Component({
  selector: 'ru-meta',
  template: '<ng-content />',
  host: { class: 'ru-meta', '[attr.data-variant]': 'variant()' },
  styles: `
    .ru-meta {
      display: inline-flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 4px 10px;
      min-width: 0;
      font-size: 12.5px;
      color: var(--fg-3);
      font-variant-numeric: tabular-nums;
    }
    .ru-meta > * { display: inline-flex; align-items: center; gap: 5px; min-width: 0; white-space: nowrap; }
    .ru-meta ru-icon { font-size: 14px; }

    .ru-meta[data-variant='dots'] { column-gap: 0; }
    .ru-meta[data-variant='dots'] > * + *::before {
      content: '·';
      margin: 0 7px;
      color: var(--fg-3);
      opacity: 0.7;
    }

    .ru-meta[data-variant='chips'] { gap: 6px; }
    .ru-meta[data-variant='chips'] > * {
      height: 22px;
      padding: 0 8px;
      border-radius: var(--r);
      background: var(--l-n1-bg);
      box-shadow: var(--l-n1);
      color: var(--fg-2);
    }
  `,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RuMeta {
  readonly variant = input<RuMetaVariant>('dots');
}
