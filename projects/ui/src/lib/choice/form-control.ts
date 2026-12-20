import {
  booleanAttribute,
  computed,
  Directive,
  ElementRef,
  forwardRef,
  inject,
  Injector,
  input,
  output,
  type Provider,
  signal,
  type Signal,
  type Type,
  type WritableSignal,
} from '@angular/core';
import {
  type ControlValueAccessor,
  NG_VALUE_ACCESSOR,
  NgControl,
  Validators,
} from '@angular/forms';
import { controlStatus } from 'ng-primitives/utils';

import { relatedNode, requireElement } from '../foundations/targets';

/** Resolve NgControl after the value accessor exists to avoid a DI cycle. */
export function controlRequired(status = controlStatus()): Signal<true | null> {
  const injector = inject(Injector);
  return computed(() => {
    status();
    const control = injector.get(NgControl, null, { self: true })?.control;
    const required =
      control?.hasValidator(Validators.required) === true ||
      control?.hasValidator(Validators.requiredTrue) === true;
    return required ? true : null;
  });
}

/** Registers a choice control as the value accessor of its host, for reactive and template forms. */
export function provideValueAccessor(type: () => Type<unknown>): Provider {
  return { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(type), multi: true };
}

/**
 * The form side of every value control. The subclass owns a `model()` (`checked` or `value`),
 * which signal forms bind directly; this base adds the ControlValueAccessor for reactive and
 * template forms, merges `disabled` from the input and the form, and reports a blur as `touch`
 * so both kinds of form mark the field touched.
 *
 * User changes go through `commit()`, so the form hears them; writes from the form or a binding
 * set the model only. While `readonly`, `commit()` drops user changes: the value still shows,
 * submits and takes form writes, and the control stays focusable.
 */
@Directive({
  host: {
    '(focusout)': 'focusLeft($event)',
    '[attr.aria-required]': 'ariaOnHost ? formRequired() : null',
    '[attr.aria-invalid]': '(ariaOnHost && showInvalid()) || null',
    '[attr.aria-readonly]': '(ariaOnHost && readonly()) || null',
    '[attr.data-readonly]': 'readonly() ? "" : null',
  },
})
export abstract class RubyFormControl<T> implements ControlValueAccessor {
  readonly disabled = input(false, { transform: booleanAttribute });
  /**
   * Shows the value and keeps it in the form, but the user cannot change it. Signal forms bind it
   * from the field's `readonly` state.
   */
  readonly readonly = input(false, { transform: booleanAttribute });
  /** Focus left the control. Signal forms listen to this to mark the field touched. */
  readonly touch = output<void>();

  private readonly formStatus = controlStatus();
  protected readonly formRequired = controlRequired(this.formStatus);
  protected readonly showInvalid = computed(() => {
    const status = this.formStatus();
    return status.invalid === true && (status.dirty === true || status.touched === true);
  });

  private readonly controlHost: HTMLElement =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  /**
   * Whether the host carries the control's role, so its ARIA state goes on the host. A subclass
   * whose role sits on an inner element sets this to false and binds the state there.
   */
  protected readonly ariaOnHost: boolean = true;

  private readonly formDisabled = signal(false);
  /** Disabled by the input or by the form. */
  readonly isDisabled = computed(() => this.disabled() || this.formDisabled());

  /** The model the form reads and writes. */
  protected abstract readonly control: WritableSignal<T>;
  /** What a null from the form means. */
  protected abstract readonly empty: T;

  /** Focus the control from a validation summary. */
  focus(options?: FocusOptions): void {
    const host = this.controlHost;
    const target = host.matches('button, input, [tabindex="0"]')
      ? host
      : host.querySelector<HTMLElement>(
          'input:not([type="hidden"]), [tabindex="0"], button:not([disabled]):not([tabindex="-1"])',
        );
    target?.focus(options);
  }

  private changed: (value: T) => void = () => {
    /* Angular registers this callback when the control connects. */
  };
  private touched: () => void = () => {
    /* Angular registers this callback when the control connects. */
  };

  writeValue(value: T | null | undefined): void {
    this.control.set(value ?? this.empty);
  }
  registerOnChange(fn: (value: T) => void): void {
    this.changed = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.touched = fn;
  }
  setDisabledState(disabled: boolean): void {
    this.formDisabled.set(disabled);
  }

  protected commit(value: T): void {
    if (this.readonly()) {
      return;
    }
    this.control.set(value);
    this.changed(value);
  }
  protected focusLeft(event: FocusEvent): void {
    if (!requireElement(event.currentTarget, Element).contains(relatedNode(event.relatedTarget))) {
      this.markTouched();
    }
  }

  protected markTouched(): void {
    this.touch.emit();
    this.touched();
  }
}
