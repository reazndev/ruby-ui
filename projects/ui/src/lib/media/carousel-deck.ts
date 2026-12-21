/*
 * The deck carousel's motion: the slides stack like cards. Next drops the top card down and fades
 * it out, then fades it in at the back; previous rises the back card from below onto the top.
 * A dragged card flies out to the side it was thrown.
 */
import type { CarouselEngine, CarouselHost } from './carousel';
import { cancelAnimations } from '../foundations/dom';
import { itemAt } from '../foundations/indexed';
import { dragVelocity } from '../foundations/motion/drag';
import { RUBY_EASE } from '../foundations/motion/easing';
import { motionBlur } from '../foundations/motion/effects';
import { RUBY_DURATION } from '../foundations/motion/motion';
import { isNonZero } from '../foundations/numeric';

/** Cards drawn behind the top one; the rest wait invisibly at the back. */
const VISIBLE = 3;

/** Where the card `p` places from the top rests. */
function rest(p: number): string {
  const d = Math.min(p, VISIBLE);
  // The scale pivots below the card, so the lift is in % of the card to clear the shrink.
  return `translateY(${d * -14}%) scale(${1 - d * 0.07})`;
}

const dragged = (dx: number) => `translateX(${dx}px) rotate(${dx * 0.05}deg)`;

export class DeckStack implements CarouselEngine {
  private dragging = false;
  private readonly listeners = new AbortController();

  constructor(private readonly host: CarouselHost) {
    const stack = host.stage;
    const { signal } = this.listeners;
    stack.addEventListener('pointerdown', (e) => this.onPointerDown(e), { signal });
    this.sync(host.index());
  }

  /** A neighbour travels as a thrown card; a jump further away re-stacks in place. */
  go(to: number, dir: 1 | -1): void {
    const n = this.host.slides().length;
    if ((this.host.index() + dir + n) % n === to) {
      this.step(dir);
    } else {
      this.host.settle(to);
    }
  }

  sync(top: number): void {
    const slides = this.host.slides();
    slides.forEach((s, i) => {
      const p = (i - top + slides.length) % slides.length;
      s.el.style.setProperty('z-index', `${slides.length - p}`);
      s.el.style.setProperty('opacity', p > VISIBLE ? '0' : '1');
      if (!(this.dragging && p === 0)) {
        s.el.style.setProperty('transform', rest(p));
      }
      s.el.toggleAttribute('inert', p !== 0);
    });
  }

  destroy(): void {
    this.listeners.abort();
    this.host.slides().forEach((s) => {
      ['z-index', 'opacity', 'transform', 'pointer-events'].forEach((p) =>
        s.el.style.removeProperty(p),
      );
      s.el.removeAttribute('inert');
    });
  }

  /**
   * Next (`1`) sends the top card to the back; previous (`-1`) brings the back card to the top.
   * The card leaves downwards, or to `side` when a drag threw it there.
   */
  private step(dir: 1 | -1, side?: 1 | -1, from?: string): void {
    const slides = this.host.slides();
    const n = slides.length;
    if (n < 2) {
      return;
    }
    const top = this.host.index();
    if (!this.host.loops() && (top + dir < 0 || top + dir >= n)) {
      slides[top].el.style.transform = rest(0);
      return;
    }
    const next = (top + dir + n) % n;
    // The card that travels: the old top going back, or the back card coming up.
    const card = slides[dir === 1 ? top : next].el;
    const duration = this.host.motion.ms(RUBY_DURATION.morph * 1.15);
    if (isNonZero(duration)) {
      const keyframes = deckFrames(dir, n, side, from);
      // A quick second step catches the card mid-flight: it leaves from where it is drawn now
      // instead of jumping back to the start of its keyframes.
      if (card.getAnimations().length > 0) {
        const now = getComputedStyle(card);
        keyframes[0] = { ...keyframes[0], transform: now.transform, opacity: Number(now.opacity) };
        cancelAnimations(card);
      }
      // Previous plays only the arriving half of next's path, so it takes the same share of time.
      const flightMs = dir === 1 ? duration : duration * 0.55;
      const flight = card.animate(keyframes, {
        duration: flightMs,
        easing: side !== undefined ? this.host.motion.spring : 'linear',
      });
      // A card in flight must not catch the clicks of a quick second step.
      card.style.pointerEvents = 'none';
      flight.finished.then(
        () => card.style.removeProperty('pointer-events'),
        () => undefined,
      );
      // The blur peaks halfway through its run. Previous eases out, so it is fast early: the blur
      // fits the first half of the flight and is gone before the card settles.
      motionBlur(
        card,
        dir === 1 ? duration * 0.7 : flightMs * 0.6,
        1.8,
        side !== undefined ? 'x' : 'y',
      );
    }
    this.host.settle(next);
  }

  /** Drag the top card; past a quarter of its width (or on a flick) it is thrown to the back. */
  private onPointerDown(event: PointerEvent): void {
    if (event.button !== 0) {
      return;
    }
    const card = itemAt(this.host.slides(), this.host.index())?.el;
    if (!card || !(event.target instanceof Node) || !card.contains(event.target)) {
      return;
    }
    const stack = this.host.stage;
    const id = event.pointerId;
    const x0 = event.clientX;
    let samples: Array<[number, number]> = [[event.timeStamp, x0]];
    let dx = 0;
    const move = (e: PointerEvent) => {
      if (e.pointerId !== id) {
        return;
      }
      dx = e.clientX - x0;
      if (!this.dragging && Math.abs(dx) < 4) {
        return;
      }
      if (!this.dragging) {
        this.dragging = true;
        stack.setPointerCapture(id);
        card.setAttribute('data-dragging', '');
      }
      card.style.transform = dragged(dx);
      samples = [...samples, [e.timeStamp, e.clientX] satisfies [number, number]].filter(
        ([t]) => e.timeStamp - t < 90,
      );
    };
    const up = (e: PointerEvent) => {
      if (e.pointerId !== id) {
        return;
      }
      stack.removeEventListener('pointermove', move);
      stack.removeEventListener('pointerup', up);
      stack.removeEventListener('pointercancel', up);
      if (!this.dragging) {
        return;
      }
      this.dragging = false;
      card.removeAttribute('data-dragging');
      const v = dragVelocity(samples, e.timeStamp);
      // A cancelled drag (the browser took the touch) throws nothing.
      const thrown = Math.abs(dx) > card.offsetWidth * 0.25 || Math.abs(v) > 0.5;
      if (thrown && e.type === 'pointerup') {
        this.step(1, dx < 0 ? -1 : 1, dragged(dx));
      } else {
        card.style.transform = rest(0);
      }
    };
    stack.addEventListener('pointermove', move);
    stack.addEventListener('pointerup', up);
    stack.addEventListener('pointercancel', up);
  }
}

function deckFrames(dir: 1 | -1, n: number, side?: 1 | -1, from?: string): Keyframe[] {
  // The card changes layer at `out`, where it is clear of the deck (thrown) or faded out (dropped),
  // so the swap never shows. A drop eases out of the deck and settles at its new place.
  const out =
    side !== undefined
      ? `translate(${side * 115}%, 4%) rotate(${side * 16}deg)`
      : 'translateY(8%) scale(0.92)';
  const outOpacity = side !== undefined ? 1 : 0;
  const leave = side !== undefined ? {} : { easing: RUBY_EASE.io };
  const arrive = side !== undefined ? {} : { easing: RUBY_EASE.out };
  const back = rest(n - 1);
  const backOpacity = n - 1 > VISIBLE ? 0 : 1;

  return dir === 1
    ? [
        { transform: from ?? rest(0), zIndex: n + 1, opacity: 1, ...leave },
        { transform: out, zIndex: n + 1, opacity: outOpacity, offset: 0.45 },
        { transform: out, zIndex: 0, opacity: outOpacity, offset: 0.45, ...arrive },
        { transform: back, zIndex: 0, opacity: backOpacity },
      ]
    : // Previous starts below, so the card rises while the old top tucks back, with no wait.
      [
        { transform: out, zIndex: n + 1, opacity: outOpacity, ...arrive },
        { transform: rest(0), zIndex: n + 1, opacity: 1 },
      ];
}
