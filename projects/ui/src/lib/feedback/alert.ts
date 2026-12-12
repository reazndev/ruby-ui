import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RubyLayer, RubyShape } from '../foundations/shape';
import { RubyIcon, RubyIconData } from '../icons';
import { RUBY_STATUS_ICON, RubyStatus } from './status';

/**
 * - `block`: the icon in a raised status disc on the left, heading and text beside it.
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
  imports: [RubyShape, RubyLayer, RubyIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="box" rubyShape rubyLayer="-1">
      <ruby-icon class="icon" [icon]="shownIcon()" [badge]="variant() === 'block'" />
      <div class="text">
        @if (heading() && variant() === 'block') {
          <b class="heading">{{ heading() }}</b>
        }
        <div class="body"><ng-content /></div>
      </div>
      <span class="action"><ng-content select="[rubyAlertAction]" /></span>
    </div>
  `,
  styleUrl: './alert.scss',
  host: {
    '[attr.role]': 'status() === "danger" ? "alert" : null',
    '[attr.data-status]': 'status()',
    '[attr.data-variant]': 'variant()',
  },
})
export class RubyAlert {
  readonly status = input<RubyStatus>('info');
  readonly variant = input<RubyAlertVariant>('block');
  readonly heading = input<string>();
  /** Replaces the status icon. */
  readonly icon = input<RubyIconData>();

  protected readonly shownIcon = computed(() => this.icon() ?? RUBY_STATUS_ICON[this.status()]);
}
