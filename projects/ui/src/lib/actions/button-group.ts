import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  ViewEncapsulation,
} from '@angular/core';

import { buttonPaint, type RubyButtonVariant } from './button-surface';
import { RubyShape } from '../foundations/shape/shape';

export type RubyButtonGroupVariant = Extract<RubyButtonVariant, 'primary' | 'secondary'>;

/**
 * Buttons joined into one pill: the group draws a single shaped surface and its buttons become
 * segments with a hover fill and their own focus ring, split by hairline seams. The variant paints
 * the surface the way it paints a button: secondary (quiet, the default) or primary.
 *
 *   <ruby-button-group aria-label="Alignment">
 *     <button rubyButton [icon]="rubyAlignLeft">Left</button>
 *     <button rubyButton [icon]="rubyAlignCenter">Center</button>
 *   </ruby-button-group>
 */
@Component({
  selector: 'ruby-button-group',
  imports: [RubyShape],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    role: 'group',
    class: 'ruby-btn-group',
    '[attr.data-variant]': 'variant()',
  },
  template: `
    <span
      class="ruby-btn-group-surface"
      rubyShape
      data-layer="1"
      [attr.data-paint]="paint()"
    >
      <ng-content />
    </span>
  `,
  styleUrls: ['./button.scss', './button-group.scss'],
})
export class RubyButtonGroup {
  readonly variant = input<RubyButtonGroupVariant>('secondary');
  protected readonly paint = computed(() => buttonPaint(this.variant()));
}
