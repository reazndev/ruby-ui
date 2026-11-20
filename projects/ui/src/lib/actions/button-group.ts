import { ChangeDetectionStrategy, Component, ViewEncapsulation, computed, input } from '@angular/core';
import { RuShape } from '../foundations/shape';
import { RuButtonVariant, buttonPaint } from './button';

export type RuButtonGroupVariant = Extract<RuButtonVariant, 'primary' | 'secondary' | 'raised'>;

/**
 * Buttons joined into one pill: the group draws a single shaped surface and its buttons become
 * segments with a hover fill and their own focus ring, split by hairline seams. The variant paints
 * the surface the way it paints a button: raised (default), primary or secondary (quiet).
 *
 *   <ru-button-group aria-label="Alignment">
 *     <button ruButton [icon]="ruAlignLeft">Left</button>
 *     <button ruButton [icon]="ruAlignCenter">Center</button>
 *   </ru-button-group>
 */
@Component({
  selector: 'ru-button-group',
  imports: [RuShape],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    role: 'group',
    class: 'ru-btn-group',
    '[attr.data-variant]': 'variant()',
  },
  template: `
    <span class="ru-btn-group-surface" ruShape data-layer="1" [attr.data-paint]="paint()">
      <ng-content />
    </span>
  `,
  styleUrls: ['./button.scss', './button-group.scss'],
})
export class RuButtonGroup {
  readonly variant = input<RuButtonGroupVariant>('raised');
  protected readonly paint = computed(() => buttonPaint(this.variant()));
}
