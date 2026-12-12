import { ChangeDetectionStrategy, Component, booleanAttribute, input, model } from '@angular/core';
import { ngpCheckbox, provideCheckboxState } from 'ng-primitives/checkbox';
import { RubyLayer } from '../foundations/shape/layer';
import { RubyShape } from '../foundations/shape/shape';
import { RubyFormControl, provideValueAccessor } from './form-control';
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
  imports: [RubyShape, RubyLayer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideCheckboxState(), provideValueAccessor(() => RubyCheckbox)],
  host: { class: 'ruby-checkbox' },
  template: `
    <span class="box" rubyShape rubyLayer="-1">
      <svg class="mark" viewBox="0 0 18 18" aria-hidden="true" focusable="false">
        <path class="tick" pathLength="1" d="M5 9.3 7.6 11.9 13 6.2" />
        <path class="dash" pathLength="1" d="M5.5 9h7" />
      </svg>
    </span>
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
