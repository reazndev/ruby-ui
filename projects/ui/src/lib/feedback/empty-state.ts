import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { RubyLayer } from '../foundations/shape/layer';
import { RubyShape } from '../foundations/shape/shape';
import { RubyIcon, type RubyIconData } from '../icons';

/**
 * - `well`: the icon, the line and the action stacked and centered inside a −1 well, for an empty
 *   panel or drop area.
 * - `badge`: the same stack on the ground, the icon in a raised disc.
 * - `row`: icon, line and action on one line, for an empty list inside a card.
 */
export type RubyEmptyStateVariant = 'badge' | 'well' | 'row';

/**
 * A message with an optional icon and a projected action.
 *
 *   <ruby-empty-state [icon]="rubyInbox" text="No issues yet">
 *     <button rubyButton variant="primary" [icon]="rubyPlus">New issue</button>
 *   </ruby-empty-state>
 */
@Component({
  selector: 'ruby-empty-state',
  imports: [RubyIcon, RubyShape, RubyLayer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="box"
      rubyShape
      [rubyLayer]="variant() === 'well' ? -1 : 0"
    >
      @if (icon(); as symbol) {
        <ruby-icon
          class="icon"
          [icon]="symbol"
          [badge]="variant() !== 'well'"
        />
      }
      <p class="text">
        {{ heading() ?? text() }}
        @if (description(); as detail) {
          <span class="detail">{{ detail }}</span>
        }
      </p>
      <span class="action"><ng-content /></span>
    </div>
  `,
  styleUrl: './empty-state.scss',
  host: { '[attr.data-variant]': 'variant()' },
})
export class RubyEmptyState {
  readonly icon = input<RubyIconData>();
  readonly text = input('');
  readonly heading = input<string>();
  readonly description = input<string>();
  readonly variant = input<RubyEmptyStateVariant>('well');
}
