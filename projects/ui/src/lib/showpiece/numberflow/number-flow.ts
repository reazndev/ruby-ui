import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  LOCALE_ID,
  ViewEncapsulation,
  afterRenderEffect,
  computed,
  inject,
  input,
  untracked,
  viewChild,
} from '@angular/core';
import { motionBlur } from '../../foundations/motion/effects';
import { RU_DURATION, RU_EASE, RuMotion } from '../../foundations/motion/motion';

/** One formatted piece: a digit, or a symbol (sign, group, decimal, currency, unit, compact suffix). */
interface Token {
  key: string;
  digit: boolean;
  text: string;
}

interface Cell {
  key: string;
  el: HTMLElement;
  digit: boolean;
  text: string;
  /** The rolling column of a digit. */
  strip?: HTMLElement;
  leaving?: boolean;
}

/** Each strip holds 0–9 three times, so a roll never runs out of digits in either direction. */
const STRIP = Array.from({ length: 30 }, (_, i) => i % 10).join('\n');
const REST = 10;
const stripY = (row: number) => `translateY(calc(${-row} * var(--ru-nf-h)))`;

/**
 * Keys the formatted parts so the same place keeps the same cell across values: integer digits by
 * their place counted from the decimal point, fraction digits by their place after it, groups by
 * the place they follow, and every other part by its type and occurrence.
 */
export function numberTokens(parts: readonly Intl.NumberFormatPart[]): Token[] {
  let place = parts.filter((p) => p.type === 'integer').reduce((n, p) => n + p.value.length, 0);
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
      default: {
        const n = (seen[part.type] = (seen[part.type] ?? -1) + 1);
        return [{ key: `${part.type}${n}`, digit: false, text: part.value }];
      }
    }
  });
}

/**
 * A formatted number that flows between values: each digit rolls to its new value on the calm
 * spring, in the direction of the change; digits and signs entering or leaving
 * grow and shrink the width, and symbols (K → M, + → −) cross-fade in place. Any `Intl.NumberFormat`
 * options work: currency, percent, compact notation, units, sign display. Screen readers get the
 * formatted text. At Instant the new value shows at once.
 *
 *   <ru-number-flow [value]="price()" [format]="{ style: 'currency', currency: 'EUR' }" />
 *   <ru-number-flow [value]="followers()" [format]="{ notation: 'compact' }" />
 */
@Component({
  selector: 'ru-number-flow',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './number-flow.scss',
  template: `<span class="ru-nf-sr">{{ text() }}</span><span #row class="ru-nf-row" aria-hidden="true"></span>`,
  host: { class: 'ru-number-flow' },
})
export class RuNumberFlow {
  readonly value = input.required<number>();
  readonly format = input<Intl.NumberFormatOptions>();
  readonly locale = input<string>(inject(LOCALE_ID));

  private readonly formatter = computed(() => new Intl.NumberFormat(this.locale(), this.format()));
  protected readonly text = computed(() => this.formatter().format(this.value()));
  private readonly parts = computed(() => numberTokens(this.formatter().formatToParts(this.value())));

  private readonly row = viewChild.required<ElementRef<HTMLElement>>('row');
  private readonly motion = inject(RuMotion);
  private cells: Cell[] = [];
  private shown?: number;

  constructor() {
    afterRenderEffect({
      write: () => {
        const next = { value: this.value(), tokens: this.parts() };
        untracked(() => this.render(next.value, next.tokens));
      },
    });
  }

  private render(value: number, tokens: Token[]): void {
    const row = this.row().nativeElement;
    const prev = this.shown;
    this.shown = value;
    const animate = prev !== undefined && !this.motion.instant();
    const dir = prev !== undefined ? Math.sign(value - prev) || 1 : 1;
    const byKey = new Map(this.cells.map((c) => [c.key, c]));
    const wanted = new Set(tokens.map((t) => t.key));
    const entering: Cell[] = [];
    const changed: Cell[] = [];

    // Keep the old order for cells on their way out, so they leave from where they were.
    const order: Cell[] = [];
    let o = 0;
    const flushLeaving = (until?: string) => {
      while (o < this.cells.length && this.cells[o].key !== until) {
        const old = this.cells[o++];
        if (!wanted.has(old.key)) order.push(old);
      }
      o++;
    };
    for (const token of tokens) {
      let cell = byKey.get(token.key);
      if (cell && cell.digit === token.digit) {
        flushLeaving(token.key);
        if (cell.leaving) {
          cell.leaving = false;
          entering.push(cell);
        }
        if (cell.text !== token.text) changed.push(cell);
      } else {
        cell = this.create(row.ownerDocument, token);
        entering.push(cell);
      }
      cell.text = token.text;
      order.push(cell);
    }
    flushLeaving();

    order.forEach((cell, i) => {
      if (row.children[i] !== cell.el) row.insertBefore(cell.el, row.children[i] ?? null);
    });
    const leaving = order.filter((c) => !wanted.has(c.key) && !c.leaving);
    this.cells = order;

    if (!animate) {
      order.filter((c) => !wanted.has(c.key)).forEach((c) => c.el.remove());
      this.cells = order.filter((c) => wanted.has(c.key));
      this.cells.forEach((c) => this.settle(c));
      return;
    }

    const duration = this.motion.ms(RU_DURATION.morph);
    const easing = this.motion.spring;
    changed.forEach((cell) => {
      if (entering.includes(cell)) return;
      if (cell.digit) this.changeDigit(cell, dir, duration, easing);
      else this.changeSymbol(cell, duration, easing);
    });
    entering.forEach((cell) => this.enter(cell, dir, duration, easing));
    leaving.forEach((cell) => this.leave(cell, dir, duration));
  }

  private create(doc: Document, token: Token): Cell {
    const el = doc.createElement('span');
    const cell: Cell = { key: token.key, el, digit: token.digit, text: token.text };
    if (!token.digit) {
      el.className = 'ru-nf-sym';
      el.textContent = token.text;
      return cell;
    }
    el.className = 'ru-nf-dg';
    const strip = doc.createElement('span');
    strip.className = 'ru-nf-strip';
    strip.textContent = STRIP;
    strip.style.transform = stripY(REST + +token.text);
    el.append(strip);
    cell.strip = strip;
    return cell;
  }

  /** Shows a cell's current text without motion. */
  private settle(cell: Cell): void {
    cell.el.getAnimations({ subtree: true }).forEach((a) => a.cancel());
    if (!cell.digit) cell.el.textContent = cell.text;
    else cell.strip!.style.transform = stripY(REST + +cell.text);
  }

  private changeDigit(cell: Cell, dir: number, duration: number, easing: string): void {
    const to = +cell.text;
    const strip = cell.strip!;
    // Pick up from wherever an interrupted roll is right now.
    let pos = this.rowOf(strip);
    strip.getAnimations().forEach((a) => a.cancel());
    const from = ((Math.round(pos) % 10) + 10) % 10;
    const steps = dir > 0 ? (to - from + 10) % 10 : -((from - to + 10) % 10);
    const target = REST + to;
    pos = Math.max(0, Math.min(29, target - steps + (pos - Math.round(pos))));
    strip.style.transform = stripY(target);
    if (pos === target) return;
    strip.animate([{ transform: stripY(pos) }, { transform: stripY(target) }], { duration, easing });
    motionBlur(strip, duration * 0.55, Math.min(1.4, 0.5 + Math.abs(target - pos) * 0.14), 'y');
  }

  /** The row a strip shows right now, mid-animation included. */
  private rowOf(strip: HTMLElement): number {
    const t = getComputedStyle(strip).transform;
    const y = t === 'none' ? 0 : new DOMMatrixReadOnly(t).f;
    return -y / (strip.parentElement!.offsetHeight || 1);
  }

  /** Symbols swap text through a short blur while the width eases between the two. */
  private changeSymbol(cell: Cell, duration: number, easing: string): void {
    const from = cell.el.getBoundingClientRect().width;
    cell.el.textContent = cell.text;
    const to = cell.el.getBoundingClientRect().width;
    cell.el.animate(
      [
        { width: `${from}px`, opacity: 0.2, filter: 'blur(2px)' },
        { width: `${to}px`, opacity: 1, filter: 'blur(0)' },
      ],
      { duration, easing },
    );
  }

  private enter(cell: Cell, dir: number, duration: number, easing: string): void {
    const now = cell.el.getBoundingClientRect().width;
    cell.el.getAnimations().forEach((a) => a.cancel());
    const width = cell.el.getBoundingClientRect().width;
    cell.el.animate(
      [
        { width: `${now === width ? 0 : now}px`, opacity: 0, transform: `translateY(${dir * 45}%) scale(0.85)` },
        { width: `${width}px`, opacity: 1, transform: 'none' },
      ],
      { duration, easing },
    );
  }

  private leave(cell: Cell, dir: number, duration: number): void {
    cell.leaving = true;
    const width = cell.el.getBoundingClientRect().width;
    cell.el
      .animate(
        [
          { width: `${width}px`, opacity: 1, transform: 'none' },
          { width: '0px', opacity: 0, transform: `translateY(${-dir * 45}%) scale(0.85)` },
        ],
        { duration: duration * 0.7, easing: RU_EASE.out, fill: 'forwards' },
      )
      .finished.then(() => {
        if (!cell.leaving) return;
        cell.el.remove();
        this.cells = this.cells.filter((c) => c !== cell);
      }, () => undefined);
  }
}
