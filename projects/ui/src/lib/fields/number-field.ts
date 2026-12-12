import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  forwardRef,
  inject,
  input,
  model,
  numberAttribute,
  signal,
  viewChild,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import {
  NgpNumberFieldDecrement,
  NgpNumberFieldIncrement,
  NgpNumberFieldInput,
  ngpNumberField,
  provideNumberFieldState,
} from 'ng-primitives/number-field';
import { uniqueId } from 'ng-primitives/utils';
import { RuFuse } from '../foundations/fuse';
import { RuLayer, RuShape } from '../foundations/shape';
import { RuIcon, ruMinus, ruPlus } from '../icons';
import { RuSlidingNumber } from '../effects/sliding-number';

/**
 * Where the step buttons sit.
 * - `split`: − at the start and + at the end, each its own raised button, the value centred.
 * - `start` / `end`: − and + side by side at one end, fused into one raised pill.
 */
export type RuNumberFieldButtons = 'split' | 'start' | 'end';

/** How long ng-primitives waits before a held step button starts repeating. */
const REPEAT_DELAY = 400;

/**
 * A numeric field on ng-primitives number-field: arrow keys step, Shift and Page keys take large
 * steps, Home and End jump to the bounds. While the field is not being typed in, the digits roll
 * to each new value (sliding number). Works with `[(value)]`, reactive forms and signal forms.
 *
 *   <ru-number-field [(value)]="seats" [min]="1" [max]="50" aria-label="Seats" />
 *   <ru-number-field formControlName="price" [step]="0.5" buttons="end" [format]="{ style: 'currency', currency: 'EUR' }" />
 *
 * Project a `ru-icon` to lead the value, and any other content (a unit) to follow it.
 */
@Component({
  selector: 'ru-number-field',
  imports: [RuShape, RuLayer, RuFuse, RuIcon, RuSlidingNumber, NgpNumberFieldInput, NgpNumberFieldIncrement, NgpNumberFieldDecrement],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [provideNumberFieldState(), { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => RuNumberField), multi: true }],
  host: {
    class: 'ru-number-field',
    '[attr.data-buttons]': 'buttons()',
    '(keydown)': 'repeating.set($event.repeat)',
    '(keyup)': 'repeating.set(false)',
    '(document:pointerup)': 'release()',
    '(document:pointercancel)': 'release()',
  },
  template: `
    <div class="ru-nf" ruShape ruLayer="-1" (pointerdown)="focusInput($event)">
      @if (buttons() === 'split') {
        <button ngpNumberFieldDecrement (pointerdown)="hold()" class="ru-nf-btn ru-nf-round ru-interactive" ruShape ruLayer="1" ruPaint="control" [attr.aria-label]="decreaseLabel()">
          <ru-icon [icon]="minus" />
        </button>
      }
      <ng-content select="ru-icon" />
      <span class="ru-nf-value">
        <input
          #input
          ngpNumberFieldInput
          class="ru-nf-input"
          [class.ru-nf-ghost]="rolling()"
          [placeholder]="placeholder()"
          [attr.aria-label]="ariaLabel()"
          (input)="typing.set(true)"
          (blur)="typing.set(false); onTouched()"
          (keydown.enter)="typing.set(false)"
        />
        @if (rolling()) {
          <ru-sliding-number class="ru-nf-roll" aria-hidden="true" [value]="value() ?? 0" [format]="displayFormat()" [direction]="repeating() ? 0 : undefined" />
        }
      </span>
      <ng-content />
      @if (buttons() === 'split') {
        <button ngpNumberFieldIncrement (pointerdown)="hold()" class="ru-nf-btn ru-nf-round ru-interactive" ruShape ruLayer="1" ruPaint="control" [attr.aria-label]="increaseLabel()">
          <ru-icon [icon]="plus" />
        </button>
      } @else {
        <span class="ru-nf-pair">
          <ru-fuse [items]="[dec, inc]" seam />
          <button #dec ngpNumberFieldDecrement (pointerdown)="hold()" class="ru-nf-btn ru-nf-seg" [attr.aria-label]="decreaseLabel()">
            <ru-icon [icon]="minus" />
          </button>
          <button #inc ngpNumberFieldIncrement (pointerdown)="hold()" class="ru-nf-btn ru-nf-seg" [attr.aria-label]="increaseLabel()">
            <ru-icon [icon]="plus" />
          </button>
        </span>
      }
    </div>
  `,
  styleUrl: './number-field.scss',
})
export class RuNumberField implements ControlValueAccessor {
  readonly value = model<number | null>(null);
  readonly min = input(-Infinity, { transform: numberAttribute });
  readonly max = input(Infinity, { transform: numberAttribute });
  readonly step = input(1, { transform: numberAttribute });
  readonly largeStep = input(10, { transform: numberAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  /** How the value shows while not being edited. Defaults to the plain number. */
  readonly format = input<Intl.NumberFormatOptions>();
  readonly buttons = input<RuNumberFieldButtons>('split');
  readonly placeholder = input('');
  readonly ariaLabel = input<string | null>(null, { alias: 'aria-label' });
  readonly decreaseLabel = input('Decrease');
  readonly increaseLabel = input('Increase');

  protected readonly minus = ruMinus;
  protected readonly plus = ruPlus;
  private readonly inputRef = viewChild.required<ElementRef<HTMLInputElement>>('input');

  /** True between the first keystroke and the commit (blur, Enter, a step). */
  protected readonly typing = signal(false);
  protected readonly rolling = computed(() => !this.typing() && this.value() !== null);
  protected readonly displayFormat = computed(() => this.format() ?? { useGrouping: false, maximumFractionDigits: 20 });
  /**
   * A held key or step button repeats fast. The digits then jump instead of rolling, so they never
   * trail behind the value. A single step still rolls.
   */
  protected readonly repeating = signal(false);
  private holdTimer?: ReturnType<typeof setTimeout>;

  private readonly formDisabled = signal(false);
  private onChange: (value: number | null) => void = () => {};
  protected onTouched: () => void = () => {};

  constructor() {
    ngpNumberField({
      id: signal(uniqueId('ru-number-field')),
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
    inject(DestroyRef).onDestroy(() => clearTimeout(this.holdTimer));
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
    if ((event.target as Element).closest('input, button') || input.disabled) return;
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
