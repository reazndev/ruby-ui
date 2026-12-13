import { ChangeDetectionStrategy, Component, Directive, Signal, ViewEncapsulation, booleanAttribute, computed, input } from '@angular/core';
import { NgpToggle, injectToggleState } from 'ng-primitives/toggle';
import { RuShape } from '../foundations/shape';
import { RuIcon, RuIconData } from '../icons';
import { RuButtonSize } from './button';

/** Host bindings of every toggle button: off is a ghost, on is a raised +1 control. */
export const RU_TOGGLE_BUTTON_HOST = {
  class: 'ru-btn ru-interactive ru-toggle',
  '[class.ru-btn-only-icon]': 'iconOnly()',
  '[attr.data-size]': 'size()',
  '[attr.data-variant]': 'on() ? "selected" : "ghost"',
  '[attr.data-layer]': 'on() ? 1 : null',
  '[attr.data-paint]': 'on() ? "control" : null',
};

export const RU_TOGGLE_BUTTON_TEMPLATE = `
  <span class="ru-btn-body">
    @if (icon(); as i) {
      <ru-icon [icon]="on() ? (iconOn() ?? i) : i" morph="spring" />
    }
    <ng-content />
  </span>
`;

/** The look and inputs a toggle button shares, whoever owns its selected state. */
@Directive()
export abstract class RuToggleButtonLook {
  readonly icon = input<RuIconData | null>(null);
  /** Icon while selected; morphs from `icon`. */
  readonly iconOn = input<RuIconData | null>(null);
  readonly size = input<RuButtonSize>('md');
  /** Square icon-only button; give it an `aria-label`. */
  readonly iconOnly = input(false, { transform: booleanAttribute });

  protected abstract readonly on: Signal<boolean>;
}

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
  host: RU_TOGGLE_BUTTON_HOST,
  template: RU_TOGGLE_BUTTON_TEMPLATE,
  styleUrls: ['./button.scss', './toggle-button.scss'],
})
export class RuToggleButton extends RuToggleButtonLook {
  private readonly toggle = injectToggleState();
  protected readonly on = computed(() => this.toggle().selected());
}
