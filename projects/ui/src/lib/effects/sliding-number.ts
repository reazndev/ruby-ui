import { LiveAnnouncer } from '@angular/cdk/a11y';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  LOCALE_ID,
  afterRenderEffect,
  computed,
  inject,
  input,
  untracked,
  viewChild,
} from '@angular/core';
import { RU_DURATION, RuMotion, springEasing } from '../foundations/motion/motion';
import { motionBlur } from '../foundations/motion/effects';
import { loadEffectStyles } from './styles';
import { playSwap, snapshotSwap } from './swap';

/**
 * - `roll`: each digit column rolls to its new digit, always in the direction of the change.
 * - `slide`: the whole number slides out and the new one slides in, with a vertical blur.
 * - `odometer`: lower columns spin through every digit they pass, staggered, with an overshoot.
 */
export type RuSlidingNumberVariant = 'roll' | 'slide' | 'odometer';

/** A column holds 0–9 several times, so it can roll either way without running out of digits. */
const COPIES = 5;
const MID = 10 * Math.floor(COPIES / 2);
const STRIP = Array.from({ length: COPIES * 10 }, (_, i) => i % 10).join('\n');
const ODOMETER_EASE = springEasing(0.3);

const isDigit = (c: string) => c >= '0' && c <= '9';
const digitsOf = (text: string) => Number(text.replace(/\D/g, '')) || 0;
const stripY = (index: number) => `translateY(calc(${-index} * var(--ru-num-h)))`;

interface Cell {
  el: HTMLElement;
  char: string;
  /** The rolling column, for digit cells. */
  strip?: HTMLElement;
  /** Index of the line the strip rests on, always in the middle copy. */
  index: number;
}

interface Shown {
  value: number;
  text: string;
  variant: RuSlidingNumberVariant;
}

/**
 * A number whose digits roll to each new value. Tabular figures; screen readers get the formatted
 * value, and changes are announced politely. At Instant the new value shows immediately.
 *
 *   <ru-sliding-number [value]="credits()" [format]="{ style: 'currency', currency: 'EUR' }" />
 */
@Component({
  selector: 'ru-sliding-number',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span class="ru-sr-only">{{ text() }}</span><span #cells class="ru-num-cells" aria-hidden="true"></span>`,
  host: { class: 'ru-sliding-number', '[attr.data-variant]': 'variant()' },
})
export class RuSlidingNumber {
  readonly value = input.required<number>();
  readonly format = input<Intl.NumberFormatOptions>();
  readonly locale = input<string>(inject(LOCALE_ID));
  readonly variant = input<RuSlidingNumberVariant>('roll');
  /**
   * The direction of the next change when the value alone cannot tell, as in a clock that wraps
   * from 59 to 00: 1 rolls up, -1 down, 0 jumps without rolling. Unset follows the value.
   */
  readonly direction = input<number>();

  protected readonly text = computed(() => new Intl.NumberFormat(this.locale(), this.format()).format(this.value()));

  private readonly cellsRef = viewChild.required<ElementRef<HTMLElement>>('cells');
  private readonly motion = inject(RuMotion);
  private readonly announcer = inject(LiveAnnouncer);
  private cells: Cell[] = [];
  private whole?: HTMLElement;
  private shown?: Shown;

  constructor() {
    loadEffectStyles();
    afterRenderEffect({
      write: () => {
        const next = { value: this.value(), text: this.text(), variant: this.variant() };
        untracked(() => this.render(next));
      },
    });
  }

  private render(next: Shown): void {
    const prev = this.shown;
    this.shown = next;
    if (prev?.text === next.text && prev.variant === next.variant) return;
    if (prev && prev.text !== next.text) this.announcer.announce(next.text, 'polite');

    const host = this.cellsRef().nativeElement;
    const sameVariant = prev?.variant === next.variant;
    if (!sameVariant) {
      host.replaceChildren();
      this.cells = [];
      this.whole = undefined;
    }
    const animate = !!prev && sameVariant && !this.motion.instant() && this.direction() !== 0;
    if (next.variant === 'slide') this.slide(host, next, prev, animate);
    else this.columns(host, next, prev, animate);
  }

  private slide(host: HTMLElement, next: Shown, prev: Shown | undefined, animate: boolean): void {
    if (!this.whole) {
      this.whole = host.ownerDocument.createElement('span');
      this.whole.className = 'ru-num-whole';
      host.append(this.whole);
    }
    if (!animate || !prev) {
      this.whole.textContent = next.text;
      return;
    }
    const snap = snapshotSwap(host, this.whole);
    this.whole.textContent = next.text;
    playSwap(host, this.whole, snap, {
      dir: this.direction() || Math.sign(next.value - prev.value),
      axis: 'y',
      distance: '70%',
      duration: this.motion.ms(RU_DURATION.morph),
      easing: this.motion.spring,
    });
  }

  /** Lines cells up from the right, so ones stay ones when the number gains or loses digits. */
  private columns(host: HTMLElement, next: Shown, prev: Shown | undefined, animate: boolean): void {
    const odometer = next.variant === 'odometer';
    const chars = [...next.text];
    const old = this.cells;
    const from = prev ? digitsOf(prev.text) : 0;
    const to = digitsOf(next.text);
    const dir = this.direction() || Math.sign(to - from);
    const duration = this.motion.ms(RU_DURATION.morph) * (odometer ? 1.4 : 1);
    const easing = odometer ? ODOMETER_EASE : this.motion.spring;

    const slots: { cell?: Cell; leaving?: Cell }[] = [];
    let column = 0;
    for (let p = 0; p < Math.max(chars.length, old.length); p++) {
      const char = chars[chars.length - 1 - p];
      const before = old[old.length - 1 - p];
      let cell: Cell | undefined;
      if (char !== undefined) {
        const digit = isDigit(char);
        if (digit && before?.strip) {
          cell = before;
          const steps = odometer ? this.odometerSteps(from, to, column) : this.rollSteps(before.index % 10, +char, dir);
          const delay = odometer && animate ? this.motion.ms(28) * column : 0;
          this.roll(cell, steps, animate, duration, easing, delay);
        } else if (!digit && before && !before.strip && before.char === char) {
          cell = before;
        } else {
          cell = this.createCell(host.ownerDocument, char);
        }
        if (digit) column++;
      }
      slots.unshift({ cell, leaving: before && before !== cell ? before : undefined });
    }

    const order = slots.flatMap((s) => [s.leaving, s.cell]).filter((c): c is Cell => !!c);
    order.forEach((c, i) => {
      if (host.children[i] !== c.el) host.insertBefore(c.el, host.children[i] ?? null);
    });

    const leaving = slots.map((s) => s.leaving).filter((c): c is Cell => !!c);
    const entering = slots.map((s) => s.cell).filter((c): c is Cell => !!c && !old.includes(c));
    this.cells = slots.map((s) => s.cell).filter((c): c is Cell => !!c);
    if (!animate) {
      leaving.forEach((c) => c.el.remove());
      return;
    }
    const shift = (sign: number) => `translateY(${sign * 50}%)`;
    entering.forEach((c) => {
      const width = c.el.getBoundingClientRect().width;
      c.el.animate(
        [
          { width: '0px', opacity: 0, transform: shift(dir || 1) },
          { width: `${width}px`, opacity: 1, transform: 'none' },
        ],
        { duration, easing },
      );
    });
    leaving.forEach((c) => {
      const width = c.el.getBoundingClientRect().width;
      c.el
        .animate(
          [
            { width: `${width}px`, opacity: 1, transform: 'none' },
            { width: '0px', opacity: 0, transform: shift(-(dir || 1)) },
          ],
          { duration: duration * 0.6, easing, fill: 'forwards' },
        )
        .finished.then(() => c.el.remove(), () => c.el.remove());
    });
  }

  /** Shortest roll in the direction of the change. */
  private rollSteps(from: number, to: number, dir: number): number {
    if (from === to) return 0;
    return dir < 0 ? -((from - to + 10) % 10) : (to - from + 10) % 10;
  }

  /** How many digits a column passes, like a real odometer, capped to one extra turn. */
  private odometerSteps(from: number, to: number, column: number): number {
    const unit = 10 ** column;
    const steps = Math.floor(to / unit) - Math.floor(from / unit);
    return Math.abs(steps) > 19 ? Math.sign(steps) * (10 + (Math.abs(steps) % 10)) : steps;
  }

  private roll(cell: Cell, steps: number, animate: boolean, duration: number, easing: string, delay: number): void {
    const strip = cell.strip!;
    if (!steps) return;
    const running = strip.getAnimations();
    let from = cell.index;
    if (running.length) {
      const transform = getComputedStyle(strip).transform;
      const y = transform === 'none' ? 0 : new DOMMatrixReadOnly(transform).f;
      from = -y / cell.el.offsetHeight;
      running.forEach((a) => a.cancel());
    }
    // Keep the target in the middle copy; the strip repeats, so shifting both ends looks the same.
    const raw = cell.index + steps;
    const target = MID + (((raw % 10) + 10) % 10);
    from = Math.min(target + MID - 1, Math.max(target - MID + 1, from - (raw - target)));
    cell.index = target;
    strip.style.transform = stripY(target);
    if (!animate) return;
    strip.animate([{ transform: stripY(from) }, { transform: stripY(target) }], {
      duration,
      easing,
      delay,
      fill: 'backwards',
    });
    const blur = Math.min(1.8, 0.6 + Math.abs(target - from) * 0.12);
    setTimeout(() => motionBlur(strip, duration * 0.6, blur, 'y'), delay);
  }

  private createCell(doc: Document, char: string): Cell {
    const el = doc.createElement('span');
    if (!isDigit(char)) {
      el.className = 'ru-num-ch';
      el.textContent = char;
      return { el, char, index: 0 };
    }
    el.className = 'ru-num-dg';
    const strip = doc.createElement('span');
    strip.className = 'ru-num-strip';
    strip.textContent = STRIP;
    const index = MID + +char;
    strip.style.transform = stripY(index);
    el.append(strip);
    return { el, char, strip, index };
  }
}
