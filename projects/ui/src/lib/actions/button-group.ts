import { ChangeDetectionStrategy, Component, ElementRef, ViewEncapsulation, input, viewChild } from '@angular/core';
import { RuShape } from '../foundations/shape';
import { buttonGroupShape } from './group-shape';

export type RuButtonGroupVariant = 'primary' | 'secondary';
/** `line`: hairline seams in one pill. `pinch`: the outline pinches in at each seam. */
export type RuButtonGroupSeam = 'line' | 'pinch';

/**
 * Buttons joined into one pill: the group draws a single shaped surface and its buttons become
 * segments with a hover fill and their own focus ring.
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
    '[attr.data-seam]': 'seam()',
  },
  template: `
    <span #surface class="ru-btn-group-surface" [ruShape]="kind" data-layer="1" [attr.data-paint]="variant() === 'primary' ? 'primary' : 'control'">
      <ng-content />
    </span>
  `,
  styleUrls: ['./button.scss', './button-group.scss'],
})
export class RuButtonGroup {
  readonly variant = input<RuButtonGroupVariant>('secondary');
  readonly seam = input<RuButtonGroupSeam>('line');

  private readonly surface = viewChild.required<ElementRef<HTMLElement>>('surface');

  protected readonly kind = buttonGroupShape(() => {
    const el = this.surface().nativeElement;
    const box = el.getBoundingClientRect();
    const k = box.width / el.offsetWidth || 1;
    const segments = [...el.children].filter((c) => c.classList.contains('ru-btn'));
    return segments.slice(1).map((s) => (s.getBoundingClientRect().left - box.left) / k);
  });
}
