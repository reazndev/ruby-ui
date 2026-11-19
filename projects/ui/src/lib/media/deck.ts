import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  afterRenderEffect,
  contentChildren,
  inject,
  input,
  model,
  signal,
  viewChild,
} from '@angular/core';
import { RuIconButton } from '../actions/button';
import { RuSlidingNumber } from '../effects/sliding-number';
import { RU_DURATION, RuMotion } from '../foundations/motion/motion';
import { motionBlur } from '../foundations/motion/effects';
import { ruChevronLeft, ruChevronRight } from '../icons/icons';
import { RuSlide, labelSlides } from './carousel';

/** Cards drawn behind the top one; the rest wait invisibly at the back. */
const VISIBLE = 3;

/** Where the card `p` places from the top rests, stacked or fanned out like a hand. */
function rest(p: number, fanned: boolean): string {
  const d = Math.min(p, VISIBLE);
  return fanned
    ? `translate(${d * 12}px, ${d * -3}px) rotate(${d * 5}deg) scale(${1 - d * 0.03})`
    : // The scale pivots low (for the fan), so the lift is in % of the card to clear the shrink.
      `translateY(${d * -14}%) scale(${1 - d * 0.07})`;
}

/**
 * A stacked deck of cards. Swipe or drag the top card away (either side) and it flies out and
 * tucks in at the back; the previous card comes back over the top the same way. Hovering or
 * focusing fans the deck out. Arrow keys move one card.
 *
 *   <ru-deck label="Covers" [(index)]="i">
 *     <ru-image ruSlide src="…" alt="…" ratio="4/5" />
 *   </ru-deck>
 */
@Component({
  selector: 'ru-deck',
  imports: [RuIconButton, RuSlidingNumber],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'ru-deck',
    role: 'region',
    'aria-roledescription': 'carousel',
    '[attr.aria-label]': 'label()',
  },
  template: `
    <div
      #stack
      class="ru-deck-stack"
      tabindex="0"
      [attr.data-fanned]="fanned() || null"
      (keydown)="onKey($event)"
      (pointerdown)="onPointerDown($event)"
      (pointerenter)="$event.pointerType === 'mouse' && fanned.set(true)"
      (pointerleave)="fanned.set(false)"
      (dragstart)="$event.preventDefault()"
    >
      <ng-content />
    </div>
    <div class="ru-deck-bar">
      <button ruIconButton round size="sm" variant="secondary" [icon]="prevIcon" aria-label="Previous card" (click)="step(-1)"></button>
      <span class="ru-deck-count"><ru-sliding-number [value]="index() + 1" /><span>/ {{ slides().length }}</span></span>
      <button ruIconButton round size="sm" variant="secondary" [icon]="nextIcon" aria-label="Next card" (click)="step(1)"></button>
    </div>
  `,
  styleUrl: './deck.scss',
})
export class RuDeck {
  readonly label = input.required<string>();
  /** The card on top. */
  readonly index = model(0);

  protected readonly prevIcon = ruChevronLeft;
  protected readonly nextIcon = ruChevronRight;
  protected readonly slides = contentChildren(RuSlide);
  protected readonly fanned = signal(false);
  private readonly stack = viewChild.required<ElementRef<HTMLElement>>('stack');
  private readonly motion = inject(RuMotion);
  private dragging = false;

  constructor() {
    afterRenderEffect(() => {
      const slides = this.slides();
      const top = this.index();
      const fanned = this.fanned();
      labelSlides(slides, top);
      slides.forEach((s, i) => {
        const p = this.place(i, top);
        s.el.style.zIndex = `${slides.length - p}`;
        s.el.style.opacity = p > VISIBLE ? '0' : '1';
        if (!(this.dragging && p === 0)) s.el.style.transform = rest(p, fanned);
        s.el.toggleAttribute('inert', p !== 0);
      });
    });
  }

  /** Next (`1`) sends the top card to the back; previous (`-1`) brings the back card to the top. */
  step(dir: 1 | -1, side: 1 | -1 = dir === 1 ? -1 : 1, from?: string): void {
    const slides = this.slides();
    const n = slides.length;
    if (n < 2) return;
    const top = this.index();
    const next = (top + dir + n) % n;
    // The card that travels: the old top going back, or the back card coming up.
    const card = slides[dir === 1 ? top : next].el;
    const out = `translate(${side * 115}%, 4%) rotate(${side * 16}deg)`;
    const duration = this.motion.ms(RU_DURATION.morph * 1.15);
    const fanned = this.fanned();
    const back = rest(n - 1, fanned);
    if (duration) {
      const keyframes: Keyframe[] =
        dir === 1
          ? [
              { transform: from ?? rest(0, fanned), zIndex: n + 1, opacity: 1 },
              { transform: out, zIndex: n + 1, opacity: 1, offset: 0.45 },
              { transform: rest(n - 1, fanned), zIndex: 0, opacity: n - 1 > VISIBLE ? 0 : 1 },
            ]
          : [
              { transform: back, zIndex: 0, opacity: n - 1 > VISIBLE ? 0 : 1 },
              { transform: out, zIndex: n + 1, opacity: 1, offset: 0.5 },
              { transform: rest(0, fanned), zIndex: n + 1, opacity: 1 },
            ];
      card.animate(keyframes, { duration, easing: this.motion.spring });
      motionBlur(card, duration * 0.7, 1.8, 'x');
    }
    this.index.set(next);
  }

  protected onKey(event: KeyboardEvent): void {
    const dir = ({ ArrowRight: 1, ArrowLeft: -1 } as const)[event.key as 'ArrowRight' | 'ArrowLeft'];
    if (!dir) return;
    event.preventDefault();
    this.step(dir);
  }

  /** Drag the top card; past a quarter of its width (or on a flick) it is thrown to the back. */
  protected onPointerDown(event: PointerEvent): void {
    if (event.button !== 0) return;
    const card = this.slides()[this.index()]?.el;
    if (!card || !card.contains(event.target as Node)) return;
    const stack = this.stack().nativeElement;
    const x0 = event.clientX;
    let samples: [number, number][] = [[event.timeStamp, x0]];
    let dx = 0;
    const move = (e: PointerEvent) => {
      dx = e.clientX - x0;
      if (!this.dragging && Math.abs(dx) < 4) return;
      if (!this.dragging) {
        this.dragging = true;
        stack.setPointerCapture(e.pointerId);
        card.setAttribute('data-dragging', '');
      }
      card.style.transform = this.dragged(dx);
      samples = [...samples, [e.timeStamp, e.clientX] as [number, number]].filter(([t]) => e.timeStamp - t < 90);
    };
    const up = () => {
      stack.removeEventListener('pointermove', move);
      stack.removeEventListener('pointerup', up);
      stack.removeEventListener('pointercancel', up);
      if (!this.dragging) return;
      this.dragging = false;
      card.removeAttribute('data-dragging');
      const [t0, a] = samples[0];
      const [t1, b] = samples[samples.length - 1];
      const v = t1 > t0 ? (b - a) / (t1 - t0) : 0;
      if (Math.abs(dx) > card.offsetWidth * 0.25 || Math.abs(v) > 0.5) {
        this.step(1, dx < 0 ? -1 : 1, this.dragged(dx));
      } else {
        card.style.transform = rest(0, this.fanned());
      }
    };
    stack.addEventListener('pointermove', move);
    stack.addEventListener('pointerup', up);
    stack.addEventListener('pointercancel', up);
  }

  private dragged(dx: number): string {
    return `translateX(${dx}px) rotate(${dx * 0.05}deg)`;
  }

  private place(i: number, top: number): number {
    const n = this.slides().length;
    return (i - top + n) % n;
  }
}
