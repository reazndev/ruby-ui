import { booleanAttribute, ChangeDetectionStrategy, Component, input, model } from '@angular/core';
import { ngpCheckbox, provideCheckboxState } from 'ng-primitives/checkbox';

import { RubyCheckMark } from './check-mark';
import { provideValueAccessor, RubyFormControl } from './form-control';
import { nameFromWrappingLabel } from './wrapping-label';

/**
 * A checkbox: a sunken box that turns ruby, with the check (or the indeterminate dash) drawn in
 * white. The whole element is the control, so its text content is the label:
 *
 *   <ruby-checkbox [(checked)]="terms">Accept terms</ruby-checkbox>
 *   <ruby-checkbox formControlName="news">Newsletter</ruby-checkbox>
 *   <ruby-checkbox [checked]="some()" [indeterminate]="mixed()" (checkedChange)="all($event)" />
 *
 * Works with signal forms (`checked` model), reactive and template forms (ControlValueAccessor).
 * Behaviour, keyboard and ARIA come from ng-primitives' checkbox.
 */
@Component({
  selector: 'ruby-checkbox',
  imports: [RubyCheckMark],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideCheckboxState(), provideValueAccessor(() => RubyCheckbox)],
  host: { class: 'ruby-checkbox' },
  template: `
    <ruby-check-mark
      class="box"
      [checked]="checked()"
      [indeterminate]="indeterminate()"
    />
    <span class="label"><ng-content /></span>
  `,
  styleUrl: './checkbox.scss',
})
export class RubyCheckbox extends RubyFormControl<boolean> {
  readonly checked = model(false);
  readonly indeterminate = model(false);
  readonly required = input(false, { transform: booleanAttribute });

  protected readonly control = this.checked;
  protected readonly empty = false;

  constructor() {
    super();
    nameFromWrappingLabel();
    ngpCheckbox({
      checked: this.checked,
      indeterminate: this.indeterminate,
      disabled: this.isDisabled,
      required: this.required,
      onCheckedChange: (value) => this.commit(value),
      onIndeterminateChange: (value) => this.indeterminate.set(value),
    });
  }
}
