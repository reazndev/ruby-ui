/*
 * The peek carousel's motion: a native scroller with snap and momentum for touch, a mouse drag
 * with a coast on release and a rubber band past either end, eased moves for buttons and keys,
 * and a live blur while the row travels fast. Cards are centred; neighbours shrink and dim with
 * their distance (`--peek`).
 */
import type { CarouselEngine, CarouselHost } from './carousel';
import { type LiveBlur, liveBlur } from './live-blur';
import { itemAt } from '../foundations/indexed';
import { lastModality, trackModality } from '../foundations/interactions/modality';
import { type RubyMeasure, rubySizes } from '../foundations/layout/sizes';
import { dragVelocity, rubberBand, tween, undoRubberBand } from '../foundations/motion/drag';
import { easeIo, easeOut, type Easing } from '../foundations/motion/easing';
import { RUBY_DURATION } from '../foundations/motion/motion';
import { isNonZero, nonZeroOr } from '../foundations/numeric';

/** How far (ms) a released drag coasts on its velocity before it snaps. */
const COAST = 170;

/** How far a drag past either end may pull the row, as a share of the track's width. */
const STRETCH = 0.3;

export class PeekTrack implements CarouselEngine {
  /** The index the scroll position belongs to, so outside writes to the index can be told apart. */
  private shown: number;
  /** Cancels the running scroll tween; null while none runs. */
  private stopScroll: (() => void) | null = null;
  private stopStretch: (() => void) | null = null;
  /** How far (px) the slides are pulled past the end of the row. */
  private stretch = 0;
  private frame = 0;
  private lastX: number;
  private lastT = 0;
  private velocity = 0;
  private readonly blur: LiveBlur;
  private readonly listeners = new AbortController();
  /** The track's width at the last render, so a resize can be told from the first delivery. */
  private width: number;

  constructor(private readonly host: CarouselHost) {
    const track = host.stage;
    trackModality();
    this.blur = liveBlur(track);
    this.shown = host.index();
    track.scrollLeft = this.snapLeft(this.shown);
    this.lastX = track.scrollLeft;
    this.width = track.clientWidth;
    this.update();
    rubySizes.observe(track, this.resized);
    const { signal } = this.listeners;
    track.addEventListener(
      'scroll',
      () => {
        if (this.frame === 0) {
          this.frame = requestAnimationFrame((t) => this.tick(t));
        }
      },
      { signal },
    );
    track.addEventListener('pointerdown', (e) => this.onPointerDown(e), { signal });
  }

  /** The browser re-snaps a resized row to whichever slide is nearest: keep the active one centred. */
  private readonly resized: RubyMeasure = () => {
    const width = this.host.stage.clientWidth;
    if (width === this.width) {
      return;
    }
    this.width = width;
    if (this.host.stage.hasAttribute('data-dragging')) {
      return;
    }
    return () => {
      this.scrollTo(this.snapLeft(this.shown), 0, easeOut);
      this.update();
    };
  };

  go(to: number): void {
    const distance = Math.abs(to - this.nearest(this.host.stage.scrollLeft));
    this.shown = to;
    this.host.settle(to);
    // A held arrow key repeats faster than a long move lands: keys take short moves, and a move
    // that takes over a running one keeps going instead of braking to zero speed first.
    const base =
      lastModality() === 'keyboard'
        ? RUBY_DURATION.move
        : RUBY_DURATION.move * (1.3 + 0.2 * Math.min(3, distance));
    this.scrollTo(this.snapLeft(to), this.host.motion.ms(base), this.stopScroll ? easeOut : easeIo);
  }

  sync(index: number): void {
    if (index !== this.shown) {
      this.go(index);
    }
  }

  destroy(): void {
    this.listeners.abort();
    rubySizes.unobserve(this.host.stage, this.resized);
    this.stopScroll?.();
    this.stopStretch?.();
    cancelAnimationFrame(this.frame);
    this.blur.destroy();
    this.host.slides().forEach((s) => s.el.style.removeProperty('--peek'));
    this.host.stage.style.removeProperty('--stretch');
  }

  /** Mouse drag; touch and pens scroll natively. */
  private onPointerDown(event: PointerEvent): void {
    if (event.pointerType !== 'mouse' || event.button !== 0) {
      return;
    }
    const track = this.host.stage;
    const id = event.pointerId;
    const startX = event.clientX;
    const startScroll = track.scrollLeft;
    let samples: Array<[number, number]> = [[event.timeStamp, event.clientX]];
    let moved = false;
    // The press catches a moving row where it is. `data-moving` stays on, since snapping would
    // jump the row to a slide under the pointer.
    this.stopScroll?.();
    this.stopScroll = null;
    this.stopStretch?.();
    this.stopStretch = null;
    const limit = track.clientWidth * STRETCH;
    const pulled = undoRubberBand(this.stretch, limit);
    const move = (e: PointerEvent) => {
      if (e.pointerId !== id) {
        return;
      }
      const dx = e.clientX - startX;
      if (!moved && Math.abs(dx) < 4) {
        return;
      }
      if (!moved) {
        moved = true;
        track.setPointerCapture(id);
        track.setAttribute('data-dragging', '');
      }
      // The browser stops the scroll at either end; what is left over stretches the row.
      const want = startScroll - dx - pulled;
      const left = this.clamp(want);
      track.scrollLeft = left;
      this.setStretch(rubberBand(left - want, limit));
      samples = [...samples, [e.timeStamp, e.clientX] satisfies [number, number]].filter(
        ([t]) => e.timeStamp - t < 90,
      );
    };
    const up = (e: PointerEvent) => {
      if (e.pointerId !== id) {
        return;
      }
      track.removeEventListener('pointermove', move);
      track.removeEventListener('pointerup', up);
      track.removeEventListener('pointercancel', up);
      this.releaseStretch();
      if (!moved) {
        if (track.hasAttribute('data-moving')) {
          this.settleOn(this.shown);
        }
        return;
      }
      // A drag is not a click on the slide under the pointer.
      const swallow = (e: Event) => e.stopPropagation();
      track.addEventListener('click', swallow, { capture: true, once: true });
      setTimeout(() => track.removeEventListener('click', swallow, { capture: true }));
      const scrollVelocity = -dragVelocity(samples, e.timeStamp);
      let target = this.nearest(track.scrollLeft + scrollVelocity * COAST);
      const from = this.nearest(startScroll);
      if (target === from && Math.abs(scrollVelocity) > 0.35) {
        target = from + Math.sign(scrollVelocity) * (track.matches(':dir(rtl)') ? -1 : 1);
      }
      const count = this.host.slides().length;
      target =
        this.host.loops() && Boolean(count)
          ? (target + count) % count
          : Math.max(0, Math.min(count - 1, target));
      this.shown = target;
      this.host.settle(target);
      this.settleOn(target);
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
    this.velocity = isNonZero(this.lastT) ? (x - this.lastX) / dt : 0;
    this.lastX = x;
    this.lastT = now;
    this.update();
    // A scroll at a new width is the browser re-snapping, not a swipe; `resized` puts it right.
    if (track.clientWidth === this.width && !track.matches('[data-moving], [data-dragging]')) {
      const i = this.nearest(x);
      if (i !== this.host.index()) {
        this.shown = i;
        this.host.settle(i);
      }
    }
    // Keep ticking until the row is still, so the blur clears.
    if (Math.abs(this.velocity) > 0.01) {
      this.frame = requestAnimationFrame((t) => this.tick(t));
    } else {
      this.lastT = 0;
    }
  }

  private update(): void {
    const x = this.host.stage.scrollLeft;
    this.blur.set(this.host.motion.instant() ? 0 : Math.abs(this.velocity) * 0.9);
    this.host.slides().forEach((s, i) => {
      const step = nonZeroOr(s.el.offsetWidth, 1);
      s.el.style.setProperty(
        '--peek',
        `${Math.min(1, Math.abs(x - this.snapLeft(i)) / step).toFixed(3)}`,
      );
    });
  }

  /** The scroll position where slide `i` rests, centred. */
  private snapLeft(i: number): number {
    const track = this.host.stage;
    const slide = itemAt(this.host.slides(), i)?.el;
    if (!slide) {
      return 0;
    }
    return this.clamp(slide.offsetLeft + slide.offsetWidth / 2 - track.clientWidth / 2);
  }

  private clamp(left: number): number {
    const track = this.host.stage;
    const end = track.scrollWidth - track.clientWidth;
    return track.matches(':dir(rtl)')
      ? Math.max(-end, Math.min(0, left))
      : Math.max(0, Math.min(end, left));
  }

  private nearest(x: number): number {
    return this.host
      .slides()
      .reduce(
        (best, _, i) =>
          Math.abs(this.snapLeft(i) - x) < Math.abs(this.snapLeft(best) - x) ? i : best,
        0,
      );
  }

  /** Coasts from where the pointer let go to slide `i`. */
  private settleOn(i: number): void {
    this.scrollTo(this.snapLeft(i), this.host.motion.ms(RUBY_DURATION.enter * 1.2), easeOut);
  }

  /** Tweens scrollLeft with snapping paused; at Instant it jumps. */
  private scrollTo(left: number, duration: number, ease: Easing): void {
    const track = this.host.stage;
    this.stopScroll?.();
    this.stopScroll = null;
    const from = track.scrollLeft;
    if (isNonZero(duration)) {
      track.setAttribute('data-moving', '');
    }
    const stop = tween(
      duration,
      ease,
      (p) => (track.scrollLeft = from + (left - from) * p),
      () => {
        this.stopScroll = null;
        track.removeAttribute('data-moving');
      },
    );
    if (isNonZero(duration)) {
      this.stopScroll = stop;
    }
  }

  private setStretch(px: number): void {
    this.stretch = px;
    if (isNonZero(px)) {
      this.host.stage.style.setProperty('--stretch', `${px.toFixed(2)}px`);
    } else {
      this.host.stage.style.removeProperty('--stretch');
    }
  }

  /** Eases a stretched row back to its end. */
  private releaseStretch(): void {
    const from = this.stretch;
    if (!isNonZero(from)) {
      return;
    }
    this.stopStretch = tween(
      this.host.motion.ms(RUBY_DURATION.enter),
      easeOut,
      (p) => this.setStretch(from * (1 - p)),
      () => (this.stopStretch = null),
    );
  }
}
