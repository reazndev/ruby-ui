import { ChangeDetectionStrategy, Component, ViewEncapsulation, booleanAttribute, input } from '@angular/core';
import { NgpToggle, injectToggleState } from 'ng-primitives/toggle';
import { RuShape } from '../foundations/shape';
import { RuIcon, RuIconData } from '../icons';
import { RuButtonSize } from './button';

/**
 * A button that stays pressed (ng-primitives toggle: `aria-pressed`, `data-selected`).
 * Off is a ghost button, on is a raised +1 control. Bind `[(selected)]`.
 *
 *   <button ruToggleButton [(selected)]="bold" [icon]="ruBold" aria-label="Bold"></button>
 *   <button ruToggleButton [icon]="ruBell" [iconOn]="ruBellOff">Mute</button>
 *
 * `iconOn` morphs the icon while selected.
 */
@Component({
  selector: 'button[ruToggleButton]',
  exportAs: 'ruToggleButton',
  imports: [RuIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [
    {
      directive: NgpToggle,
      inputs: ['ngpToggleSelected: selected', 'ngpToggleDisabled: disabled'],
      outputs: ['ngpToggleSelectedChange: selectedChange'],
    },
    RuShape,
  ],
  host: {
    class: 'ru-btn ru-interactive ru-toggle',
    '[class.ru-btn-only-icon]': 'iconOnly()',
    '[attr.data-size]': 'size()',
    '[attr.data-variant]': 'toggle().selected() ? "selected" : "ghost"',
    '[attr.data-layer]': 'toggle().selected() ? 1 : null',
    '[attr.data-paint]': 'toggle().selected() ? "control" : null',
  },
  template: `
    <span class="ru-btn-body">
      @if (icon(); as i) {
        <ru-icon [icon]="toggle().selected() ? (iconOn() ?? i) : i" morph="spring" />
      }
      <span class="ru-btn-label"><ng-content /></span>
    </span>
  `,
  styleUrls: ['./button.scss', './toggle-button.scss'],
})
export class RuToggleButton {
  readonly icon = input<RuIconData | null>(null);
  /** Icon while selected; morphs from `icon`. */
  readonly iconOn = input<RuIconData | null>(null);
  readonly size = input<RuButtonSize>('md');
  /** Square icon-only button; give it an `aria-label`. */
  readonly iconOnly = input(false, { transform: booleanAttribute });

  protected readonly toggle = injectToggleState();
}
