import { booleanAttribute, ChangeDetectionStrategy, Component, input, model } from '@angular/core';
import { ngpSwitch, provideSwitchState } from 'ng-primitives/switch';

import { provideValueAccessor, RubyFormControl } from './form-control';
import { nameFromWrappingLabel } from './wrapping-label';
import { RubyControlShape } from '../foundations/shape/control-shape';
import { RubyLayer } from '../foundations/shape/layer';
import { RubyIcon } from '../icons/icon';
import { rubyCheck, rubyX } from '../icons/icons';

/**
 * An on/off switch. The knob holds an icon that morphs from a cross to a check, and the track
 * turns ruby. Text content is the label, placed before the track:
 *
 *   <ruby-switch [(checked)]="autoDeploy">Auto-deploy</ruby-switch>
 *   <ruby-switch formControlName="sync" aria-label="Sync" />
 *
 * Track −1, knob +1. Works with signal forms (`checked` model), reactive and template forms.
 * Behaviour, keyboard and ARIA come from ng-primitives' switch.
 */
@Component({
  selector: 'ruby-switch',
  imports: [RubyControlShape, RubyLayer, RubyIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideSwitchState({ inherit: false }), provideValueAccessor(() => RubySwitch)],
  host: { class: 'ruby-switch' },
  template: `
    <span class="label"><ng-content /></span>
    <span
      class="track"
      rubyControlShape
      rubyLayer="-1"
    >
      <span
        class="knob"
        rubyControlShape
        rubyLayer="1"
        rubyPaint="control"
      >
        <ruby-icon
          class="glyph"
          [icon]="checked() ? check : cross"
          morph="spring"
        />
      </span>
    </span>
  `,
  styleUrl: './switch.scss',
})
export class RubySwitch extends RubyFormControl<boolean> {
  readonly checked = model(false);
  readonly required = input(false, { transform: booleanAttribute });

  protected readonly control = this.checked;
  protected readonly empty = false;
  protected readonly check = rubyCheck;
  protected readonly cross = rubyX;

  constructor() {
    super();
    nameFromWrappingLabel();
    ngpSwitch({
      checked: this.checked,
      disabled: this.isDisabled,
      required: this.required,
      onCheckedChange: (value) => this.commit(value),
    });
  }
}
