import { Directive, Injector, ElementRef, Provider, Type, WritableSignal, booleanAttribute, computed, forwardRef, inject, input, output, signal } from '@angular/core';
import { controlStatus } from 'ng-primitives/utils';
import { ControlValueAccessor, NgControl, NG_VALUE_ACCESSOR, Validators } from '@angular/forms';

/** Resolve NgControl after the value accessor exists to avoid a DI cycle. */
export function controlRequired(status = controlStatus()) {
  const injector = inject(Injector);
  return computed(() => {
    status();
    const control = injector.get(NgControl, null, { self: true })?.control;
    return control?.hasValidator?.(Validators.required) || control?.hasValidator?.(Validators.requiredTrue) || null;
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
 * set the model only.
 */
@Directive({ host: {
  '(focusout)': 'focusLeft($event)',
  '[attr.aria-required]': 'formRequired()',
  '[attr.aria-invalid]': 'showInvalid() || null',
} })
export abstract class RubyFormControl<T> implements ControlValueAccessor {
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Focus left the control. Signal forms listen to this to mark the field touched. */
  readonly touch = output<void>();

  private readonly formStatus = controlStatus();
  protected readonly formRequired = controlRequired(this.formStatus);
  protected readonly showInvalid = computed(() => {
    const status = this.formStatus();
    return status.invalid && (status.dirty || status.touched);
  });

  private readonly controlHost: HTMLElement = inject(ElementRef).nativeElement;

  /** Focus the control from a validation summary. */
  focus(options?: FocusOptions): void {
    const host = this.controlHost;
    const target = host.matches('button, input, [tabindex="0"]') ? host :
      host.querySelector<HTMLElement>('input:not([type="hidden"]), [tabindex="0"], button:not([disabled]):not([tabindex="-1"])');
    target?.focus(options);
  }

  private readonly formDisabled = signal(false);
  /** Disabled by the input or by the form. */
  readonly isDisabled = computed(() => this.disabled() || this.formDisabled());

  /** The model the form reads and writes. */
  protected abstract readonly control: WritableSignal<T>;
  /** What a null from the form means. */
  protected abstract readonly empty: T;

  private changed: (value: T) => void = () => {};
  private touched: () => void = () => {};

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
    this.control.set(value);
    this.changed(value);
  }
  protected focusLeft(event: FocusEvent): void {
    if (!(event.currentTarget as HTMLElement).contains(event.relatedTarget as Node | null)) this.markTouched();
  }

  protected markTouched(): void {
    this.touch.emit();
    this.touched();
  }
}
