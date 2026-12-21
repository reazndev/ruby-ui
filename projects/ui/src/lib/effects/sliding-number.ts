import { LiveAnnouncer } from '@angular/cdk/a11y';
import {
  afterRenderEffect,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  type ElementRef,
  inject,
  input,
  untracked,
  viewChild,
} from '@angular/core';

import { loadEffectStyles } from './styles';
import { injectRubyLocale, rubyNumberFormat } from '../foundations/config/locale';
import { cancelAnimations } from '../foundations/dom';
import { RUBY_EASE } from '../foundations/motion/easing';
import { RUBY_DURATION, RubyMotion } from '../foundations/motion/motion';
import { RubySpring } from '../foundations/motion/spring';
import { nonZeroOr } from '../foundations/numeric';
import { layoutSize } from '../foundations/shape/box';

/** Each column repeats its digits on both sides of the one in view, so a roll never runs out. */
const COPIES = 3;

const mod = (n: number, m: number) => ((n % m) + m) % m;
const stripY = (index: number) => `translateY(calc(${-index} * var(--ruby-num-h)))`;

/** Strongest blur (px) and the travel speed (px per ms) that reaches it. */
const BLUR_MAX = 1.6;
const BLUR_SPEED = 1.4;

/**
 * Digits show the size of a number, so below zero they count down as the value rises: −5 to −4
 * rolls one step back, not nine forward. Equal sizes (−5 to 5) follow the value.
 */
const rollDirection = (from: number, to: number) =>
  nonZeroOr(Math.sign(Math.abs(to) - Math.abs(from)), Math.sign(to - from));

let filterId = 0;

/** One formatted piece: a digit, or a symbol (sign, group, decimal, currency, unit, compact suffix). */
interface Token {
  key: string;
  digit: boolean;
  text: string;
}

interface Cell extends Token {
  el: HTMLElement;
  /** The rolling column, for digit cells. */
  strip?: HTMLElement;
  /** How many digits the column holds: 10, or fewer when `max` caps its leading digit. */
  range: number;
  /** Position in digits, unbounded: rolls keep adding to it, the strip shows it modulo `range`. */
  spring?: RubySpring;
  leaving?: boolean;
}

/**
 * Keys the formatted parts so the same place keeps the same cell across values: integer digits by
 * their place counted from the decimal point, fraction digits by their place after it, groups by
 * the place they follow, and every other part by its type and occurrence.
 */
function numberTokens(parts: readonly Intl.NumberFormatPart[]): Token[] {
  let place = parts
    .filter((p) => p.type === 'integer')
    .reduce((n, p) => n + [...p.value].length, 0);
  let fraction = 0;
  const seen: Record<string, number> = {};
  return parts.flatMap((part): Token[] => {
    switch (part.type) {
      case 'integer':
        return [...part.value].map((text) => ({ key: `i${--place}`, digit: true, text }));
      case 'fraction':
        return [...part.value].map((text) => ({ key: `f${fraction++}`, digit: true, text }));
      case 'group':
        return [{ key: `g${place}`, digit: false, text: part.value }];
      // Plus and minus share a key so a sign change cross-fades in place. Several locales format
      // the minus as a hyphen; show a true minus, the width of a plus.
      case 'plusSign':
      case 'minusSign':
        return [{ key: 'sign', digit: false, text: part.value === '-' ? '−' : part.value }];
      case 'compact':
      case 'currency':
      case 'decimal':
      case 'exponentInteger':
      case 'exponentMinusSign':
      case 'exponentSeparator':
      case 'infinity':
      case 'literal':
      case 'nan':
      case 'percent':
      case 'percentSign':
      case 'unit':
      case 'unknown':
        break;
    }
    const n = (seen[part.type] = (seen[part.type] ?? -1) + 1);
    return [{ key: `${part.type}${n}`, digit: false, text: part.value }];
  });
}

/**
 * A formatted number whose digits roll to each new value. Any `Intl.NumberFormat` options work
 * (currency, percent, compact, units, sign display): digits keep their place around the decimal
 * point, digits entering or leaving grow and shrink the width, and symbols (K → M, + → −)
 * cross-fade in place. Each column rolls from its current position to the next digit.
 * Tabular figures; screen readers get the formatted value, and
 * changes are announced politely. At Instant the new value shows immediately.
 *
 *   <ruby-sliding-number [value]="credits()" [format]="{ style: 'currency', currency: 'EUR' }" />
 *   <ruby-sliding-number [value]="followers()" [format]="{ notation: 'compact' }" />
 */
@Component({
  selector: 'ruby-sliding-number',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span class="ruby-sr-only">{{ text() }}</span
    ><span
      #cells
      class="ruby-num-cells"
      aria-hidden="true"
    ></span
    ><svg
      class="ruby-num-fx"
      aria-hidden="true"
    >
      <filter
        [attr.id]="filter"
        x="0"
        y="-30%"
        width="100%"
        height="160%"
        color-interpolation-filters="sRGB"
      >
        <feGaussianBlur
          #blur
          stdDeviation="0 0"
        />
      </filter>
    </svg>`,
  host: { class: 'ruby-sliding-number', '[attr.data-centered]': 'centered() ? "" : null' },
})
export class RubySlidingNumber {
  readonly value = input.required<number>();
  readonly format = input<Intl.NumberFormatOptions>();
  /** The locale that formats the number. Unset follows the app's locale (`RubyConfig.setLocale`). */
  readonly localeOverride = input<string>(undefined, { alias: 'locale' });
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
  /**
   * Centres the digits' capitals in their window instead of sitting them on the text line, for a
   * number alone in a pill or box (a badge, a count chip, a readout). Leave it off for numbers that
   * line up with text beside them.
   */
  readonly centered = input(false, { transform: booleanAttribute });

  private readonly appLocale = injectRubyLocale();
  readonly locale = computed(() => this.localeOverride() ?? this.appLocale());
  private readonly formatter = computed(() => rubyNumberFormat(this.locale(), this.format()));
  private readonly numberingSystem = computed(
    () => this.formatter().resolvedOptions().numberingSystem,
  );
  private readonly digits = computed(() => {
    const decimal = new Intl.NumberFormat('en', { numberingSystem: this.numberingSystem() });
    return Array.from({ length: 10 }, (_, digit) => decimal.format(digit));
  });
  protected readonly text = computed(() => this.formatter().format(this.value()));
  private readonly tokens = computed(() =>
    numberTokens(this.formatter().formatToParts(this.value())),
  );
  protected readonly filter = `ruby-num-blur${++filterId}`;

  private readonly cellsRef = viewChild.required<ElementRef<HTMLElement>>('cells');
  private readonly blurRef = viewChild.required<ElementRef<SVGFEGaussianBlurElement>>('blur');
  private readonly motion = inject(RubyMotion);
  private readonly announcer = inject(LiveAnnouncer);
  /** Cells in DOM order, leaving ones included until their exit ends. */
  private cells: Cell[] = [];
  private shown?: string;
  private stripDigits: string[] = [];
  private prevValue?: number;
  private frame = 0;

  constructor() {
    loadEffectStyles();
    afterRenderEffect({
      write: () => {
        const next = { text: this.text(), value: this.value(), tokens: this.tokens() };
        untracked(() => this.render(next.text, next.value, next.tokens));
      },
    });
    inject(DestroyRef).onDestroy(() => {
      if (this.frame !== 0) {
        cancelAnimationFrame(this.frame);
      }
    });
  }

  private render(next: string, value: number, tokens: Token[]): void {
    const prev = this.shown;
    const prevValue = this.prevValue;
    this.prevValue = value;
    if (prev === next) {
      return;
    }
    this.shown = next;
    if (prev !== undefined && this.announce()) {
      this.announcer.announce(next, 'polite').catch((error: unknown) => reportError(error));
    }
    const dir = this.direction() ?? rollDirection(prevValue ?? value, value);
    const animate = prev !== undefined && !this.motion.instant() && this.direction() !== 0;
    this.update(this.cellsRef().nativeElement, tokens, dir, animate);
  }

  /** The digit range of a column: `max` caps only the leading integer digit. */
  private rangeOf(token: Token, integers: number): number {
    const max = this.max();
    if (max === undefined || token.key !== `i${integers - 1}`) {
      return 10;
    }
    return Math.min(10, Math.floor(max / 10 ** (integers - 1)) + 1);
  }

  private update(host: HTMLElement, tokens: Token[], dir: number, animate: boolean): void {
    const now = performance.now();
    const duration = animate ? this.motion.ms(RUBY_DURATION.morph) : 0;
    const integers = tokens.filter((t) => t.key.startsWith('i')).length;
    const digits = this.digits();
    const sameDigits = this.stripDigits === digits;
    this.stripDigits = digits;
    const live = this.cells.filter((c) => c.leaving !== true && (!c.digit || sameDigits));
    const byKey = new Map(live.map((c) => [c.key, c]));

    // A cell carries over when its place holds the same kind of piece; a digit column whose range
    // changed is rebuilt, and the old one leaves from where it stood.
    const plan = tokens.map((token) => {
      const range = token.digit ? this.rangeOf(token, integers) : 0;
      const old = byKey.get(token.key);
      const keep = old && old.digit === token.digit && old.range === range ? old : undefined;
      return { token, range, old, keep };
    });
    const kept = new Set(plan.map((p) => p.keep));

    // Walk the old order alongside the new, so leaving cells exit from where they were.
    const order: Cell[] = [];
    let o = 0;
    const flushThrough = (until?: Cell) => {
      while (o < this.cells.length) {
        const old = this.cells[o++];
        if (!kept.has(old)) {
          order.push(old);
        }
        if (old === until) {
          return;
        }
      }
    };
    const next: Cell[] = [];
    const entering: Cell[] = [];
    const symbols: Cell[] = [];
    for (const { token, range, old, keep } of plan) {
      flushThrough(old);
      let cell = keep;
      if (!cell) {
        cell = this.createCell(host.ownerDocument, token, range);
        entering.push(cell);
      } else if (cell.spring) {
        const at = cell.spring.target;
        cell.spring.to(
          at + this.rollSteps(mod(at, range), this.stripDigits.indexOf(token.text), dir, range),
          duration,
          now,
        );
      } else if (cell.text !== token.text) {
        symbols.push(cell);
      }
      cell.text = token.text;
      order.push(cell);
      next.push(cell);
    }
    flushThrough();

    order.forEach((c, i) => {
      if (host.children[i] !== c.el) {
        host.insertBefore(c.el, host.children[i] ?? null);
      }
    });
    const current = new Set(next);
    const leaving = order.filter((c) => !current.has(c) && c.leaving !== true);
    this.cells = order;
    this.paint(now);

    if (!animate) {
      order.filter((c) => !current.has(c)).forEach((c) => c.el.remove());
      this.cells = next;
      kept.forEach((c) => c && cancelAnimations(c.el));
      for (const c of symbols) {
        c.el.textContent = c.text;
      }
      return;
    }
    const easing = this.motion.spring;
    symbols.forEach((c) => this.changeSymbol(c, duration, easing));
    entering.forEach((c) => this.enter(c, nonZeroOr(dir, 1), duration, easing));
    for (const c of leaving) {
      c.leaving = true;
      this.leave(c, nonZeroOr(dir, 1), duration);
    }
  }

  /** Shortest roll in the direction of the change. */
  private rollSteps(from: number, to: number, dir: number, range: number): number {
    if (from === to) {
      return 0;
    }
    return dir < 0 ? -mod(from - to, range) : mod(to - from, range);
  }

  /** Symbols swap text through a short blur while the width eases between the two. */
  private changeSymbol(cell: Cell, duration: number, easing: string): void {
    const { el, text } = cell;
    const from = layoutSize(el)[0];
    // A swap still running would hold the new text at its own width while it is measured.
    cancelAnimations(el);
    el.textContent = text;
    const to = layoutSize(el)[0];
    el.animate(
      [
        { width: `${from}px`, opacity: 0.2, filter: 'blur(2px)' },
        { width: `${to}px`, opacity: 1, filter: 'blur(0)' },
      ],
      { duration, easing },
    );
  }

  private enter(cell: Cell, dir: number, duration: number, easing: string): void {
    const width = layoutSize(cell.el)[0];
    cell.el.animate(
      [
        { width: '0px', opacity: 0, transform: `translateY(${dir * 45}%) scale(0.85)` },
        { width: `${width}px`, opacity: 1, transform: 'none' },
      ],
      { duration, easing },
    );
  }

  private leave(cell: Cell, dir: number, duration: number): void {
    const width = layoutSize(cell.el)[0];
    // A cell that was still entering leaves from where it had got to.
    const { opacity, transform } = getComputedStyle(cell.el);
    const done = () => {
      cell.el.remove();
      this.cells = this.cells.filter((c) => c !== cell);
    };
    cell.el
      .animate(
        [
          { width: `${width}px`, opacity, transform },
          { width: '0px', opacity: 0, transform: `translateY(${-dir * 45}%) scale(0.85)` },
        ],
        { duration: duration * 0.7, easing: RUBY_EASE.out, fill: 'forwards' },
      )
      .finished.then(done, done);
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
      if (!c.spring || !c.strip) {
        continue;
      }
      const pos = c.spring.at(now);
      c.strip.style.transform = stripY(c.range + mod(pos, c.range));
      const settled = c.spring.settled(now);
      c.strip.style.filter = settled ? '' : filter;
      if (settled) {
        continue;
      }
      moving = true;
      speed = Math.max(speed, Math.abs(pos - c.spring.at(now - 16)) / 16);
    }
    const px = speed * nonZeroOr(this.cellsRef().nativeElement.offsetHeight, 16);
    const blur = Math.min(BLUR_MAX, (px / BLUR_SPEED) * BLUR_MAX);
    this.blurRef().nativeElement.setAttribute(
      'stdDeviation',
      `0 ${blur < 0.3 ? 0 : blur.toFixed(2)}`,
    );
    if (moving) {
      this.frame = requestAnimationFrame((t) => this.paint(t));
    }
  }

  private createCell(doc: Document, token: Token, range: number): Cell {
    const el = doc.createElement('span');
    if (!token.digit) {
      el.className = 'ruby-num-ch';
      el.textContent = token.text;
      return { ...token, el, range: 0 };
    }
    el.className = 'ruby-num-dg';
    const strip = doc.createElement('span');
    strip.className = 'ruby-num-strip';
    strip.textContent = Array.from(
      { length: COPIES * range },
      (_, i) => this.stripDigits[i % range],
    ).join('\n');
    el.append(strip);
    return {
      ...token,
      el,
      strip,
      range,
      spring: new RubySpring(this.stripDigits.indexOf(token.text)),
    };
  }
}
