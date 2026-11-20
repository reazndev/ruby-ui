/*
 * The peek carousel's motion: a native scroller with snap and momentum for touch, a mouse drag
 * with a coast on release, eased moves for buttons and keys, and a live blur while the row
 * travels fast. Cards are centred; neighbours shrink and dim with their distance (`--peek`).
 */
import { RU_DURATION, RU_EASE } from '../foundations/motion/motion';
import { cubicBezierEasing } from '../icons/easing';
import type { CarouselEngine, CarouselHost } from './carousel';
import { LiveBlur, liveBlur } from './live-blur';

const easeIo = cubicBezierEasing(RU_EASE.io);
const easeOut = cubicBezierEasing(RU_EASE.out);
/** How far (ms) a released drag coasts on its velocity before it snaps. */
const COAST = 170;

export class PeekTrack implements CarouselEngine {
  /** The index the scroll position belongs to, so outside writes to the index can be told apart. */
  private shown: number;
  private tween = 0;
  private frame = 0;
  private lastX: number;
  private lastT = 0;
  private velocity = 0;
  private readonly blur: LiveBlur;
  private readonly listeners = new AbortController();

  constructor(private readonly host: CarouselHost) {
    const track = host.stage;
    this.blur = liveBlur(track);
    this.shown = host.index();
    track.scrollLeft = this.snapLeft(this.shown);
    this.lastX = track.scrollLeft;
    this.update();
    const { signal } = this.listeners;
    track.addEventListener('scroll', () => this.frame || (this.frame = requestAnimationFrame((t) => this.tick(t))), { signal });
    track.addEventListener('pointerdown', (e) => this.onPointerDown(e), { signal });
  }

  go(to: number): void {
    const distance = Math.abs(to - this.nearest(this.host.stage.scrollLeft));
    this.shown = to;
    this.host.settle(to);
    this.scrollTo(this.snapLeft(to), this.host.motion.ms(RU_DURATION.move * (1.3 + 0.2 * Math.min(3, distance))), easeIo);
  }

  sync(index: number): void {
    if (index !== this.shown) this.go(index);
  }

  destroy(): void {
    this.listeners.abort();
    cancelAnimationFrame(this.tween);
    cancelAnimationFrame(this.frame);
    this.blur.destroy();
    this.host.slides().forEach((s) => s.el.style.removeProperty('--peek'));
  }

  /** Mouse drag; touch and pens scroll natively. */
  private onPointerDown(event: PointerEvent): void {
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    const track = this.host.stage;
    const startX = event.clientX;
    const startScroll = track.scrollLeft;
    let samples: [number, number][] = [[event.timeStamp, event.clientX]];
    let moved = false;
    cancelAnimationFrame(this.tween);
    const move = (e: PointerEvent) => {
      const dx = e.clientX - startX;
      if (!moved && Math.abs(dx) < 4) return;
      if (!moved) {
        moved = true;
        track.setPointerCapture(e.pointerId);
        track.setAttribute('data-dragging', '');
      }
      track.scrollLeft = startScroll - dx;
      samples = [...samples, [e.timeStamp, e.clientX] as [number, number]].filter(([t]) => e.timeStamp - t < 90);
    };
    const up = () => {
      track.removeEventListener('pointermove', move);
      track.removeEventListener('pointerup', up);
      track.removeEventListener('pointercancel', up);
      if (!moved) return;
      // A drag is not a click on the slide under the pointer.
      const swallow = (e: Event) => e.stopPropagation();
      track.addEventListener('click', swallow, { capture: true, once: true });
      setTimeout(() => track.removeEventListener('click', swallow, { capture: true }));
      const [t0, x0] = samples[0];
      const [t1, x1] = samples[samples.length - 1];
      const scrollVelocity = t1 > t0 ? -(x1 - x0) / (t1 - t0) : 0;
      let target = this.nearest(track.scrollLeft + scrollVelocity * COAST);
      const from = this.nearest(startScroll);
      if (target === from && Math.abs(scrollVelocity) > 0.35) target = from + Math.sign(scrollVelocity);
      target = Math.max(0, Math.min(this.host.slides().length - 1, target));
      this.shown = target;
      this.host.settle(target);
      this.scrollTo(this.snapLeft(target), this.host.motion.ms(RU_DURATION.enter * 1.2), easeOut);
      // Snapping comes back only once the coast holds it off; the layout reads above would
      // otherwise let the browser snap the row in one jump.
      track.removeAttribute('data-dragging');
    };
    track.addEventListener('pointermove', move);
    track.addEventListener('pointerup', up);
    track.addEventListener('pointercancel', up);
  }

  /** One frame of scroll bookkeeping: velocity, blur, the peek scale and the live index. */
  private tick(now: number): void {
    this.frame = 0;
    const track = this.host.stage;
    const x = track.scrollLeft;
    const dt = Math.max(1, now - this.lastT);
    this.velocity = this.lastT ? (x - this.lastX) / dt : 0;
    this.lastX = x;
    this.lastT = now;
    this.update();
    if (!this.tween && !track.hasAttribute('data-dragging')) {
      const i = this.nearest(x);
      if (i !== this.host.index()) {
        this.shown = i;
        this.host.settle(i);
      }
    }
    // Keep ticking until the row is still, so the blur clears.
    if (Math.abs(this.velocity) > 0.01) this.frame = requestAnimationFrame((t) => this.tick(t));
    else this.lastT = 0;
  }

  private update(): void {
    const x = this.host.stage.scrollLeft;
    this.blur.set(this.host.motion.instant() ? 0 : Math.abs(this.velocity) * 0.9);
    this.host.slides().forEach((s, i) => {
      const step = s.el.offsetWidth || 1;
      s.el.style.setProperty('--peek', `${Math.min(1, Math.abs(x - this.snapLeft(i)) / step).toFixed(3)}`);
    });
  }

  /** The scroll position where slide `i` rests, centred. */
  private snapLeft(i: number): number {
    const track = this.host.stage;
    const slide = this.host.slides()[i]?.el;
    if (!slide) return 0;
    const max = track.scrollWidth - track.clientWidth;
    return Math.max(0, Math.min(max, slide.offsetLeft + slide.offsetWidth / 2 - track.clientWidth / 2));
  }

  private nearest(x: number): number {
    return this.host.slides().reduce((best, _, i) => (Math.abs(this.snapLeft(i) - x) < Math.abs(this.snapLeft(best) - x) ? i : best), 0);
  }

  /** Tweens scrollLeft with snapping paused; at Instant it jumps. */
  private scrollTo(left: number, duration: number, ease: (t: number) => number): void {
    const track = this.host.stage;
    cancelAnimationFrame(this.tween);
    this.tween = 0;
    if (!duration) {
      track.scrollLeft = left;
      return;
    }
    const from = track.scrollLeft;
    const t0 = performance.now();
    track.setAttribute('data-moving', '');
    const step = (now: number) => {
      const t = Math.min(1, (now - t0) / duration);
      track.scrollLeft = from + (left - from) * ease(t);
      if (t < 1) {
        this.tween = requestAnimationFrame(step);
        return;
      }
      this.tween = 0;
      track.removeAttribute('data-moving');
    };
    this.tween = requestAnimationFrame(step);
  }
}
