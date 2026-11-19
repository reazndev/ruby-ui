import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  forwardRef,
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
import { RuLayer, RuShape } from '../foundations/shape';
import { RuIcon, ruArrowLeftRight, ruMinus, ruPlus } from '../icons';
import { RuSlidingNumber } from '../effects/sliding-number';
import { pocketShape } from './pocket-shape';

/**
 * - `pocket`: the step buttons sit in a raised capsule carved into the field's end.
 * - `split`: − and + at both ends, the value centred (quantities).
 * - `scrub`: no buttons; drag the leading handle sideways to change the value (Figma-style).
 */
export type RuNumberFieldVariant = 'pocket' | 'split' | 'scrub';

/** Pixels of horizontal drag per step while scrubbing. */
const SCRUB_PX = 6;

/**
 * A numeric field on ng-primitives number-field: arrow keys step, Shift and Page keys take large
 * steps, Home and End jump to the bounds. While the field is not being typed in, the digits roll
 * to each new value (sliding number). Works with `[(value)]`, reactive forms and signal forms.
 *
 *   <ru-number-field [(value)]="seats" [min]="1" [max]="50" aria-label="Seats" />
 *   <ru-number-field formControlName="price" [step]="0.5" [format]="{ style: 'currency', currency: 'EUR' }" />
 *
 * Project a `ru-icon` to lead the field (the scrub handle in `scrub`), and any other content
 * (a unit) to follow the value.
 */
@Component({
  selector: 'ru-number-field',
  imports: [RuShape, RuLayer, RuIcon, RuSlidingNumber, NgpNumberFieldInput, NgpNumberFieldIncrement, NgpNumberFieldDecrement],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [provideNumberFieldState(), { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => RuNumberField), multi: true }],
  host: {
    class: 'ru-number-field',
    '[attr.data-variant]': 'variant()',
  },
  template: `
    <div
      class="ru-nf"
      [ruShape]="variant() === 'pocket' ? pocket : ''"
      [ruShapeTarget]="stepper()?.nativeElement"
      ruLayer="-1"
      (pointerdown)="focusInput($event)"
    >
      <span
        class="ru-nf-lead"
        [class.ru-nf-scrub]="variant() === 'scrub'"
        (pointerdown)="variant() === 'scrub' && scrubStart($event)"
        (pointermove)="scrubMove($event)"
        (pointerup)="scrubEnd()"
        (pointercancel)="scrubEnd()"
      >
        <ng-content select="ru-icon" />
        @if (variant() === 'scrub') {
          <ru-icon class="ru-nf-scrub-icon" [icon]="scrubIcon" />
        }
      </span>
      @if (variant() === 'split') {
        <button ngpNumberFieldDecrement class="ru-nf-btn ru-nf-round ru-interactive" ruShape ruLayer="1" ruPaint="control" [attr.aria-label]="decreaseLabel()">
          <ru-icon [icon]="minus" />
        </button>
      }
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
          <ru-sliding-number class="ru-nf-roll" aria-hidden="true" [value]="value() ?? 0" [format]="displayFormat()" />
        }
      </span>
      <ng-content />
      @if (variant() === 'split') {
        <button ngpNumberFieldIncrement class="ru-nf-btn ru-nf-round ru-interactive" ruShape ruLayer="1" ruPaint="control" [attr.aria-label]="increaseLabel()">
          <ru-icon [icon]="plus" />
        </button>
      }
      @if (variant() === 'pocket') {
        <span #stepper class="ru-nf-stepper" ruShape ruLayer="1" ruPaint="control">
          <button ngpNumberFieldDecrement class="ru-nf-btn" [attr.aria-label]="decreaseLabel()">
            <ru-icon [icon]="minus" />
          </button>
          <button ngpNumberFieldIncrement class="ru-nf-btn" [attr.aria-label]="increaseLabel()">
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
  readonly variant = input<RuNumberFieldVariant>('pocket');
  readonly placeholder = input('');
  readonly ariaLabel = input<string | null>(null, { alias: 'aria-label' });
  readonly decreaseLabel = input('Decrease');
  readonly increaseLabel = input('Increase');

  protected readonly pocket = pocketShape;
  protected readonly minus = ruMinus;
  protected readonly plus = ruPlus;
  protected readonly scrubIcon = ruArrowLeftRight;
  protected readonly stepper = viewChild<ElementRef<HTMLElement>>('stepper');
  private readonly inputRef = viewChild.required<ElementRef<HTMLInputElement>>('input');

  /** True between the first keystroke and the commit (blur, Enter, a step). */
  protected readonly typing = signal(false);
  protected readonly rolling = computed(() => !this.typing() && this.value() !== null);
  protected readonly displayFormat = computed(() => this.format() ?? { useGrouping: false, maximumFractionDigits: 20 });

  private readonly formDisabled = signal(false);
  private readonly state = ngpNumberField({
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

  private scrub: { x: number; from: number } | null = null;
  private onChange: (value: number | null) => void = () => {};
  protected onTouched: () => void = () => {};

  protected focusInput(event: PointerEvent): void {
    const input = this.inputRef().nativeElement;
    if ((event.target as Element).closest('input, button') || input.disabled) return;
    event.preventDefault();
    input.focus();
  }

  protected scrubStart(event: PointerEvent): void {
    if (this.state.disabled() || this.state.readonly()) return;
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    this.scrub = { x: event.clientX, from: this.value() ?? Math.max(0, this.min()) };
  }

  protected scrubMove(event: PointerEvent): void {
    if (!this.scrub) return;
    const steps = Math.trunc((event.clientX - this.scrub.x) / SCRUB_PX);
    this.state.setValue(this.scrub.from + steps * this.step());
  }

  protected scrubEnd(): void {
    if (this.scrub) this.onTouched();
    this.scrub = null;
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
