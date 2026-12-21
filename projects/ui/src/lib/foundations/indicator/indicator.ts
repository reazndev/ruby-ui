import {
  afterNextRender,
  afterRenderEffect,
  DestroyRef,
  Directive,
  ElementRef,
  inject,
  input,
} from '@angular/core';

import { cancelFrame } from '../dom';
import { lastModality, trackModality } from '../interactions/modality';
import { type RubyMeasure, rubySizes } from '../layout/sizes';
import { easeOut } from '../motion/easing';
import { motionBlur } from '../motion/effects';
import { RUBY_DURATION, RubyMotion } from '../motion/motion';
import { nonZeroOr } from '../numeric';
import { RubyShapeAnimator } from '../shape/animator';
import { layoutSize, restingRect } from '../shape/box';

/**
 * A thumb that springs to the active item's box: the shared indicator of segmented controls, tabs,
 * nav, toggle groups and the toolbar tooltip.
 *
 *   <div class="track">                       position: relative
 *     <span [rubyIndicator]="activeButton"></span>
 *     <button #a …>…</button>
 *   </div>
 *
 * The thumb is absolutely positioned in its offset parent and takes the item's position and size.
 * It snaps without animation on first layout, on a resize that keeps the same item, when it
 * reappears after being empty and when the keyboard moved it (a held arrow key must not trail).
 * Otherwise it slides to the new item and blurs along its path while travelling. The slide follows
 * the item frame by frame, so it lands on an item that is moving too (a trail that folds while the
 * current page changes). Empty, or while its item is hidden, it fades out. Style it like any
 * surface (`rubyShape`, `rubyLayer`).
 */
@Directive({
  selector: '[rubyIndicator]',
  exportAs: 'rubyIndicator',
  host: { class: 'ruby-indicator', 'aria-hidden': 'true' },
})
export class RubyIndicator {
  /** The active item, or null to hide the thumb. */
  readonly item = input<HTMLElement | ElementRef<HTMLElement> | null | undefined>(null, {
    alias: 'rubyIndicator',
  });

  private readonly thumb: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly motion = inject(RubyMotion);
  private observed: HTMLElement | null = null;
  /** The element whose resizes move the thumb: its offset parent, or its parent until that is known. */
  private track: Element | null = null;
  /** Set by the first measure, which the shared observer's first delivery takes. */
  private mounted = false;
  /** Where the item is, as last measured. */
  private at: Box | null = null;
  /** Where the thumb is drawn; behind `at` while it slides. */
  private drawn: Box | null = null;
  /** The item the thumb is on or sliding to. */
  private placed: HTMLElement | null = null;
  private slide: { from: Box; item: HTMLElement; start: number; duration: number } | null = null;
  private slideFrame = 0;
  private stillFrame = 0;
  /** Until the observed item's first delivery. */
  private freshItem = false;

  constructor() {
    trackModality();
    // A sibling's new font can move the item without resizing it or its track.
    inject(RubyShapeAnimator).beforeRedraw(() => (this.mounted ? this.measure(false) : null));
    // No measuring in a render hook: during a page build the first read would lay the page out,
    // and the next write would make the browser do it again. The shared observer's first delivery
    // comes after the browser's own layout, where reading is free.
    afterNextRender({ write: () => this.watchTrack(this.thumb.parentElement) });
    // A new item is measured after the browser's layout too: on a navigation the sidebar's marker
    // would otherwise lay the new page out early.
    afterRenderEffect(() => {
      this.item();
      if (this.mounted) {
        rubySizes.afterLayout(this.follow);
      }
    });
    inject(DestroyRef).onDestroy(() => {
      cancelFrame(this.stillFrame);
      cancelFrame(this.slideFrame);
      [this.settle, this.follow, this.rewatch].forEach((job) => rubySizes.cancel(job));
      this.watchTrack(null);
      this.observeItem(null);
    });
  }
  /** A folding section moves later rows on every frame: follow the track before paint. */
  private readonly trackMoved: RubyMeasure = () => {
    this.mounted = true;
    // Observing an ancestor of the reporting element inside the delivery is a ResizeObserver loop.
    const track = this.thumb.offsetParent;
    if (track && track !== this.track) {
      rubySizes.schedule(this.rewatch);
    }
    // A resize that comes with a new item (the trail refolds as the page changes) still slides.
    return this.measure(this.at !== null && unwrap(this.item()) !== this.placed);
  };
  /** Hidden, the thumb has no offset parent: keep watching the old track until it shows again. */
  private readonly rewatch: RubyMeasure = () =>
    this.watchTrack(this.thumb.offsetParent ?? this.track);
  /** The item's own size changes are deferred a frame: the thumb is its sibling, so writing it here would be a loop. */
  private readonly itemResized: RubyMeasure = (entries) => {
    const entry: Partial<ResizeObserverEntry> | undefined = entries.at(0);
    const first = this.freshItem;
    this.freshItem = false;
    const size = entry?.borderBoxSize?.[0];
    const at = this.at;
    // The first delivery after observing an item usually reports the size the thumb already has.
    if (
      first &&
      size &&
      at &&
      Math.abs(size.inlineSize - at.w) < 0.01 &&
      Math.abs(size.blockSize - at.h) < 0.01
    ) {
      return;
    }
    rubySizes.schedule(this.settle);
  };
  private readonly settle: RubyMeasure = () => this.measure(false);
  private readonly follow: RubyMeasure = () => this.measure(this.at !== null);

  /** Moves the thumb to the item; `animate` false snaps it there. */
  place(animate: boolean): void {
    this.measure(animate)();
  }

  /** Reads where the item is; the returned call moves the thumb there. */
  private measure(animate: boolean): () => void {
    const item = unwrap(this.item());
    this.observeItem(item);
    const track = this.thumb.offsetParent;
    if (!item || !(track instanceof HTMLElement) || !rendered(item)) {
      return () => {
        this.stopSlide();
        this.thumb.toggleAttribute('data-empty', true);
        this.at = null;
        this.placed = null;
      };
    }
    const to = boxIn(track, item);
    return () => this.move(to, item, animate);
  }

  private pointerMotion(): boolean {
    return this.motion.factor() > 0 && lastModality() === 'pointer';
  }

  private move(to: Box, item: HTMLElement, animate: boolean): void {
    this.thumb.toggleAttribute('data-empty', false);
    // A slide measures its item on every frame, so it already follows this change.
    if (this.slide?.item === item) {
      return;
    }
    const at = this.at;
    this.placed = item;
    if (!this.slide && at && near(to, at)) {
      return;
    }
    const from = this.drawn;
    if (animate && at && from && this.pointerMotion()) {
      const dx = to.x - from.x;
      const dy = to.y - from.y;
      const axis = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
      const distance = Math.abs(axis === 'x' ? dx : dy);
      const duration = this.motion.ms(RUBY_DURATION.move);
      motionBlur(this.thumb, duration, Math.min(1.6, distance / 25), axis, true);
      this.at = to;
      this.startSlide(from, item, duration);
      return;
    }
    this.stopSlide();
    this.draw(to);
    this.at = to;
    this.release();
  }

  /** Eases from where the thumb is drawn to wherever the item is on each frame. */
  private startSlide(from: Box, item: HTMLElement, duration: number): void {
    cancelFrame(this.stillFrame);
    this.thumb.toggleAttribute('data-still', true);
    this.slide = { from, item, start: performance.now(), duration };
    cancelFrame(this.slideFrame);
    const frame = (now: number) => {
      const slide = this.slide;
      const track = this.thumb.offsetParent;
      if (!slide) {
        return;
      }
      if (!(track instanceof HTMLElement) || !slide.item.isConnected) {
        this.stopSlide();
        return;
      }
      if (!rendered(slide.item)) {
        this.place(false);
        return;
      }
      const to = boxIn(track, slide.item);
      const t = Math.min(1, Math.max(0, (now - slide.start) / slide.duration));
      const p = easeOut(t);
      const lerp = (a: number, b: number) => a + (b - a) * p;
      this.draw({
        x: lerp(slide.from.x, to.x),
        y: lerp(slide.from.y, to.y),
        w: lerp(slide.from.w, to.w),
        h: lerp(slide.from.h, to.h),
      });
      this.at = to;
      if (t < 1) {
        this.slideFrame = requestAnimationFrame(frame);
        return;
      }
      this.slide = null;
      this.release();
    };
    this.slideFrame = requestAnimationFrame(frame);
  }

  private stopSlide(): void {
    cancelFrame(this.slideFrame);
    this.slide = null;
  }

  /** Writes the thumb's box with its own transitions off. */
  private draw(box: Box): void {
    cancelFrame(this.stillFrame);
    this.thumb.toggleAttribute('data-still', true);
    Object.assign(this.thumb.style, {
      width: `${box.w}px`,
      height: `${box.h}px`,
      transform: `translate(${box.x}px, ${box.y}px)`,
      // `scale` applies after `transform`, so a press push must scale about the box where it is
      // drawn, not where it would sit untranslated.
      transformOrigin: `${box.x + box.w / 2}px ${box.y + box.h / 2}px`,
    });
    this.drawn = box;
  }

  /** Turns the thumb's transitions back on once the drawn box has been painted. */
  private release(): void {
    this.stillFrame = requestAnimationFrame(() => {
      this.stillFrame = requestAnimationFrame(() => this.thumb.removeAttribute('data-still'));
    });
  }

  private watchTrack(track: Element | null): void {
    if (this.track) {
      rubySizes.unobserve(this.track, this.trackMoved);
    }
    if (track) {
      rubySizes.observe(track, this.trackMoved);
    }
    this.track = track;
  }

  private observeItem(item: HTMLElement | null): void {
    if (item === this.observed) {
      return;
    }
    if (this.observed) {
      rubySizes.unobserve(this.observed, this.itemResized);
    }
    if (item) {
      rubySizes.observe(item, this.itemResized);
    }
    this.observed = item;
    this.freshItem = !!item;
  }
}

interface Box {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}

/** The item's resting box in the track's coordinates, divided by the track's live scale. */
function boxIn(track: HTMLElement, item: HTMLElement): Box {
  const t = track.getBoundingClientRect();
  const r = restingRect(item);
  const k = nonZeroOr(t.width / layoutSize(track)[0], 1);
  return {
    x: (r.left - t.left) / k - track.clientLeft + track.scrollLeft,
    y: (r.top - t.top) / k - track.clientTop + track.scrollTop,
    w: r.width / k,
    h: r.height / k,
  };
}

/** Whether the element has a box; a hidden one measures 0×0 in the page's corner. */
const rendered = (el: HTMLElement) => el.getClientRects().length > 0;

const near = (a: Box, b: Box) =>
  [a.x - b.x, a.y - b.y, a.w - b.w, a.h - b.h].every((d) => Math.abs(d) < 0.5);

const unwrap = (item: HTMLElement | ElementRef<HTMLElement> | null | undefined) =>
  item instanceof ElementRef ? item.nativeElement : (item ?? null);
