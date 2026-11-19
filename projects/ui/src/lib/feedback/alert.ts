import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RuLayer, RuShape } from '../foundations/shape';
import { RuIcon, RuIconData } from '../icons';
import { RU_STATUS_ICON, RuStatus } from './status';

/**
 * - `field`: a −1 field with the colored icon beside the heading and text.
 * - `well`: the colored icon in a raised disc on the left, heading and text beside it.
 * - `compact`: one line in a −1 pill, with an optional action at the end.
 */
export type RuAlertVariant = 'field' | 'well' | 'compact';

/**
 * A message inside content. A recessed field with a colored icon; the border stays neutral.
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
      <ru-icon class="icon" [icon]="shownIcon()" [badge]="variant() === 'well'" />
      <div class="text">
        @if (heading() && variant() !== 'compact') {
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
  readonly variant = input<RuAlertVariant>('field');
  readonly heading = input<string>();
  /** Replaces the status icon. */
  readonly icon = input<RuIconData>();

  protected readonly shownIcon = computed(() => this.icon() ?? RU_STATUS_ICON[this.status()]);
}
