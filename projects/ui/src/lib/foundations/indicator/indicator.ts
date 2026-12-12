import { DestroyRef, Directive, ElementRef, afterNextRender, afterRenderEffect, inject, input } from '@angular/core';
import { RUBY_DURATION, RubyMotion } from '../motion/motion';
import { motionBlur } from '../motion/effects';
import { layoutSize } from '../shape/box';
import { lastModality, trackModality } from '../interactions/modality';

/**
 * A thumb that springs to the active item's box: the shared indicator of segmented controls, tabs,
 * nav, toggle groups and the action bar tooltip.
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
  private observer: ResizeObserver | null = null;
  private observed: HTMLElement | null = null;
  private at: { x: number; y: number; w: number; h: number } | null = null;
  private frame = 0;

  constructor() {
    trackModality();
    afterNextRender(() => {
      this.observer = new ResizeObserver((entries) => {
        if (this.frame) return;
        // A folding section moves later rows on every frame. Follow them before paint when
        // only the track changed. Defer size changes to avoid a loop with rubyShape's observer.
        if (entries.every((entry) => entry.target !== this.observed)) {
          this.place(false);
          return;
        }
        this.frame = requestAnimationFrame(() => {
          this.frame = 0;
          this.place(false);
        });
      });
      const track = this.thumb.offsetParent;
      if (track) this.observer.observe(track);
      this.place(false);
    });
    afterRenderEffect(() => {
      this.item();
      this.place(this.at !== null);
    });
    inject(DestroyRef).onDestroy(() => {
      cancelAnimationFrame(this.frame);
      this.observer?.disconnect();
    });
  }

  /** Moves the thumb to the item; `animate` false snaps it there. */
  place(animate: boolean): void {
    const raw = this.item();
    const item = raw instanceof ElementRef ? raw.nativeElement : (raw ?? null);
    this.observeItem(item);
    const track = this.thumb.offsetParent as HTMLElement | null;
    if (!item || !track || !item.isConnected) {
      this.thumb.toggleAttribute('data-empty', true);
      // Forget the spot, so the thumb reappears where the pointer is instead of sliding over.
      this.at = null;
      return;
    }
    const t = track.getBoundingClientRect();
    const r = item.getBoundingClientRect();
    const k = t.width / layoutSize(track)[0] || 1;
    // A scrolling track lays the thumb out in its content, which the viewport rects don't include.
    const x = (r.left - t.left) / k - track.clientLeft + track.scrollLeft;
    const y = (r.top - t.top) / k - track.clientTop + track.scrollTop;
    const w = r.width / k;
    const h = r.height / k;
    this.thumb.toggleAttribute('data-empty', false);
    // Resize callbacks also fire when nothing moved (e.g. on observe); don't cut a running spring.
    const at = this.at;
    if (at && [x - at.x, y - at.y, w - at.w, h - at.h].every((d) => Math.abs(d) < 0.5)) return;
    const moving = animate && !!this.at && this.motion.factor() > 0 && lastModality() === 'pointer';
    if (moving && this.at) {
      const dx = x - this.at.x;
      const dy = y - this.at.y;
      const axis = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
      const distance = Math.abs(axis === 'x' ? dx : dy);
      motionBlur(this.thumb, this.motion.ms(RUBY_DURATION.move), Math.min(1.6, distance / 25), axis);
    }
    this.thumb.toggleAttribute('data-still', !moving);
    Object.assign(this.thumb.style, {
      width: `${w}px`,
      height: `${h}px`,
      transform: `translate(${x}px, ${y}px)`,
    });
    if (!moving) {
      void this.thumb.offsetWidth;
      this.thumb.removeAttribute('data-still');
    }
    this.at = { x, y, w, h };
  }

  private observeItem(item: HTMLElement | null): void {
    if (!this.observer || item === this.observed) return;
    if (this.observed) this.observer.unobserve(this.observed);
    if (item) this.observer.observe(item);
    this.observed = item;
  }
}
