import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  forwardRef,
  inject,
  input,
  linkedSignal,
  model,
  numberAttribute,
  output,
  signal,
  viewChildren,
  ViewEncapsulation,
} from '@angular/core';
import { type ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { NgpFormControl } from 'ng-primitives/form-field';
import {
  ngpInputOtp,
  NgpInputOtpInput,
  type NgpInputOtpInputMode,
  NgpInputOtpSlot,
  provideInputOtpState,
} from 'ng-primitives/input-otp';

import { RubySkeletonStyleLoader } from '../feedback/skeleton-styles';
import { RubyIndicator } from '../foundations/indicator/indicator';
import { RUBY_DURATION, RubyMotion } from '../foundations/motion/motion';
import { RubyLayer } from '../foundations/shape/layer';
import { RubyShape } from '../foundations/shape/shape';
import { injectLabelOr } from '../services/labels';

/**
 * A one-time code input on ng-primitives input-otp: one hidden native input (autocomplete
 * `one-time-code`, paste anywhere, SMS autofill) drawn as separate −1 cells. While focused, a raised
 * thumb slides to the cell the next character goes into. New characters ease into place.
 * While `busy`, the cells slide together into one bar with a light sweeping across it; a rejected
 * code (`invalid`) uses the danger colour. `readonly` keeps the code focusable and copyable but
 * blocks typing and pasting. Works with `[(value)]`, reactive forms and signal forms.
 *
 *   <ruby-otp [(value)]="code" (complete)="verify($event)" aria-label="Verification code" />
 */
@Component({
  selector: 'ruby-otp',
  imports: [NgpFormControl, NgpInputOtpInput, NgpInputOtpSlot, RubyShape, RubyLayer, RubyIndicator],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [
    provideInputOtpState(),
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => RubyOtp), multi: true },
  ],
  host: {
    class: 'ruby-otp',
    '[attr.data-complete]': 'value().length === length() ? "" : null',
    '[attr.data-invalid]': 'invalid() ? "" : null',
    '[attr.data-busy]': 'busy() ? "" : null',
    '[attr.data-readonly]': 'readonly() ? "" : null',
    '[attr.aria-busy]': 'busy() || null',
    '[style.--gaps]': 'length() - 1',
    '[style.--seps]': 'separators()',
    '(focusout)': 'onTouched()',
    '(copy)': 'copyCode($event)',
    '(transitionend)': 'onTransitionEnd($event)',
    '(transitioncancel)': 'onTransitionEnd($event)',
  },
  template: `
    <input
      #code
      ngpInputOtpInput
      ngpFormControl
      [ngpFormControlDisabled]="busy() || disabled() || formDisabled()"
      [readOnly]="busy() || readonly()"
      [attr.aria-label]="ariaLabel()"
      [attr.aria-invalid]="invalid() || null"
    />
    <span
      class="ruby-otp-bar"
      rubyShape
      rubyLayer="-1"
    >
      @if (busy()) {
        <span class="ruby-skeleton-sweep"></span>
      }
    </span>
    <span
      class="ruby-otp-thumb"
      [rubyIndicator]="activeCell()"
      rubyShape
      rubyLayer="1"
      rubyPaint="quiet"
    ></span>
    @for (i of cells(); track i) {
      @if (separatorBefore(i)) {
        <span
          class="ruby-otp-sep"
          aria-hidden="true"
          (pointerdown)="code.focus(); $event.preventDefault()"
        ></span>
      }
      <div
        class="ruby-otp-cell"
        [style.--pull-gaps]="(length() - 1) / 2 - i"
        [style.--pull-seps]="separators() / 2 - separatorsBefore(i)"
      >
        <span
          class="ruby-otp-well"
          rubyShape
          rubyLayer="-1"
        ></span>
        <span
          #slot
          class="ruby-otp-slot"
        ></span>
        <span
          ngpInputOtpSlot
          class="ruby-otp-char"
        ></span>
      </div>
    }
  `,
  styleUrl: './otp.scss',
})
export class RubyOtp implements ControlValueAccessor {
  readonly value = model('');
  /** Number of characters. */
  readonly length = input(6, { transform: numberAttribute });
  /**
   * Characters per group; a separator sits between groups. `0` for one unbroken row. Left out,
   * the code splits in half when both halves hold at least three cells (6 is 3 + 3, 8 is 4 + 4)
   * and stays one row otherwise.
   */
  readonly group = input<number | undefined, unknown>(undefined, {
    transform: (v) => (v == null ? undefined : numberAttribute(v, 0)),
  });
  /** A one-character regex each character must match. */
  readonly pattern = input('[0-9]');
  readonly inputMode = input<NgpInputOtpInputMode>();
  /** Shown in empty cells. */
  readonly placeholder = input('');
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Shows the cells in the danger colour, for a rejected code. */
  readonly invalid = input(false, { transform: booleanAttribute });
  /** The code is being checked: the cells close into one bar with a sweeping light and take no input. */
  readonly busy = input(false, { transform: booleanAttribute });
  /**
   * Shows the code and keeps it in the form, but the user cannot type, delete or paste. The input
   * stays focusable, so the code can be selected and copied.
   */
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly ariaLabelOverride = input<string>(undefined, { alias: 'aria-label' });
  readonly ariaLabel = injectLabelOr(this.ariaLabelOverride, 'oneTimeCode');
  /** Emits the code once every cell is filled. */
  readonly complete = output<string>();

  protected readonly cells = computed(() => Array.from({ length: this.length() }, (_, i) => i));
  private readonly groupSize = computed(() => {
    const length = this.length();
    return this.group() ?? (length % 2 === 0 && length >= 6 ? length / 2 : 0);
  });
  protected readonly separators = computed(() => this.separatorsBefore(this.length() - 1));
  private readonly slots = viewChildren<ElementRef<HTMLElement>>('slot');
  protected readonly formDisabled = signal(false);
  private readonly motion = inject(RubyMotion);

  private readonly state = ngpInputOtp({
    value: this.value,
    pattern: computed(() => (this.pattern() !== '' ? `(?:${this.pattern()})+` : '')),
    placeholder: this.placeholder,
    inputMode: computed(
      () => this.inputMode() ?? (['[0-9]', '\\d'].includes(this.pattern()) ? 'numeric' : 'text'),
    ),
    disabled: computed(() => this.busy() || this.disabled() || this.formDisabled()),
    onValueChange: (value) => {
      this.value.set(value);
      this.onChange(value);
    },
    onComplete: (value) => this.complete.emit(value),
  });

  /**
   * From the start of a check until the cells are back in place. The thumb measures a cell where
   * it is on screen, so it waits for them to stop sliding.
   */
  private readonly closed = linkedSignal<boolean, boolean>({
    source: this.busy,
    computation: (busy, previous) => busy || (previous?.value === true && !this.motion.instant()),
  });

  /** Where the thumb sits: inside the cell the next character goes into, while focused. */
  protected readonly activeCell = computed(() => {
    if (!this.state.isFocused() || this.closed()) {
      return null;
    }
    // A programmatic reset can shorten the code before the next selection event.
    const index = Math.min(this.state.selectionStart(), this.value().length, this.length() - 1);
    return this.slots()[index]?.nativeElement ?? null;
  });

  constructor() {
    // The checking sweep is the skeleton's.
    inject(RubySkeletonStyleLoader).load();
    // A read-only input still fires `paste`, and the primitive writes the pasted code itself.
    // Capturing on the host stops the event before it reaches the primitive's listener.
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const blockPaste = (event: ClipboardEvent): void => {
      if (this.readonly()) {
        event.preventDefault();
        event.stopPropagation();
      }
    };
    host.addEventListener('paste', blockPaste, { capture: true });
    inject(DestroyRef).onDestroy(() =>
      host.removeEventListener('paste', blockPaste, { capture: true }),
    );
    // A check that ends before the cells start sliding, or a single cell that never slides, fires
    // no transition event. The cells are back in place after one move at the latest.
    effect((onCleanup) => {
      if (this.busy() || !this.closed()) {
        return;
      }
      const timer = setTimeout(() => this.closed.set(false), this.motion.ms(RUBY_DURATION.move));
      onCleanup(() => clearTimeout(timer));
    });
  }

  private onChange: (value: string) => void = () => {
    /* Angular registers this callback when the control connects. */
  };
  protected onTouched: () => void = () => {
    /* Angular registers this callback when the control connects. */
  };

  /** The primitive keeps only the last character selected, so a plain copy would take that one alone. */
  protected copyCode(event: ClipboardEvent): void {
    if (this.value() !== '') {
      event.clipboardData?.setData('text/plain', this.value());
      event.preventDefault();
    }
  }

  protected separatorBefore(i: number): boolean {
    const group = this.groupSize();
    return group > 0 && i > 0 && i % group === 0;
  }

  protected onTransitionEnd(event: TransitionEvent): void {
    if (event.propertyName === 'translate' && !this.busy()) {
      this.closed.set(false);
    }
  }

  protected separatorsBefore(i: number): number {
    const group = this.groupSize();
    return group > 0 ? Math.floor(i / group) : 0;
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
