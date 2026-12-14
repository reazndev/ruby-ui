import { DestroyRef, Directive, ElementRef, afterNextRender, afterRenderEffect, inject, input } from '@angular/core';
import { RUBY_DURATION, RubyMotion } from '../motion/motion';
import { motionBlur } from '../motion/effects';
import { layoutSize } from '../shape/box';
import { lastModality, trackModality } from '../interactions/modality';
import { rubySizes } from '../layout/sizes';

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
  private track: Element | null = null;
  private at: { x: number; y: number; w: number; h: number } | null = null;
  private frame = 0;
  private stillFrame = 0;
  /** A folding section moves later rows on every frame: follow the track before paint. */
  private readonly trackMoved = () => this.measure(false);
  /** Defer the item's own size changes, to avoid a loop with rubyShape's observer. */
  private readonly itemResized = () => () => {
    if (this.frame) return;
    this.frame = requestAnimationFrame(() => {
      this.frame = 0;
      this.place(false);
    });
  };

  constructor() {
    trackModality();
    // Read in the early read phase and write in the write phase, so every indicator on a new page
    // measures on the same layout instead of laying the page out again after each one writes.
    afterNextRender({
      earlyRead: () => {
        this.track = this.thumb.offsetParent;
        if (this.track) rubySizes.observe(this.track, this.trackMoved);
        return this.measure(false);
      },
      write: (move) => move(),
    });
    afterRenderEffect({
      earlyRead: () => this.measure(this.at !== null),
      write: (move) => move()(),
    });
    inject(DestroyRef).onDestroy(() => {
      cancelAnimationFrame(this.frame);
      cancelAnimationFrame(this.stillFrame);
      if (this.track) rubySizes.unobserve(this.track, this.trackMoved);
      this.observeItem(null);
    });
  }

  /** Moves the thumb to the item; `animate` false snaps it there. */
  place(animate: boolean): void {
    this.measure(animate)();
  }

  /** Reads where the item is; the returned call moves the thumb there. */
  private measure(animate: boolean): () => void {
    const raw = this.item();
    const item = raw instanceof ElementRef ? raw.nativeElement : (raw ?? null);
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

  private observeItem(item: HTMLElement | null): void {
    if (item === this.observed) return;
    if (this.observed) rubySizes.unobserve(this.observed, this.itemResized);
    if (item) rubySizes.observe(item, this.itemResized);
    this.observed = item;
  }
}
