import {
  ApplicationRef,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  LOCALE_ID,
  computed,
  inject,
  input,
  linkedSignal,
  model,
  signal,
  viewChild,
} from '@angular/core';
import { RubyContentSwap } from '../../effects/content-swap';
import { RubySlidingNumber } from '../../effects/sliding-number';
import { RUBY_DURATION, RUBY_EASE, RubyMotion } from '../../foundations/motion/motion';
import { edgeNotchShape } from '../../foundations/shape/joins';
import { RubyLayer } from '../../foundations/shape/layer';
import { RubyShape } from '../../foundations/shape/shape';
import { RubyButton, RubyIconButton } from '../../actions/button';
import { rubyArrowUpDown } from '../../icons/icons';
import { RubySmoothCaret } from '../smooth-caret/smooth-caret';
import { RubyAutoFit } from '../shared/auto-fit';
import { crossSwap } from './cross';

export interface RubyAmountCurrency {
  readonly code: string;
  /** One or two characters for the coin, e.g. `€`. */
  readonly symbol: string;
  /** The value of one unit in a shared base, so any two currencies convert. */
  readonly rate: number;
  /** What the user holds. Enables the Max button and the over-balance message. */
  readonly balance?: number;
  /** A palette hue for the coin. */
  readonly hue?: string;
}

/**
 * - `well`: one well; the big amount and the small converted line trade places on swap.
 * - `cards`: two stacked cards with a swap button in a notch cut into the edges they share.
 */
export type RubyAmountFieldVariant = 'well' | 'cards';

/**
 * A large amount entry that converts as you type. The amount shrinks to stay on one line, the
 * converted value rolls digit by digit, and the swap button sends both values across to each
 * other's place. Typing keeps the caret in place across inserted group separators.
 *
 *   <ruby-amount-field [(pair)]="pair" [(amount)]="amount" />
 */
@Component({
  selector: 'ruby-amount-field',
  imports: [RubyShape, RubyLayer, RubyButton, RubyIconButton, RubySlidingNumber, RubyContentSwap, RubySmoothCaret, RubyAutoFit],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './amount-field.html',
  styleUrl: './amount-field.scss',
  host: { class: 'ruby-amount-field', '[attr.data-variant]': 'variant()' },
})
export class RubyAmountField {
  /** The currency typed in, then the one it converts to. Swapping reverses it. */
  readonly pair = model.required<readonly [RubyAmountCurrency, RubyAmountCurrency]>();
  /** The typed amount, or null while empty. */
  readonly amount = model<number | null>(null);
  readonly variant = input<RubyAmountFieldVariant>('well');
  readonly decimals = input(2);
  readonly locale = input<string>(inject(LOCALE_ID));

  protected readonly from = computed(() => this.pair()[0]);
  protected readonly to = computed(() => this.pair()[1]);
  /** Exactly what the input shows, including a trailing decimal separator while typing. */
  protected readonly text = linkedSignal(() => {
    const amount = this.amount();
    return amount === null ? '' : this.formatter().format(amount);
  });
  protected readonly converted = computed(() => this.round(((this.amount() ?? 0) * this.from().rate) / this.to().rate));
  protected readonly convertedText = computed(() => this.formatter().format(this.converted()));
  protected readonly numberFormat = computed<Intl.NumberFormatOptions>(() => ({ maximumFractionDigits: this.decimals() }));
  protected readonly over = computed(() => {
    const balance = this.from().balance;
    return balance !== undefined && (this.amount() ?? 0) > balance;
  });
  protected readonly balanceText = computed(() => {
    const balance = this.from().balance;
    return balance === undefined ? '' : `Balance ${this.formatter().format(balance)}`;
  });
  protected readonly rateText = computed(() => {
    const rate = new Intl.NumberFormat(this.locale(), { maximumSignificantDigits: 4 }).format(this.from().rate / this.to().rate);
    return `1 ${this.from().code} = ${rate} ${this.to().code}`;
  });
  /** Half-turns of the swap icon; it always turns the same way. */
  protected readonly turns = signal(0);
  protected readonly edgeNotch = edgeNotchShape;
  protected readonly rubyArrowUpDown = rubyArrowUpDown;

  private readonly formatter = computed(() => new Intl.NumberFormat(this.locale(), { maximumFractionDigits: this.decimals() }));
  private readonly symbols = computed(() => {
    const parts = new Intl.NumberFormat(this.locale()).formatToParts(12345.6);
    return {
      decimal: parts.find((p) => p.type === 'decimal')?.value ?? '.',
      group: parts.find((p) => p.type === 'group')?.value ?? ',',
    };
  });
  /** The cards' swap button, which both cards notch around. */
  protected readonly swapEl = viewChild('swapButton', { read: ElementRef<HTMLElement> });
  private readonly layer = viewChild.required<ElementRef<HTMLElement>>('layer');
  private readonly entry = viewChild.required<ElementRef<HTMLElement>>('entry');
  /** Missing while the well shows the over-balance message instead of the converted line. */
  private readonly result = viewChild<ElementRef<HTMLElement>>('result');
  private readonly motion = inject(RubyMotion);
  private readonly app = inject(ApplicationRef);

  protected typed(event: Event): void {
    const el = event.target as HTMLInputElement;
    const { decimal } = this.symbols();
    const raw = el.value;
    const caret = el.selectionStart ?? raw.length;
    const { text, amount } = this.parse(raw);
    // Keep the caret after the same number of digits, whatever separators were added or removed.
    const significant = (s: string) => [...s].filter((c) => /\d/.test(c) || c === decimal || c === '.').length;
    let keep = significant(raw.slice(0, caret));
    let at = 0;
    while (at < text.length && keep > 0) {
      if (/\d/.test(text[at]) || text[at] === decimal) keep--;
      at++;
    }
    el.value = text;
    el.setSelectionRange(at, at);
    // The amount first: the text follows it, then keeps what was typed ("12." stays "12.").
    this.amount.set(amount);
    this.text.set(text);
  }

  protected max(): void {
    const balance = this.from().balance;
    if (balance === undefined) return;
    this.amount.set(balance);
  }

  /** Swaps the currencies; the converted value becomes the typed one and the two cross over. */
  protected swap(): void {
    const next = this.amount() === null ? null : this.converted();
    this.turns.update((t) => t + 1);
    const apply = () => {
      this.pair.update(([a, b]) => [b, a]);
      this.amount.set(next);
      // The flights end on the new values' boxes, so they must be on the page before measuring.
      this.app.tick();
    };
    const sides = () => [this.entry().nativeElement, this.result()?.nativeElement ?? null] as const;
    crossSwap(this.layer().nativeElement, sides, apply, {
      duration: this.motion.ms(RUBY_DURATION.morph),
      easing: RUBY_EASE.io,
    });
  }

  protected hueVar(c: RubyAmountCurrency): string {
    return `var(--${c.hue ?? 'gray'}-700)`;
  }

  /** Text on the coin: each hue's -on color (dark on bright hues like green, white on deep ones). */
  protected hueOn(c: RubyAmountCurrency): string {
    return `var(--${c.hue ?? 'gray'}-on)`;
  }

  /** Keeps digits and one decimal separator; groups the whole part; caps the decimals. */
  private parse(raw: string): { text: string; amount: number | null } {
    const { decimal } = this.symbols();
    const clean = [...raw].map((c) => (c === '.' ? decimal : c)).filter((c) => /\d/.test(c) || c === decimal);
    const point = clean.indexOf(decimal);
    const whole = (point < 0 ? clean : clean.slice(0, point)).join('').replace(/^0+(?=\d)/, '').slice(0, 12);
    const fraction = point < 0 ? '' : clean.slice(point + 1).filter((c) => c !== decimal).join('').slice(0, this.decimals());
    if (!whole && point < 0) return { text: '', amount: null };
    const grouped = whole ? new Intl.NumberFormat(this.locale(), { maximumFractionDigits: 0 }).format(Number(whole)) : '0';
    const text = point < 0 ? grouped : `${grouped}${decimal}${fraction}`;
    return { text, amount: Number(`${whole || '0'}.${fraction || '0'}`) };
  }

  private round(value: number): number {
    const f = 10 ** this.decimals();
    return Math.round(value * f) / f;
  }
}
