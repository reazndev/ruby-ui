import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { RubyNotice, RubyNoticeBody } from './notice';

/**
 * - `block`: the status icon sits beside the heading and text.
 * - `compact`: one line in a −1 pill with the colored icon, and an optional action at the end.
 */
export type RubyAlertVariant = 'block' | 'compact';

/**
 * A message inside content, in a recessed field; the border stays neutral.
 *
 *   <ruby-alert status="warning" heading="Unsaved changes">Leaving now discards them.</ruby-alert>
 *   <ruby-alert variant="compact" status="info">Synced 2 min ago <a rubyAlertAction href="…">Sync</a></ruby-alert>
 */
@Component({
  selector: 'ruby-alert',
  imports: [RubyNoticeBody],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-notice-body
      [icon]="shownIcon()"
      [variant]="variant()"
      [heading]="heading()"
    >
      <ng-content />
      <ng-container ngProjectAs="[rubyNoticeAction]"
        ><ng-content select="[rubyAlertAction]"
      /></ng-container>
    </ruby-notice-body>
  `,
  styleUrl: './alert.scss',
  host: {
    '[attr.role]': 'status() === "danger" ? "alert" : null',
    '[attr.data-variant]': 'variant()',
  },
})
export class RubyAlert extends RubyNotice {
  readonly variant = input<RubyAlertVariant>('block');
  readonly heading = input<string>();
}
