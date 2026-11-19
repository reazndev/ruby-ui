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
  output,
  signal,
  viewChildren,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { NgpInputOtpInput, NgpInputOtpSlot, ngpInputOtp, provideInputOtpState } from 'ng-primitives/input-otp';
import { RuIndicator } from '../foundations/indicator';
import { RuLayer, RuShape } from '../foundations/shape';

/**
 * - `cells`: one −1 cell per character.
 * - `strip`: one −1 strip; a raised thumb slides to the cell being typed.
 * - `dots`: small dots that open into cells as they fill.
 */
export type RuOtpVariant = 'cells' | 'strip' | 'dots';

/**
 * A one-time code input on ng-primitives input-otp: one hidden native input (autocomplete
 * `one-time-code`, paste anywhere, SMS autofill) drawn as separate cells. A filled cell pops in
 * with a spring. Works with `[(value)]`, reactive forms and signal forms.
 *
 *   <ru-otp [(value)]="code" (complete)="verify($event)" aria-label="Verification code" />
 */
@Component({
  selector: 'ru-otp',
  imports: [NgpInputOtpInput, NgpInputOtpSlot, RuShape, RuLayer, RuIndicator],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [provideInputOtpState(), { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => RuOtp), multi: true }],
  host: {
    class: 'ru-otp',
    '[attr.data-variant]': 'variant()',
    '[attr.data-complete]': 'value().length === length() ? "" : null',
    '[attr.data-invalid]': 'invalid() ? "" : null',
    '(focusout)': 'onTouched()',
  },
  template: `
    <input ngpInputOtpInput [attr.aria-label]="ariaLabel()" [attr.aria-invalid]="invalid() || null" />
    @if (variant() === 'strip') {
      <div class="ru-otp-strip" ruShape ruLayer="-1">
        <span class="ru-otp-thumb" [ruIndicator]="activeCell()" ruShape ruLayer="1" ruPaint="control"></span>
        @for (i of cells(); track i) {
          @if (separatorBefore(i)) {
            <span class="ru-otp-sep" aria-hidden="true"></span>
          }
          <div #cell class="ru-otp-cell"><span ngpInputOtpSlot class="ru-otp-char"></span></div>
        }
      </div>
    } @else {
      @for (i of cells(); track i) {
        @if (separatorBefore(i)) {
          <span class="ru-otp-sep" aria-hidden="true"></span>
        }
        <div #cell class="ru-otp-cell" ruShape ruLayer="-1"><span ngpInputOtpSlot class="ru-otp-char"></span></div>
      }
    }
  `,
  styleUrl: './otp.scss',
})
export class RuOtp implements ControlValueAccessor {
  readonly value = model('');
  /** Number of characters. */
  readonly length = input(6, { transform: numberAttribute });
  /** Characters per group; a gap separates groups. 0 for no groups. */
  readonly group = input(3, { transform: numberAttribute });
  /** A one-character regex each character must match. */
  readonly pattern = input('[0-9]');
  /** Shown in empty cells. */
  readonly placeholder = input('');
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Shows the cells in the danger colour, for a rejected code. */
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly variant = input<RuOtpVariant>('cells');
  readonly ariaLabel = input('One-time code', { alias: 'aria-label' });
  /** Emits the code once every cell is filled. */
  readonly complete = output<string>();

  protected readonly cells = computed(() => Array.from({ length: this.length() }, (_, i) => i));
  private readonly cellEls = viewChildren<ElementRef<HTMLElement>>('cell');
  private readonly formDisabled = signal(false);

  private readonly state = ngpInputOtp({
    value: this.value,
    pattern: this.pattern,
    placeholder: this.placeholder,
    inputMode: computed(() => (this.pattern() === '[0-9]' ? 'numeric' : 'text')),
    disabled: computed(() => this.disabled() || this.formDisabled()),
    onValueChange: (value) => {
      this.value.set(value);
      this.onChange(value);
    },
    onComplete: (value) => this.complete.emit(value),
  });

  /** The cell the next character goes into, while focused. */
  protected readonly activeCell = computed(() => {
    if (!this.state.isFocused()) return null;
    const index = Math.min(this.state.selectionStart(), this.length() - 1);
    return this.cellEls()[index]?.nativeElement ?? null;
  });

  private onChange: (value: string) => void = () => {};
  protected onTouched: () => void = () => {};

  protected separatorBefore(i: number): boolean {
    const group = this.group();
    return group > 0 && i > 0 && i % group === 0;
  }

  writeValue(value: string | null): void {
    this.value.set(value ?? '');
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(disabled: boolean): void {
    this.formDisabled.set(disabled);
  }
}
