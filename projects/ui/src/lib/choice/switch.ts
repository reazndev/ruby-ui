import { ChangeDetectionStrategy, Component, booleanAttribute, input, model } from '@angular/core';
import { ngpSwitch, provideSwitchState } from 'ng-primitives/switch';
import { RuLayer } from '../foundations/shape/layer';
import { RuShape } from '../foundations/shape/shape';
import { RuIcon } from '../icons/icon';
import { ruCheck, ruX } from '../icons/icons';
import { RuFormControl, provideValueAccessor } from './form-control';
import { nameFromWrappingLabel } from './wrapping-label';

/**
 * An on/off switch. The knob holds an icon that morphs from a cross to a check, and the track
 * turns ruby. Text content is the label, placed before the track:
 *
 *   <ru-switch [(checked)]="autoDeploy">Auto-deploy</ru-switch>
 *   <ru-switch formControlName="sync" aria-label="Sync" />
 *
 * Track −1, knob +1. Works with signal forms (`checked` model), reactive and template forms.
 * Behaviour, keyboard and ARIA come from ng-primitives' switch.
 */
@Component({
  selector: 'ru-switch',
  imports: [RuShape, RuLayer, RuIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideSwitchState({ inherit: false }), provideValueAccessor(() => RuSwitch)],
  host: { class: 'ru-switch' },
  template: `
    <span class="label"><ng-content /></span>
    <span class="track" ruShape ruLayer="-1">
      <span class="knob" ruShape ruLayer="1" ruPaint="control">
        <ru-icon class="glyph" [icon]="checked() ? check : cross" morph="spring" />
      </span>
    </span>
  `,
  styleUrl: './switch.scss',
})
export class RuSwitch extends RuFormControl<boolean> {
  readonly checked = model(false);
  readonly required = input(false, { transform: booleanAttribute });

  protected readonly control = this.checked;
  protected readonly empty = false;
  protected readonly check = ruCheck;
  protected readonly cross = ruX;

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
