import { DestroyRef, Directive, ElementRef, afterNextRender, afterRenderEffect, inject, input } from '@angular/core';
import { RUBY_DURATION, RubyMotion } from '../motion/motion';
import { motionBlur } from '../motion/effects';
import { layoutSize } from '../shape/box';
import { lastModality, trackModality } from '../interactions/modality';
import { RubyMeasure, rubySizes } from '../layout/sizes';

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
 * It snaps without animation on first layout, on resize, when it reappears after being empty and
 * when the keyboard moved it (a held arrow key must not trail). Otherwise it slides to the new
 * item and blurs along its path while travelling. Empty, it fades out. Style it like any surface (`rubyShape`, `rubyLayer`).
 */
@Directive({
  selector: '[rubyIndicator]',
  exportAs: 'rubyIndicator',
  host: { class: 'ruby-indicator', 'aria-hidden': 'true' },
})
export class RubyIndicator {
  /** The active item, or null to hide the thumb. */
  readonly item = input<HTMLElement | ElementRef<HTMLElement> | null | undefined>(null, { alias: 'rubyIndicator' });

  private readonly thumb: HTMLElement = inject(ElementRef<HTMLElement>).nativeElement;
  private readonly motion = inject(RubyMotion);
  private observed: HTMLElement | null = null;
  /** The element whose resizes move the thumb: its offset parent, or its parent until that is known. */
  private track: Element | null = null;
  /** Set by the first measure, which the shared observer's first delivery takes. */
  private mounted = false;
  private at: { x: number; y: number; w: number; h: number } | null = null;
  private stillFrame = 0;
  /** A folding section moves later rows on every frame: follow the track before paint. */
  private readonly trackMoved: RubyMeasure = () => {
    this.mounted = true;
    // Observing an ancestor of the reporting element inside the delivery is a ResizeObserver loop.
    const track = this.thumb.offsetParent;
    if (track && track !== this.track) rubySizes.schedule(this.rewatch);
    return this.measure(false);
  };
  /** Hidden, the thumb has no offset parent: keep watching the old track until it shows again. */
  private readonly rewatch: RubyMeasure = () => this.watchTrack(this.thumb.offsetParent ?? this.track);
  /** The item's own size changes are deferred a frame: the thumb is its sibling, so writing it here would be a loop. */
  private readonly itemResized: RubyMeasure = ([entry]) => {
    const first = this.freshItem;
    this.freshItem = false;
    const size = entry?.borderBoxSize?.[0];
    const at = this.at;
    // The first delivery after observing an item usually reports the size the thumb already has.
    if (first && size && at && Math.abs(size.inlineSize - at.w) < 0.01 && Math.abs(size.blockSize - at.h) < 0.01) return;
    rubySizes.schedule(this.settle);
  };
  /** Until the observed item's first delivery. */
  private freshItem = false;
  private readonly settle: RubyMeasure = () => this.measure(false);
  private readonly follow: RubyMeasure = () => this.measure(this.at !== null);

  constructor() {
    trackModality();
    // No measuring in a render hook: during a page build the first read would lay the page out,
    // and the next write would make the browser do it again. The shared observer's first delivery
    // comes after the browser's own layout, where reading is free.
    afterNextRender({ write: () => this.watchTrack(this.thumb.parentElement) });
    // A new item is measured after the browser's layout too: on a navigation the sidebar's marker
    // would otherwise lay the new page out early.
    afterRenderEffect(() => {
      this.item();
      if (this.mounted) rubySizes.afterLayout(this.follow);
    });
    inject(DestroyRef).onDestroy(() => {
      cancelAnimationFrame(this.stillFrame);
      [this.settle, this.follow, this.rewatch].forEach((job) => rubySizes.cancel(job));
      this.watchTrack(null);
      this.observeItem(null);
    });
  }

  /** Moves the thumb to the item; `animate` false snaps it there. */
  place(animate: boolean): void {
    this.measure(animate)();
  }

  /** Reads where the item is; the returned call moves the thumb there. */
  private measure(animate: boolean): () => void {
    const item = unwrap(this.item());
    this.observeItem(item);
    const track = this.thumb.offsetParent as HTMLElement | null;
    if (!item || !track || !item.isConnected) {
      return () => {
        this.thumb.toggleAttribute('data-empty', true);
        // Forget the spot, so the thumb reappears where the pointer is instead of sliding over.
        this.at = null;
      };
    }
    const t = track.getBoundingClientRect();
    const r = item.getBoundingClientRect();
    const k = t.width / layoutSize(track)[0] || 1;
    // A scrolling track lays the thumb out in its content, which the viewport rects don't include.
    const x = (r.left - t.left) / k - track.clientLeft + track.scrollLeft;
    const y = (r.top - t.top) / k - track.clientTop + track.scrollTop;
    const w = r.width / k;
    const h = r.height / k;
    return () => this.move({ x, y, w, h }, animate);
  }

  private move(to: { x: number; y: number; w: number; h: number }, animate: boolean): void {
    this.thumb.toggleAttribute('data-empty', false);
    // Resize callbacks also fire when nothing moved (e.g. on observe); don't cut a running spring.
    const at = this.at;
    if (at && [to.x - at.x, to.y - at.y, to.w - at.w, to.h - at.h].every((d) => Math.abs(d) < 0.5)) return;
    const moving = animate && !!at && this.motion.factor() > 0 && lastModality() === 'pointer';
    if (moving && at) {
      const dx = to.x - at.x;
      const dy = to.y - at.y;
      const axis = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
      const distance = Math.abs(axis === 'x' ? dx : dy);
      motionBlur(this.thumb, this.motion.ms(RUBY_DURATION.move), Math.min(1.6, distance / 25), axis);
    }
    cancelAnimationFrame(this.stillFrame);
    this.thumb.toggleAttribute('data-still', !moving);
    Object.assign(this.thumb.style, {
      width: `${to.w}px`,
      height: `${to.h}px`,
      transform: `translate(${to.x}px, ${to.y}px)`,
    });
    // A snap keeps its transitions off until a frame has drawn it in place. Waiting two frames
    // avoids reading the layout here, which during a page build would lay out the whole page.
    if (!moving) {
      this.stillFrame = requestAnimationFrame(() => {
        this.stillFrame = requestAnimationFrame(() => this.thumb.removeAttribute('data-still'));
      });
    }
    this.at = to;
  }

  private watchTrack(track: Element | null): void {
    if (this.track) rubySizes.unobserve(this.track, this.trackMoved);
    if (track) rubySizes.observe(track, this.trackMoved);
    this.track = track;
  }

  private observeItem(item: HTMLElement | null): void {
    if (item === this.observed) return;
    if (this.observed) rubySizes.unobserve(this.observed, this.itemResized);
    if (item) rubySizes.observe(item, this.itemResized);
    this.observed = item;
    this.freshItem = !!item;
  }
}

const unwrap = (item: HTMLElement | ElementRef<HTMLElement> | null | undefined) => (item instanceof ElementRef ? item.nativeElement : (item ?? null));
