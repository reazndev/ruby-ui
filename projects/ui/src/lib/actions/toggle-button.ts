import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  Directive,
  input,
  type Signal,
  ViewEncapsulation,
} from '@angular/core';
import { injectToggleState, NgpToggle } from 'ng-primitives/toggle';

import { RubyShape } from '../foundations/shape/shape';
import { type RubyIconData } from '../icons';
import { RubyButtonBody, RubyButtonSurface } from './button-surface';

/** Host bindings of every toggle button. */
export const RUBY_TOGGLE_BUTTON_HOST = {
  class: 'ruby-toggle',
  '[class.ruby-btn-only-icon]': 'iconOnly()',
};

export const RUBY_TOGGLE_BUTTON_TEMPLATE = `
  <span rubyButtonBody [icon]="on() ? (iconOn() ?? icon()) : icon()" morph="spring">
    <ng-content />
  </span>
`;

/**
 * The look and inputs a toggle button shares, whoever owns its selected state: off is a ghost
 * button, on is a raised +1 control.
 */
@Directive()
export abstract class RubyToggleButtonLook extends RubyButtonSurface {
  readonly icon = input<RubyIconData | null>(null);
  /** Icon while selected; morphs from `icon`. */
  readonly iconOn = input<RubyIconData | null>(null);
  /** Square icon-only button; give it an `aria-label`. */
  readonly iconOnly = input(false, { transform: booleanAttribute });

  protected abstract readonly on: Signal<boolean>;
  protected readonly faceVariant = (): 'selected' | 'ghost' => (this.on() ? 'selected' : 'ghost');
}

/**
 * A button that stays pressed (ng-primitives toggle: `aria-pressed`, `data-selected`).
 * Off is a ghost button, on is a raised +1 control. Bind `[(selected)]`.
 *
 *   <button rubyToggleButton [(selected)]="bold" [icon]="rubyBold" aria-label="Bold"></button>
 *   <button rubyToggleButton [icon]="rubyBell" [iconOn]="rubyBellOff">Mute</button>
 *
 * `iconOn` morphs the icon while selected.
 */
@Component({
  selector: 'button[rubyToggleButton]',
  exportAs: 'rubyToggleButton',
  imports: [RubyButtonBody],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [
    {
      directive: NgpToggle,
      inputs: ['ngpToggleSelected: selected', 'ngpToggleDisabled: disabled'],
      outputs: ['ngpToggleSelectedChange: selectedChange'],
    },
    RubyShape,
  ],
  host: RUBY_TOGGLE_BUTTON_HOST,
  template: RUBY_TOGGLE_BUTTON_TEMPLATE,
  styleUrl: './toggle-button.scss',
})
export class RubyToggleButton extends RubyToggleButtonLook {
  private readonly toggle = injectToggleState();
  protected readonly on = computed(() => this.toggle().selected());
}
