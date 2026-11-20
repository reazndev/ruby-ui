import { LiveAnnouncer } from '@angular/cdk/a11y';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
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
import { RU_BOUNCE, RuSpring } from '../foundations/motion/spring';
import { loadEffectStyles } from './styles';

/** Each column repeats its digits on both sides of the one in view, so a roll never runs out. */
const COPIES = 3;

const isDigit = (c: string) => c >= '0' && c <= '9';
const mod = (n: number, m: number) => ((n % m) + m) % m;
const stripY = (index: number) => `translateY(calc(${-index} * var(--ru-num-h)))`;

/** Strongest blur (px) and the travel speed (px per ms) that reaches it. */
const BLUR_MAX = 1.6;
const BLUR_SPEED = 1.4;

let filterId = 0;

interface Cell {
  el: HTMLElement;
  char: string;
  /** The rolling column, for digit cells. */
  strip?: HTMLElement;
  /** How many digits the column holds: 10, or fewer when `max` caps its leading digit. */
  range: number;
  /** Position in digits, unbounded: rolls keep adding to it, the strip shows it modulo `range`. */
  spring?: RuSpring;
}

/**
 * A number whose digits roll to each new value. Tabular figures; screen readers get the formatted
 * value, and changes are announced politely. At Instant the new value shows immediately. A column
 * springs from wherever it is with the speed it has, so a fast counter keeps rolling smoothly.
 *
 *   <ru-sliding-number [value]="credits()" [format]="{ style: 'currency', currency: 'EUR' }" />
 */
@Component({
  selector: 'ru-sliding-number',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span class="ru-sr-only">{{ text() }}</span><span #cells class="ru-num-cells" aria-hidden="true"></span
    ><svg class="ru-num-fx" aria-hidden="true">
      <filter [attr.id]="filter" x="0" y="-30%" width="100%" height="160%" color-interpolation-filters="sRGB">
        <feGaussianBlur #blur stdDeviation="0 0" />
      </filter>
    </svg>`,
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
   * The largest value, for numbers that wrap: its leading digit caps that column, so minutes
   * (max 59) roll their tens 5 → 0 in one step instead of through 6–9.
   */
  readonly max = input<number>();
  /**
   * Whether changes are announced politely to screen readers. Set to false when another element
   * already exposes the value (a slider thumb, a spinbutton, a split pane divider).
   */
  readonly announce = input(true, { transform: booleanAttribute });

  protected readonly text = computed(() => new Intl.NumberFormat(this.locale(), this.format()).format(this.value()));
  protected readonly filter = `ru-num-blur${++filterId}`;

  private readonly cellsRef = viewChild.required<ElementRef<HTMLElement>>('cells');
  private readonly blurRef = viewChild.required<ElementRef<SVGFEGaussianBlurElement>>('blur');
  private readonly motion = inject(RuMotion);
  private readonly announcer = inject(LiveAnnouncer);
  private cells: Cell[] = [];
  private shown?: string;
  private prevValue?: number;
  private frame = 0;

  constructor() {
    loadEffectStyles();
    afterRenderEffect({
      write: () => {
        const next = this.text();
        const value = this.value();
        untracked(() => this.render(next, value));
      },
    });
    inject(DestroyRef).onDestroy(() => this.frame && cancelAnimationFrame(this.frame));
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

  /** The digit range of the column `place` steps from the right. */
  private rangeAt(place: number, digits: number): number {
    const max = this.max();
    if (max === undefined || place !== digits - 1) return 10;
    return Math.min(10, Math.floor(max / 10 ** place) + 1);
  }

  /** Lines cells up from the right, so ones stay ones when the number gains or loses digits. */
  private columns(host: HTMLElement, next: string, dir: number, animate: boolean): void {
    const chars = [...next];
    const old = this.cells;
    const duration = animate ? this.motion.ms(RU_DURATION.morph) : 0;
    const digits = chars.filter(isDigit).length;
    const now = performance.now();

    const slots: { cell?: Cell; leaving?: Cell }[] = [];
    let place = 0;
    for (let p = 0; p < Math.max(chars.length, old.length); p++) {
      const char = chars[chars.length - 1 - p];
      const before = old[old.length - 1 - p];
      let cell: Cell | undefined;
      if (char !== undefined) {
        const digit = isDigit(char);
        const range = digit ? this.rangeAt(place++, digits) : 0;
        if (digit && before?.spring && before.range === range) {
          cell = before;
          const at = before.spring.target;
          before.spring.to(at + this.rollSteps(mod(at, range), +char, dir, range), duration, now);
        } else if (!digit && before && !before.strip && before.char === char) {
          cell = before;
        } else {
          cell = this.createCell(host.ownerDocument, char, range);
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
    this.paint(now);
    if (!animate) {
      leaving.forEach((c) => c.el.remove());
      return;
    }
    const easing = this.motion.spring;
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
  private rollSteps(from: number, to: number, dir: number, range: number): number {
    if (from === to) return 0;
    return dir < 0 ? -mod(from - to, range) : mod(to - from, range);
  }

  /**
   * Draws every column at `now` and blurs the moving ones by their speed (motion rule 3); one
   * filter serves the whole number, so frequent changes add no SVG nodes.
   */
  private paint(now: number): void {
    cancelAnimationFrame(this.frame);
    let speed = 0;
    let moving = false;
    const filter = `url(#${this.filter})`;
    for (const c of this.cells) {
      if (!c.spring || !c.strip) continue;
      const pos = c.spring.at(now);
      c.strip.style.transform = stripY(c.range + mod(pos, c.range));
      const settled = c.spring.settled(now);
      c.strip.style.filter = settled ? '' : filter;
      if (settled) continue;
      moving = true;
      speed = Math.max(speed, Math.abs(pos - c.spring.at(now - 16)) / 16);
    }
    const px = speed * (this.cellsRef().nativeElement.offsetHeight || 16);
    const blur = Math.min(BLUR_MAX, (px / BLUR_SPEED) * BLUR_MAX);
    this.blurRef().nativeElement.setAttribute('stdDeviation', `0 ${blur < 0.3 ? 0 : blur.toFixed(2)}`);
    if (moving) this.frame = requestAnimationFrame((t) => this.paint(t));
  }

  private createCell(doc: Document, char: string, range: number): Cell {
    const el = doc.createElement('span');
    if (!isDigit(char)) {
      el.className = 'ru-num-ch';
      el.textContent = char;
      return { el, char, range: 0 };
    }
    el.className = 'ru-num-dg';
    const strip = doc.createElement('span');
    strip.className = 'ru-num-strip';
    strip.textContent = Array.from({ length: COPIES * range }, (_, i) => i % range).join('\n');
    el.append(strip);
    return { el, char, strip, range, spring: new RuSpring(+char, RU_BOUNCE.calm) };
  }
}
