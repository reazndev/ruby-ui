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
import { RU_BOUNCE, RU_DURATION, RU_EASE, RuMotion, springEasing } from '../../foundations/motion/motion';

/**
 * - `roll`: each digit rolls to its new value on the calm spring, in the direction of the change.
 * - `spin`: the same roll on a bouncy spring, staggered left to right, with more blur.
 * - `drop`: the old digit falls out and the new one drops in through a blur, no strip.
 */
export type RuNumberFlowVariant = 'roll' | 'spin' | 'drop';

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
  /** The rolling column of a digit (roll and spin). */
  strip?: HTMLElement;
  leaving?: boolean;
}

/** Each strip holds 0–9 three times, so a roll never runs out of digits in either direction. */
const STRIP = Array.from({ length: 30 }, (_, i) => i % 10).join('\n');
const REST = 10;
const SPIN_EASE = springEasing(RU_BOUNCE.bouncy);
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
 * A formatted number that flows between values: digits roll, digits and signs entering or leaving
 * grow and shrink the width, and symbols (K → M, + → −) cross-fade in place. Any `Intl.NumberFormat`
 * options work: currency, percent, compact notation, units, sign display. Screen readers get the
 * formatted text. At Instant the new value shows at once.
 *
 *   <ru-number-flow [value]="price()" [format]="{ style: 'currency', currency: 'EUR' }" />
 *   <ru-number-flow [value]="followers()" [format]="{ notation: 'compact' }" variant="spin" />
 */
@Component({
  selector: 'ru-number-flow',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './number-flow.scss',
  template: `<span class="ru-nf-sr">{{ text() }}</span><span #row class="ru-nf-row" aria-hidden="true"></span>`,
  host: { class: 'ru-number-flow', '[attr.data-variant]': 'variant()' },
})
export class RuNumberFlow {
  readonly value = input.required<number>();
  readonly format = input<Intl.NumberFormatOptions>();
  readonly locale = input<string>(inject(LOCALE_ID));
  readonly variant = input<RuNumberFlowVariant>('roll');

  private readonly formatter = computed(() => new Intl.NumberFormat(this.locale(), this.format()));
  protected readonly text = computed(() => this.formatter().format(this.value()));
  private readonly parts = computed(() => numberTokens(this.formatter().formatToParts(this.value())));

  private readonly row = viewChild.required<ElementRef<HTMLElement>>('row');
  private readonly motion = inject(RuMotion);
  private cells: Cell[] = [];
  private shown?: { value: number; variant: RuNumberFlowVariant };

  constructor() {
    afterRenderEffect({
      write: () => {
        const next = { value: this.value(), variant: this.variant(), tokens: this.parts() };
        untracked(() => this.render(next.value, next.variant, next.tokens));
      },
    });
  }

  private render(value: number, variant: RuNumberFlowVariant, tokens: Token[]): void {
    const row = this.row().nativeElement;
    const prev = this.shown;
    this.shown = { value, variant };
    if (prev && prev.variant !== variant) {
      row.replaceChildren();
      this.cells = [];
    }
    const animate = !!prev && prev.variant === variant && !this.motion.instant();
    const dir = prev ? Math.sign(value - prev.value) || 1 : 1;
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
        cell = this.create(row.ownerDocument, token, variant);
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

    const duration = this.motion.ms(RU_DURATION.morph) * (variant === 'spin' ? 1.25 : 1);
    const easing = variant === 'spin' ? SPIN_EASE : this.motion.spring;
    const digitsLeftToRight = order.filter((c) => c.digit && wanted.has(c.key));
    changed.forEach((cell) => {
      if (entering.includes(cell)) return;
      const delay = variant === 'spin' ? this.motion.ms(26) * digitsLeftToRight.indexOf(cell) : 0;
      if (cell.digit) this.changeDigit(cell, dir, duration, easing, delay, variant);
      else this.changeSymbol(cell, duration, easing);
    });
    entering.forEach((cell) => this.enter(cell, dir, duration, easing));
    leaving.forEach((cell) => this.leave(cell, dir, duration));
  }

  private create(doc: Document, token: Token, variant: RuNumberFlowVariant): Cell {
    const el = doc.createElement('span');
    const cell: Cell = { key: token.key, el, digit: token.digit, text: token.text };
    if (!token.digit) {
      el.className = 'ru-nf-sym';
      el.textContent = token.text;
      return cell;
    }
    el.className = 'ru-nf-dg';
    if (variant === 'drop') {
      const face = doc.createElement('span');
      face.className = 'ru-nf-face';
      face.textContent = token.text;
      el.append(face);
      return cell;
    }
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
    else if (cell.strip) cell.strip.style.transform = stripY(REST + +cell.text);
    else cell.el.replaceChildren(Object.assign(cell.el.ownerDocument.createElement('span'), { className: 'ru-nf-face', textContent: cell.text }));
  }

  private changeDigit(cell: Cell, dir: number, duration: number, easing: string, delay: number, variant: RuNumberFlowVariant): void {
    const to = +cell.text;
    if (!cell.strip) return this.dropDigit(cell, dir, duration, easing);
    const strip = cell.strip;
    // Pick up from wherever an interrupted roll is right now.
    let pos = this.rowOf(strip);
    strip.getAnimations().forEach((a) => a.cancel());
    const from = ((Math.round(pos) % 10) + 10) % 10;
    const steps = dir > 0 ? (to - from + 10) % 10 : -((from - to + 10) % 10);
    const target = REST + to;
    pos = Math.max(0, Math.min(29, target - steps + (pos - Math.round(pos))));
    strip.style.transform = stripY(target);
    if (pos === target) return;
    strip.animate([{ transform: stripY(pos) }, { transform: stripY(target) }], { duration, easing, delay, fill: 'backwards' });
    const blur = Math.min(variant === 'spin' ? 2 : 1.4, 0.5 + Math.abs(target - pos) * 0.14);
    setTimeout(() => motionBlur(strip, duration * 0.55, blur, 'y'), delay);
  }

  /** The row a strip shows right now, mid-animation included. */
  private rowOf(strip: HTMLElement): number {
    const t = getComputedStyle(strip).transform;
    const y = t === 'none' ? 0 : new DOMMatrixReadOnly(t).f;
    return -y / (strip.parentElement!.offsetHeight || 1);
  }

  /** `drop`: the old face falls away in the direction of travel while the new one arrives. */
  private dropDigit(cell: Cell, dir: number, duration: number, easing: string): void {
    const doc = cell.el.ownerDocument;
    const old = cell.el.querySelector<HTMLElement>('.ru-nf-face:not(.ru-nf-ghost)');
    const face = doc.createElement('span');
    face.className = 'ru-nf-face';
    face.textContent = cell.text;
    cell.el.append(face);
    face.animate(
      [
        { transform: `translateY(${dir * 70}%)`, opacity: 0, filter: 'blur(2px)' },
        { transform: 'none', opacity: 1, filter: 'blur(0)' },
      ],
      { duration, easing },
    );
    if (!old) return;
    old.classList.add('ru-nf-ghost');
    old
      .animate(
        [
          { transform: 'none', opacity: 1, filter: 'blur(0)' },
          { transform: `translateY(${-dir * 70}%)`, opacity: 0, filter: 'blur(2px)' },
        ],
        { duration: duration * 0.6, easing: RU_EASE.out, fill: 'forwards' },
      )
      .finished.then(
        () => old.remove(),
        () => old.remove(),
      );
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
