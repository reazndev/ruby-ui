import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  forwardRef,
  inject,
  input,
  LOCALE_ID,
  model,
  numberAttribute,
  signal,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import { type ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import {
  ngpNumberField,
  NgpNumberFieldDecrement,
  NgpNumberFieldIncrement,
  NgpNumberFieldInput,
  provideNumberFieldState,
} from 'ng-primitives/number-field';
import { uniqueId } from 'ng-primitives/utils';

import { controlRequired } from '../choice/form-control';
import { RubySlidingNumber } from '../effects/sliding-number';
import { RubyFuse } from '../foundations/fuse/fuse';
import { RubySmoothCaret } from '../foundations/motion/smooth-caret';
import { RubyLayer } from '../foundations/shape/layer';
import { RubyShape } from '../foundations/shape/shape';
import { requireElement } from '../foundations/targets';
import { RubyIcon, rubyMinus, rubyPlus } from '../icons';
import { injectRubyLabels } from '../services/labels';

/**
 * Where the step buttons sit.
 * - `split`: − at the start and + at the end, each its own raised button, the value centred.
 * - `start` / `end`: − and + side by side at one end, fused into one raised pill.
 */
export type RubyNumberFieldButtons = 'split' | 'start' | 'end';

/** How long ng-primitives waits before a held step button starts repeating. */
const REPEAT_DELAY = 400;

/**
 * A numeric field on ng-primitives number-field: arrow keys step, Shift and Page keys take large
 * steps, Home and End jump to the bounds. While the field is not being typed in, the digits roll
 * to each new value (sliding number). Works with `[(value)]`, reactive forms and signal forms.
 *
 *   <ruby-number-field [(value)]="seats" [min]="1" [max]="50" aria-label="Seats" />
 *   <ruby-number-field formControlName="price" [step]="0.5" buttons="end" [format]="{ style: 'currency', currency: 'EUR' }" />
 *
 * Project a `ruby-icon` to lead the value, and any other content (a unit) to follow it.
 */
@Component({
  selector: 'ruby-number-field',
  imports: [
    RubySmoothCaret,
    RubyShape,
    RubyLayer,
    RubyFuse,
    RubyIcon,
    RubySlidingNumber,
    NgpNumberFieldInput,
    NgpNumberFieldIncrement,
    NgpNumberFieldDecrement,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [
    provideNumberFieldState(),
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => RubyNumberField), multi: true },
  ],
  host: {
    class: 'ruby-number-field',
    '[attr.id]': 'null',
    '[attr.data-buttons]': 'buttons()',
    '(keydown)': 'repeating.set($event.repeat)',
    '(keyup)': 'repeating.set(false)',
    '(document:pointerup)': 'release()',
    '(document:pointercancel)': 'release()',
  },
  template: `
    <div
      class="ruby-nf"
      rubyShape
      rubyLayer="-1"
      (pointerdown)="focusInput($event)"
    >
      @if (buttons() === 'split') {
        <button
          ngpNumberFieldDecrement
          (pointerdown)="hold()"
          class="ruby-nf-btn ruby-nf-round ruby-interactive"
          rubyShape
          rubyLayer="1"
          rubyPaint="control"
          [attr.aria-label]="decreaseLabel()"
        >
          <ruby-icon [icon]="minus" />
        </button>
      }
      <ng-content select="ruby-icon" />
      <span class="ruby-nf-value">
        <input
          #input
          rubySmoothCaret
          ngpNumberFieldInput
          class="ruby-nf-input"
          [class.ruby-nf-ghost]="rolling()"
          [placeholder]="placeholder()"
          [attr.aria-label]="ariaLabel()"
          [attr.aria-required]="formRequired()"
          (input)="typing.set(true)"
          (blur)="typing.set(false); onTouched()"
          (keydown.enter)="typing.set(false)"
        />
        @if (rolling()) {
          <ruby-sliding-number
            class="ruby-nf-roll"
            aria-hidden="true"
            [value]="value() ?? 0"
            [format]="displayFormat()"
            [direction]="repeating() ? 0 : undefined"
          />
        }
      </span>
      <ng-content />
      @if (buttons() === 'split') {
        <button
          ngpNumberFieldIncrement
          (pointerdown)="hold()"
          class="ruby-nf-btn ruby-nf-round ruby-interactive"
          rubyShape
          rubyLayer="1"
          rubyPaint="control"
          [attr.aria-label]="increaseLabel()"
        >
          <ruby-icon [icon]="plus" />
        </button>
      } @else {
        <span class="ruby-nf-pair">
          <ruby-fuse
            [items]="[dec, inc]"
            seam
          />
          <button
            #dec
            ngpNumberFieldDecrement
            (pointerdown)="hold()"
            class="ruby-nf-btn ruby-nf-seg"
            [attr.aria-label]="decreaseLabel()"
          >
            <ruby-icon [icon]="minus" />
          </button>
          <button
            #inc
            ngpNumberFieldIncrement
            (pointerdown)="hold()"
            class="ruby-nf-btn ruby-nf-seg"
            [attr.aria-label]="increaseLabel()"
          >
            <ruby-icon [icon]="plus" />
          </button>
        </span>
      }
    </div>
  `,
  styleUrl: './number-field.scss',
})
export class RubyNumberField implements ControlValueAccessor {
  private readonly t = injectRubyLabels();
  readonly id = input(uniqueId('ruby-number-field'));
  readonly value = model<number | null>(null);
  readonly min = input(-Infinity, { transform: numberAttribute });
  readonly max = input(Infinity, { transform: numberAttribute });
  readonly step = input(1, { transform: numberAttribute });
  readonly largeStep = input(10, { transform: numberAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  /** How the value shows while not being edited. Defaults to the plain number. */
  readonly format = input<Intl.NumberFormatOptions>();
  readonly buttons = input<RubyNumberFieldButtons>('split');
  readonly placeholder = input('');
  protected readonly formRequired = controlRequired();
  readonly ariaLabel = input<string | null>(null, { alias: 'aria-label' });
  readonly decreaseLabel = input(this.t.decrease);
  readonly increaseLabel = input(this.t.increase);

  protected readonly minus = rubyMinus;
  protected readonly plus = rubyPlus;
  private readonly inputRef = viewChild.required<ElementRef<HTMLInputElement>>('input');

  /** True between the first keystroke and the commit (blur, Enter, a step). */
  protected readonly typing = signal(false);
  protected readonly rolling = computed(() => !this.typing() && this.value() !== null);
  protected readonly displayFormat = computed(
    () => this.format() ?? { useGrouping: false, maximumFractionDigits: 20 },
  );
  /**
   * A held key or step button repeats fast. The digits then jump instead of rolling, so they never
   * trail behind the value. A single step still rolls.
   */
  protected readonly repeating = signal(false);
  private holdTimer?: ReturnType<typeof setTimeout>;

  private readonly formDisabled = signal(false);

  constructor() {
    const field = ngpNumberField({
      id: this.id,
      value: this.value,
      min: this.min,
      max: this.max,
      step: this.step,
      largeStep: this.largeStep,
      disabled: computed(() => this.disabled() || this.formDisabled()),
      readonly: this.readonly,
      onValueChange: (value) => {
        this.typing.set(false);
        this.value.set(value);
        this.onChange(value);
      },
    });
    // The silent commit in ng-primitives cannot update a controlled value. Commit before
    // its input and step-button listeners read the base for the next step.
    const host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    // The primitive accepts only a dot. Validate the translated insertion through the
    // same beforeinput listener, including paste and replacement of selected text.
    const parts = new Intl.NumberFormat(inject(LOCALE_ID)).formatToParts(12345.6);
    const decimal = parts.find((p) => p.type === 'decimal')?.value ?? '.';
    const group = parts.find((p) => p.type === 'group')?.value;
    let translated: InputEvent | undefined;
    const normalize = (event: InputEvent) => {
      if (event === translated || !canTranslate(event) || !hasInput(event.data)) {
        return;
      }
      const input = this.inputRef().nativeElement;
      if (event.target !== input || input.disabled || input.readOnly) {
        return;
      }
      const digits =
        group !== undefined && group !== '' ? event.data.replaceAll(group, '') : event.data;
      const data = digits.replaceAll(decimal, '.');
      if (data === event.data) {
        return;
      }
      event.preventDefault();
      if (data === '') {
        return;
      }
      const init = { bubbles: true, inputType: event.inputType, data };
      translated = new InputEvent('beforeinput', { ...init, cancelable: true });
      const allowed = input.dispatchEvent(translated);
      translated = undefined;
      if (!allowed) {
        return;
      }
      input.setRangeText(data, input.selectionStart!, input.selectionEnd!, 'end');
      input.dispatchEvent(new InputEvent('input', init));
    };
    const commit = (event: KeyboardEvent | PointerEvent) => {
      if (!this.typing()) {
        return;
      }
      if (event instanceof KeyboardEvent) {
        if (!['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown'].includes(event.key)) {
          return;
        }
      } else if (!requireElement(event.target, Element).closest('.ruby-nf-btn')) {
        return;
      }
      const text = this.inputRef().nativeElement.value.trim();
      field.setValue(text !== '' ? Number(text) : null);
    };
    host.addEventListener('beforeinput', normalize, true);
    host.addEventListener('keydown', commit, true);
    host.addEventListener('pointerdown', commit, true);
    inject(DestroyRef).onDestroy(() => {
      host.removeEventListener('beforeinput', normalize, true);
      host.removeEventListener('keydown', commit, true);
      host.removeEventListener('pointerdown', commit, true);
      clearTimeout(this.holdTimer);
    });
  }
  private onChange: (value: number | null) => void = () => {
    /* Angular registers this callback when the control connects. */
  };
  protected onTouched: () => void = () => {
    /* Angular registers this callback when the control connects. */
  };

  focus(options?: FocusOptions): void {
    this.inputRef().nativeElement.focus(options);
  }

  protected hold(): void {
    clearTimeout(this.holdTimer);
    this.holdTimer = setTimeout(() => this.repeating.set(true), REPEAT_DELAY);
  }

  protected release(): void {
    clearTimeout(this.holdTimer);
    this.repeating.set(false);
  }

  protected focusInput(event: PointerEvent): void {
    const input = this.inputRef().nativeElement;
    if (requireElement(event.target, Element).closest('input, button') || input.disabled) {
      return;
    }
    event.preventDefault();
    input.focus();
  }

  writeValue(value: number | null): void {
    this.value.set(value ?? null);
  }

  registerOnChange(fn: (value: number | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(disabled: boolean): void {
    this.formDisabled.set(disabled);
  }
}

function canTranslate(event: InputEvent): boolean {
  return !event.defaultPrevented && event.cancelable && !event.isComposing;
}
function hasInput(text: string | null): text is string {
  return text !== null && text !== '';
}
