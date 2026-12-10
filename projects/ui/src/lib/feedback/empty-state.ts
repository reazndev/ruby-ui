import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RuLayer, RuShape } from '../foundations/shape';
import { RuIcon, RuIconData } from '../icons';

/**
 * - `well`: the icon, the line and the action stacked and centered inside a −1 well, for an empty
 *   panel or drop area.
 * - `badge`: the same stack on the ground, the icon in a raised disc.
 * - `row`: icon, line and action on one line, for an empty list inside a card.
 */
export type RuEmptyStateVariant = 'badge' | 'well' | 'row';

/**
 * What an empty list shows: one icon, one line and one action (projected).
 *
 *   <ru-empty-state [icon]="ruInbox" text="No issues yet">
 *     <button ruButton variant="primary" [icon]="ruPlus">New issue</button>
 *   </ru-empty-state>
 */
@Component({
  selector: 'ru-empty-state',
  imports: [RuIcon, RuShape, RuLayer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="box" ruShape [ruLayer]="variant() === 'well' ? -1 : 0">
      <ru-icon class="icon" [icon]="icon()" [badge]="variant() !== 'well'" />
      <p class="text">{{ text() }}</p>
      <span class="action"><ng-content /></span>
    </div>
  `,
  styleUrl: './empty-state.scss',
  host: { '[attr.data-variant]': 'variant()' },
})
export class RuEmptyState {
  readonly icon = input.required<RuIconData>();
  readonly text = input.required<string>();
  readonly variant = input<RuEmptyStateVariant>('well');
}
