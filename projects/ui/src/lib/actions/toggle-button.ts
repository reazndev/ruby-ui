import { ChangeDetectionStrategy, Component, ViewEncapsulation, booleanAttribute, input } from '@angular/core';
import { NgpToggle, injectToggleState } from 'ng-primitives/toggle';
import { RubyShape } from '../foundations/shape';
import { RubyIcon, RubyIconData } from '../icons';
import { RubyButtonSize } from './button';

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
  imports: [RubyIcon],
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
    class: 'ruby-btn ruby-interactive ruby-toggle',
    '[class.ruby-btn-only-icon]': 'iconOnly()',
    '[attr.data-size]': 'size()',
    '[attr.data-variant]': 'toggle().selected() ? "selected" : "ghost"',
    '[attr.data-layer]': 'toggle().selected() ? 1 : null',
    '[attr.data-paint]': 'toggle().selected() ? "control" : null',
  },
  template: `
    <span class="ruby-btn-body">
      @if (icon(); as i) {
        <ruby-icon [icon]="toggle().selected() ? (iconOn() ?? i) : i" morph="spring" />
      }
      <span class="ruby-btn-label"><ng-content /></span>
    </span>
  `,
  styleUrls: ['./button.scss', './toggle-button.scss'],
})
export class RubyToggleButton {
  readonly icon = input<RubyIconData | null>(null);
  /** Icon while selected; morphs from `icon`. */
  readonly iconOn = input<RubyIconData | null>(null);
  readonly size = input<RubyButtonSize>('md');
  /** Square icon-only button; give it an `aria-label`. */
  readonly iconOnly = input(false, { transform: booleanAttribute });

  protected readonly toggle = injectToggleState();
}
