import { LiveAnnouncer } from '@angular/cdk/a11y';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  LOCALE_ID,
  afterRenderEffect,
  booleanAttribute,
  computed,
  inject,
  input,
  untracked,
  viewChild,
} from '@angular/core';
import { RU_DURATION, RuMotion } from '../foundations/motion/motion';
import { motionBlur } from '../foundations/motion/effects';
import { loadEffectStyles } from './styles';

/** A column holds 0–9 several times, so it can roll either way without running out of digits. */
const COPIES = 5;
const MID = 10 * Math.floor(COPIES / 2);
const STRIP = Array.from({ length: COPIES * 10 }, (_, i) => i % 10).join('\n');

const isDigit = (c: string) => c >= '0' && c <= '9';
const stripY = (index: number) => `translateY(calc(${-index} * var(--ru-num-h)))`;

interface Cell {
  el: HTMLElement;
  char: string;
  /** The rolling column, for digit cells. */
  strip?: HTMLElement;
  /** Index of the line the strip rests on, always in the middle copy. */
  index: number;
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
  host: { class: 'ru-sliding-number' },
})
export class RuSlidingNumber {
  readonly value = input.required<number>();
  readonly format = input<Intl.NumberFormatOptions>();
  readonly locale = input<string>(inject(LOCALE_ID));
  /**
   * The direction of the next change when the value alone cannot tell, as in a clock that wraps
   * from 59 to 00: 1 rolls up, -1 down, 0 jumps without rolling. Unset follows the value.
   */
  readonly direction = input<number>();
  /**
   * Whether changes are announced politely to screen readers. Set to false when another element
   * already exposes the value (a slider thumb, a spinbutton, a split pane divider).
   */
  readonly announce = input(true, { transform: booleanAttribute });

  protected readonly text = computed(() => new Intl.NumberFormat(this.locale(), this.format()).format(this.value()));

  private readonly cellsRef = viewChild.required<ElementRef<HTMLElement>>('cells');
  private readonly motion = inject(RuMotion);
  private readonly announcer = inject(LiveAnnouncer);
  private cells: Cell[] = [];
  private shown?: string;
  private prevValue?: number;

  constructor() {
    loadEffectStyles();
    afterRenderEffect({
      write: () => {
        const next = this.text();
        const value = this.value();
        untracked(() => this.render(next, value));
      },
    });
  }

  private render(next: string, value: number): void {
    const prev = this.shown;
    const prevValue = this.prevValue;
    this.prevValue = value;
    if (prev === next) return;
    this.shown = next;
    if (prev !== undefined && this.announce()) this.announcer.announce(next, 'polite');
    const dir = this.direction() ?? Math.sign(value - (prevValue ?? value));
    this.columns(
      this.cellsRef().nativeElement,
      next,
      dir,
      prev !== undefined && !this.motion.instant() && this.direction() !== 0,
    );
  }

  /** Lines cells up from the right, so ones stay ones when the number gains or loses digits. */
  private columns(host: HTMLElement, next: string, dir: number, animate: boolean): void {
    const chars = [...next];
    const old = this.cells;
    const duration = this.motion.ms(RU_DURATION.morph);
    const easing = this.motion.spring;

    const slots: { cell?: Cell; leaving?: Cell }[] = [];
    for (let p = 0; p < Math.max(chars.length, old.length); p++) {
      const char = chars[chars.length - 1 - p];
      const before = old[old.length - 1 - p];
      let cell: Cell | undefined;
      if (char !== undefined) {
        const digit = isDigit(char);
        if (digit && before?.strip) {
          cell = before;
          this.roll(cell, this.rollSteps(before.index % 10, +char, dir), animate, duration, easing);
        } else if (!digit && before && !before.strip && before.char === char) {
          cell = before;
        } else {
          cell = this.createCell(host.ownerDocument, char);
        }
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

  private roll(cell: Cell, steps: number, animate: boolean, duration: number, easing: string): void {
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
    strip.animate([{ transform: stripY(from) }, { transform: stripY(target) }], { duration, easing });
    motionBlur(strip, duration * 0.6, Math.min(1.8, 0.6 + Math.abs(target - from) * 0.12), 'y');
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
