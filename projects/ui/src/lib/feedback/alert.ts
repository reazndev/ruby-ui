import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RuLayer, RuShape } from '../foundations/shape';
import { RuIcon, RuIconData } from '../icons';
import { RU_STATUS_ICON, RuStatus } from './status';

/**
 * - `block`: the icon in a raised status disc on the left, heading and text beside it.
 * - `compact`: one line in a −1 pill with the colored icon, and an optional action at the end.
 */
export type RuAlertVariant = 'block' | 'compact';

/**
 * A message inside content, in a recessed field; the border stays neutral.
 *
 *   <ru-alert status="warning" heading="Unsaved changes">Leaving now discards them.</ru-alert>
 *   <ru-alert variant="compact" status="info">Synced 2 min ago <a ruAlertAction href="…">Sync</a></ru-alert>
 */
@Component({
  selector: 'ru-alert',
  imports: [RuShape, RuLayer, RuIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="box" ruShape ruLayer="-1">
      <ru-icon class="icon" [icon]="shownIcon()" [badge]="variant() === 'block'" />
      <div class="text">
        @if (heading() && variant() === 'block') {
          <b class="heading">{{ heading() }}</b>
        }
        <div class="body"><ng-content /></div>
      </div>
      <span class="action"><ng-content select="[ruAlertAction]" /></span>
    </div>
  `,
  styleUrl: './alert.scss',
  host: {
    '[attr.role]': 'status() === "danger" ? "alert" : null',
    '[attr.data-status]': 'status()',
    '[attr.data-variant]': 'variant()',
  },
})
export class RuAlert {
  readonly status = input<RuStatus>('info');
  readonly variant = input<RuAlertVariant>('block');
  readonly heading = input<string>();
  /** Replaces the status icon. */
  readonly icon = input<RuIconData>();

  protected readonly shownIcon = computed(() => this.icon() ?? RU_STATUS_ICON[this.status()]);
}
