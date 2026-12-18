import { ChangeDetectionStrategy, Component, Directive, ElementRef, ViewEncapsulation, computed, contentChild, effect, inject, input, untracked } from '@angular/core';
import { NgpDescription, NgpError, NgpFormField, NgpLabel, injectErrorState, injectFormFieldState } from 'ng-primitives/form-field';
import { NgControl } from '@angular/forms';
import { RubyAnimateHeight } from '../effects/animate-height';

/**
 * Wires a label, a control, help text and error messages together: ids, `for`,
 * `aria-labelledby` and `aria-describedby` come from ng-primitives form-field. The control can be
 * bound with reactive forms (`formControl`, `formControlName`) or signal forms (`[formField]`).
 * An error replaces the help text once the control is touched or dirty, and the message area
 * animates its height.
 *
 *   <ruby-form-field>
 *     <label rubyLabel>Email</label>
 *     <ruby-field><input rubyInput type="email" [formControl]="email" /></ruby-field>
 *     <p rubyDescription>We never share it.</p>
 *     <p rubyError="required">Enter your email.</p>
 *     <p rubyError="email">That is not an email address.</p>
 *   </ruby-form-field>
 */
@Component({
  selector: 'ruby-form-field',
  imports: [RubyAnimateHeight],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  hostDirectives: [NgpFormField],
  host: { class: 'ruby-form-field', '[attr.data-orientation]': 'orientation()' },
  template: `
    <ng-content />
    <div class="ruby-form-field-messages" rubyAnimateHeight>
      <ng-content select="[rubyDescription], [rubyError]" />
    </div>
  `,
  styleUrl: './form-field.scss',
})
export class RubyFormField {
  readonly orientation = input<'vertical' | 'horizontal'>('vertical');
  readonly formControl = contentChild(NgControl, { descendants: true });
}

/** The field's label. Gets `for` pointing at the control. */
@Directive({
  selector: '[rubyLabel]',
  hostDirectives: [{ directive: NgpLabel, inputs: ['id'] }],
  host: { class: 'ruby-label' },
})
export class RubyLabel {}

/** Help text, read after the label. Hidden while an error shows. */
@Directive({
  selector: '[rubyDescription]',
  hostDirectives: [{ directive: NgpDescription, inputs: ['id'] }],
  host: { class: 'ruby-description' },
})
export class RubyDescription {}

/**
 * An error message. `rubyError="required"` shows only for that validator; a bare `rubyError` shows for
 * any error. It shows once the control is touched or dirty, never on a fresh form.
 */
@Directive({
  selector: '[rubyError]',
  hostDirectives: [{ directive: NgpError, inputs: ['id', 'ngpErrorValidator: rubyError'] }],
  host: {
    class: 'ruby-error',
    '[attr.data-shown]': 'shown() ? "" : null',
  },
})
export class RubyError {
  private readonly error = injectErrorState();
  private readonly validator = inject(NgpError).validator;
  private readonly owner = inject(RubyFormField, { optional: true });
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly field = injectFormFieldState({ optional: true });

  constructor() {
    // Preserve projected copy and render API messages as text, never markup.
    const fallback = this.host.ownerDocument.createTextNode('');
    effect(() => {
      const errors = this.field()?.errors();
      const validator = this.validator() || errors?.[0];
      const detail = validator && this.owner?.formControl()?.errors?.[validator];
      if (!fallback.parentNode && !this.host.hasChildNodes()) this.host.appendChild(fallback);
      fallback.data = this.shown() && typeof detail?.message === 'string' ? detail.message : '';
    });
    // NgpError registers every failing validator, even while its message is hidden.
    effect(() => {
      const field = this.field();
      const id = this.error().id();
      // A new failure can register its ID while shown() stays false.
      const shown = this.error().hasError() && this.shown();
      untracked(() => shown ? field?.addDescription(id) : field?.removeDescription(id));
    });
  }

  protected readonly shown = computed(() => {
    const field = this.field();
    return this.error().hasError() && !!(field?.touched() || field?.dirty());
  });
}

export const RubyFormFieldImports = [RubyFormField, RubyLabel, RubyDescription, RubyError] as const;
