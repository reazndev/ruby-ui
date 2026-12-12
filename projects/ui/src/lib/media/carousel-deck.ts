/*
 * The deck carousel's motion: the slides stack like cards. Swipe or drag the top card away
 * (either side) and it flies out and tucks in at the back; the previous card comes back over the
 * top the same way. Hovering fans the deck out like a hand.
 */
import { dragVelocity } from '../foundations/motion/drag';
import { RUBY_DURATION } from '../foundations/motion/motion';
import { motionBlur } from '../foundations/motion/effects';
import type { CarouselEngine, CarouselHost } from './carousel';

/** Cards drawn behind the top one; the rest wait invisibly at the back. */
const VISIBLE = 3;

/** Where the card `p` places from the top rests, stacked or fanned out. */
function rest(p: number, fanned: boolean): string {
  const d = Math.min(p, VISIBLE);
  return fanned
    ? `translate(${d * 12}px, ${d * -3}px) rotate(${d * 5}deg) scale(${1 - d * 0.03})`
    : // The scale pivots low (for the fan), so the lift is in % of the card to clear the shrink.
      `translateY(${d * -14}%) scale(${1 - d * 0.07})`;
}

const dragged = (dx: number) => `translateX(${dx}px) rotate(${dx * 0.05}deg)`;

export class DeckStack implements CarouselEngine {
  private fanned = false;
  private dragging = false;
  private readonly listeners = new AbortController();

  constructor(private readonly host: CarouselHost) {
    const stack = host.stage;
    const { signal } = this.listeners;
    stack.addEventListener('pointerdown', (e) => this.onPointerDown(e), { signal });
    stack.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && this.fan(true), { signal });
    stack.addEventListener('pointerleave', () => this.fan(false), { signal });
    this.sync(host.index());
  }

  /** A neighbour travels as a thrown card; a jump further away re-stacks in place. */
  go(to: number, dir: 1 | -1): void {
    const n = this.host.slides().length;
    if ((this.host.index() + dir + n) % n === to) this.step(dir);
    else this.host.settle(to);
  }

  sync(top: number): void {
    const slides = this.host.slides();
    slides.forEach((s, i) => {
      const p = (i - top + slides.length) % slides.length;
      s.el.style.zIndex = `${slides.length - p}`;
      s.el.style.opacity = p > VISIBLE ? '0' : '1';
      if (!(this.dragging && p === 0)) s.el.style.transform = rest(p, this.fanned);
      s.el.toggleAttribute('inert', p !== 0);
    });
  }

  destroy(): void {
    this.listeners.abort();
    this.host.slides().forEach((s) => {
      ['z-index', 'opacity', 'transform'].forEach((p) => s.el.style.removeProperty(p));
      s.el.removeAttribute('inert');
    });
  }

  private fan(on: boolean): void {
    this.fanned = on;
    this.sync(this.host.index());
  }

  /** Next (`1`) sends the top card to the back; previous (`-1`) brings the back card to the top. */
  private step(dir: 1 | -1, side: 1 | -1 = dir === 1 ? -1 : 1, from?: string): void {
    const slides = this.host.slides();
    const n = slides.length;
    if (n < 2) return;
    const top = this.host.index();
    const next = (top + dir + n) % n;
    // The card that travels: the old top going back, or the back card coming up.
    const card = slides[dir === 1 ? top : next].el;
    const out = `translate(${side * 115}%, 4%) rotate(${side * 16}deg)`;
    const duration = this.host.motion.ms(RUBY_DURATION.morph * 1.15);
    const back = rest(n - 1, this.fanned);
    const backOpacity = n - 1 > VISIBLE ? 0 : 1;
    if (duration) {
      const keyframes: Keyframe[] =
        dir === 1
          ? [
              { transform: from ?? rest(0, this.fanned), zIndex: n + 1, opacity: 1 },
              { transform: out, zIndex: n + 1, opacity: 1, offset: 0.45 },
              { transform: back, zIndex: 0, opacity: backOpacity },
            ]
          : [
              { transform: back, zIndex: 0, opacity: backOpacity },
              { transform: out, zIndex: n + 1, opacity: 1, offset: 0.5 },
              { transform: rest(0, this.fanned), zIndex: n + 1, opacity: 1 },
            ];
      // A quick second step catches the card mid-flight: it leaves from where it is drawn now
      // instead of jumping back to the start of its keyframes.
      if (card.getAnimations().length) {
        const now = getComputedStyle(card);
        keyframes[0] = { ...keyframes[0], transform: now.transform, opacity: Number(now.opacity) };
        card.getAnimations().forEach((a) => a.cancel());
      }
      card.animate(keyframes, { duration, easing: this.host.motion.spring });
      motionBlur(card, duration * 0.7, 1.8, 'x');
    }
    this.host.settle(next);
  }

  /** Drag the top card; past a quarter of its width (or on a flick) it is thrown to the back. */
  private onPointerDown(event: PointerEvent): void {
    if (event.button !== 0) return;
    const card = this.host.slides()[this.host.index()]?.el;
    if (!card || !card.contains(event.target as Node)) return;
    const stack = this.host.stage;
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
      card.style.transform = dragged(dx);
      samples = [...samples, [e.timeStamp, e.clientX] as [number, number]].filter(([t]) => e.timeStamp - t < 90);
    };
    const up = () => {
      stack.removeEventListener('pointermove', move);
      stack.removeEventListener('pointerup', up);
      stack.removeEventListener('pointercancel', up);
      if (!this.dragging) return;
      this.dragging = false;
      card.removeAttribute('data-dragging');
      const v = dragVelocity(samples);
      if (Math.abs(dx) > card.offsetWidth * 0.25 || Math.abs(v) > 0.5) this.step(1, dx < 0 ? -1 : 1, dragged(dx));
      else card.style.transform = rest(0, this.fanned);
    };
    stack.addEventListener('pointermove', move);
    stack.addEventListener('pointerup', up);
    stack.addEventListener('pointercancel', up);
  }
}
