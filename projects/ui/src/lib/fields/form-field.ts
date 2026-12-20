import {
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  Directive,
  effect,
  ElementRef,
  inject,
  input,
  signal,
  untracked,
  ViewEncapsulation,
} from '@angular/core';
import { type AbstractControl, NgControl } from '@angular/forms';
import {
  injectErrorState,
  injectFormFieldState,
  NgpDescription,
  NgpError,
  NgpFormField,
  NgpLabel,
} from 'ng-primitives/form-field';

import { RubyAnimateHeight } from '../effects/animate-height';
import { nonEmpty } from '../foundations/text';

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
 *
 * A validator on a group, such as "the passwords match", sets its error on the group. Point the
 * message at the group with `rubyErrorOf` to show it under one of the group's fields:
 *
 *   <p rubyError="mismatch" [rubyErrorOf]="form">The passwords do not match.</p>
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
    <div
      class="ruby-form-field-messages"
      rubyAnimateHeight
    >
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
 *
 * With `rubyErrorOf`, it reads the errors of that control (usually the `FormGroup` around the field)
 * instead. It still waits for the field's own control to be touched or dirty, so a mismatch under
 * "Confirm password" waits for that field; a form field without a control of its own waits for
 * the group.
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
  /** The control whose errors this message reads in place of the field's own control. */
  readonly of = input<AbstractControl | null>(null, { alias: 'rubyErrorOf' });

  private readonly error = injectErrorState();
  private readonly validator = inject(NgpError).validator;
  private readonly owner = inject(RubyFormField, { optional: true });
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly field = injectFormFieldState({ optional: true });

  /** Bumps on every event of `of`, whose state is not a signal. */
  private readonly groupEvents = signal(0);
  private readonly failing = computed(() => {
    const group = this.of();
    if (!group) {
      return this.error().hasError();
    }
    this.groupEvents();
    const validator = nonEmpty(this.validator());
    return validator !== undefined ? group.hasError(validator) : group.invalid;
  });

  /** What the form reports for the message's validator, such as `{ message }` from an API. */
  private readonly detail = computed<unknown>(() => {
    const group = this.of();
    this.groupEvents();
    const validator =
      nonEmpty(this.validator()) ??
      (group ? Object.keys(group.errors ?? {})[0] : this.field()?.errors()[0]);
    const source = group ?? this.owner?.formControl();
    return validator !== undefined && validator !== '' ? source?.errors?.[validator] : undefined;
  });

  protected readonly shown = computed(() => {
    const field = this.field();
    const group = this.of();
    this.groupEvents();
    const fieldUsed = field?.touched() === true || field?.dirty() === true;
    const groupUsed = !!group && !this.owner?.formControl() && (group.touched || group.dirty);
    return this.failing() && (fieldUsed || groupUsed);
  });

  constructor() {
    effect((onCleanup) => {
      const subscription = this.of()?.events.subscribe(() => this.groupEvents.update((n) => n + 1));
      onCleanup(() => subscription?.unsubscribe());
    });
    // Preserve projected copy and render API messages as text, never markup.
    const fallback = this.host.ownerDocument.createTextNode('');
    effect(() => {
      if (!fallback.parentNode && !this.host.hasChildNodes()) {
        this.host.appendChild(fallback);
      }
      fallback.data = this.shown() ? errorMessage(this.detail()) : '';
    });
    // NgpError registers every failing validator, even while its message is hidden.
    effect(() => {
      const field = this.field();
      const id = this.error().id();
      // A new failure can register its ID while shown() stays false, so the failure is read too.
      const shown = this.failing() && this.shown();
      untracked(() => (shown ? field?.addDescription(id) : field?.removeDescription(id)));
    });
  }
}

export const RubyFormFieldImports = [RubyFormField, RubyLabel, RubyDescription, RubyError] as const;

function errorMessage(detail: unknown): string {
  if (
    typeof detail === 'object' &&
    detail !== null &&
    'message' in detail &&
    typeof detail.message === 'string'
  ) {
    return detail.message;
  }
  return '';
}
