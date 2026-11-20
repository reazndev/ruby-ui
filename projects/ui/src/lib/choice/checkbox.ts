import { ChangeDetectionStrategy, Component, booleanAttribute, input, model } from '@angular/core';
import { ngpCheckbox, provideCheckboxState } from 'ng-primitives/checkbox';
import { RuLayer } from '../foundations/shape/layer';
import { RuShape } from '../foundations/shape/shape';
import { RuFormControl, provideValueAccessor } from './form-control';
import { nameFromWrappingLabel } from './wrapping-label';

/**
 * - `fill`: a sunken box that turns ruby, with the check drawn in white.
 * - `round`: a round well; a ruby disc springs out from the centre, then the check draws.
 * - `draw`: a raised neutral box; a ruby check draws over it and runs past its corner.
 */
export type RuCheckboxLook = 'fill' | 'round' | 'draw';

/**
 * A checkbox with an animated check stroke and an indeterminate dash. The whole element is the
 * control, so its text content is the label:
 *
 *   <ru-checkbox [(checked)]="terms">Accept terms</ru-checkbox>
 *   <ru-checkbox look="round" formControlName="news">Newsletter</ru-checkbox>
 *   <ru-checkbox [checked]="some()" [indeterminate]="mixed()" (checkedChange)="all($event)" />
 *
 * Works with signal forms (`checked` model), reactive and template forms (ControlValueAccessor).
 * Behaviour, keyboard and ARIA come from ng-primitives' checkbox.
 */
@Component({
  selector: 'ru-checkbox',
  imports: [RuShape, RuLayer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideCheckboxState(), provideValueAccessor(() => RuCheckbox)],
  host: { class: 'ru-checkbox', '[attr.data-look]': 'look()' },
  template: `
    <span class="box" ruShape [ruLayer]="look() === 'draw' ? 1 : -1" ruPaint="control">
      @if (look() === 'round') {
        <span class="disc" ruShape ruLayer="1" ruPaint="primary"></span>
      }
      <svg class="mark" viewBox="0 0 18 18" aria-hidden="true" focusable="false">
        @if (look() === 'draw') {
          <path class="tick" pathLength="1" d="M4.6 9.6 7.9 12.9 16.6 1.8" />
        } @else {
          <path class="tick" pathLength="1" d="M5 9.3 7.6 11.9 13 6.2" />
        }
        <path class="dash" pathLength="1" d="M5.5 9h7" />
      </svg>
    </span>
    <span class="label"><ng-content /></span>
  `,
  styleUrl: './checkbox.scss',
})
export class RuCheckbox extends RuFormControl<boolean> {
  readonly checked = model(false);
  readonly indeterminate = model(false);
  readonly required = input(false, { transform: booleanAttribute });
  readonly look = input<RuCheckboxLook>('fill');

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
