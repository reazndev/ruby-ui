import { ChangeDetectionStrategy, Component, Directive, ViewEncapsulation, computed, input } from '@angular/core';
import { NgpDescription, NgpError, NgpFormField, NgpLabel, injectErrorState, injectFormFieldState } from 'ng-primitives/form-field';
import { RuAnimateHeight } from '../effects/animate-height';

/**
 * - `stack`: label above, help text and errors below (the sketch).
 * - `aside`: help text and errors sit at the end of the label row, so nothing below the field
 *   moves; an error slides in over the help text.
 * - `inline`: label beside the control (stacks again in narrow containers).
 */
export type RuFormFieldVariant = 'stack' | 'aside' | 'inline';

/**
 * Wires a label, a control, help text and error messages together: ids, `for`,
 * `aria-labelledby` and `aria-describedby` come from ng-primitives form-field. The control can be
 * bound with reactive forms (`formControl`, `formControlName`) or signal forms (`[formField]`).
 * An error replaces the help text once the control is touched or dirty, and the message area
 * animates its height.
 *
 *   <ru-form-field>
 *     <label ruLabel>Email</label>
 *     <ru-field><input ruInput type="email" [formControl]="email" /></ru-field>
 *     <p ruDescription>We never share it.</p>
 *     <p ruError="required">Enter your email.</p>
 *     <p ruError="email">That is not an email address.</p>
 *   </ru-form-field>
 */
@Component({
  selector: 'ru-form-field',
  imports: [RuAnimateHeight],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [NgpFormField],
  host: { class: 'ru-form-field', '[attr.data-variant]': 'variant()' },
  template: `
    <ng-content />
    <div class="ru-form-field-messages" ruAnimateHeight aria-live="polite">
      <ng-content select="[ruDescription], [ruError]" />
    </div>
  `,
  styleUrl: './form-field.scss',
})
export class RuFormField {
  readonly variant = input<RuFormFieldVariant>('stack');
}

/** The field's label. Gets `for` pointing at the control. */
@Directive({
  selector: '[ruLabel]',
  hostDirectives: [{ directive: NgpLabel, inputs: ['id'] }],
  host: { class: 'ru-label' },
})
export class RuLabel {}

/** Help text, read after the label. Hidden while an error shows. */
@Directive({
  selector: '[ruDescription]',
  hostDirectives: [{ directive: NgpDescription, inputs: ['id'] }],
  host: { class: 'ru-description' },
})
export class RuDescription {}

/**
 * An error message. `ruError="required"` shows only for that validator; a bare `ruError` shows for
 * any error. It shows once the control is touched or dirty, never on a fresh form.
 */
@Directive({
  selector: '[ruError]',
  hostDirectives: [{ directive: NgpError, inputs: ['id', 'ngpErrorValidator: ruError'] }],
  host: {
    class: 'ru-error',
    '[attr.data-shown]': 'shown() ? "" : null',
  },
})
export class RuError {
  private readonly error = injectErrorState();
  private readonly field = injectFormFieldState({ optional: true });

  protected readonly shown = computed(() => {
    const field = this.field();
    return this.error().hasError() && !!(field?.touched() || field?.dirty());
  });
}
