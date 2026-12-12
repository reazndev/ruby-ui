import { ChangeDetectionStrategy, Component, ViewEncapsulation, booleanAttribute, input } from '@angular/core';
import { NgpToggle, injectToggleState } from 'ng-primitives/toggle';
import { RubyShape } from '../foundations/shape';
import { RubyIconData } from '../icons';
import { RubyButtonBody, RubyButtonSurface } from './button-surface';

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
  host: {
    class: 'ruby-toggle',
    '[class.ruby-btn-only-icon]': 'iconOnly()',
  },
  template: `
    <span rubyButtonBody [icon]="toggle().selected() ? (iconOn() ?? icon()) : icon()" morph="spring">
      <ng-content />
    </span>
  `,
  styleUrl: './toggle-button.scss',
})
export class RubyToggleButton extends RubyButtonSurface {
  readonly icon = input<RubyIconData | null>(null);
  /** Icon while selected; morphs from `icon`. */
  readonly iconOn = input<RubyIconData | null>(null);
  /** Square icon-only button; give it an `aria-label`. */
  readonly iconOnly = input(false, { transform: booleanAttribute });

  protected readonly toggle = injectToggleState();
  protected readonly faceVariant = (): 'selected' | 'ghost' => this.toggle().selected() ? 'selected' : 'ghost';
}
