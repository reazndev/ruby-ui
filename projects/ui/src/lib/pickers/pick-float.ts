import {
  afterNextRender,
  afterRenderEffect,
  contentChild,
  DestroyRef,
  Directive,
  effect,
  ElementRef,
  inject,
  input,
} from '@angular/core';
import { injectOverlay } from 'ng-primitives/portal';

import { type RubyDefaultPlacement } from '../foundations/config/tokens';
import { cancelAnimations, cancelFrame } from '../foundations/dom';
import { type RubyMeasure, rubySizes } from '../foundations/layout/sizes';
import { RUBY_EASE } from '../foundations/motion/easing';
import { motionBlur } from '../foundations/motion/effects';
import { RUBY_DURATION, RubyMotion } from '../foundations/motion/motion';
import { isNonZero, nonZeroOr } from '../foundations/numeric';
import { layoutSize } from '../foundations/shape/box';
import { RubyShape } from '../foundations/shape/shape';
import { restingOffset } from '../overlays/float';
import { floatPosition } from '../overlays/float-position';

/**
 * Where a pick list opens: above or below its field. The list is as wide as the field, so the
 * alignment shows only when the field is narrower than the list's minimum width.
 */
export type RubyPickPlacement = RubyDefaultPlacement;

/**
 * The floating-ui offset of a pick panel: its near edge sits on the trigger's centre line, so the
 * trigger covers the panel's cut-out top (`cupShape`) and there is no gap between them.
 */
export const PICK_OFFSET = restingOffset((trigger) => -trigger / 2);

/** Motion rule 3: the rows riding the well's edge smear a little, as text does. */
const ROW_BLUR = 1.2;

/**
 * Marks the panel of a select or combobox: a well that slides out from under `rubyPickFloat`, the
 * trigger or field that opened it. It sizes the cut-out (`--cup`, `--cup-r`) from the trigger at
 * rest, grows the well from the cut to its full height when it opens, and shrinks it back under the
 * trigger when it closes (the host's CSS exit, which ng-primitives waits for, fades the last of it).
 * The rows ride the moving edge like the contents of a drawer: they come out from under the trigger
 * through the list's scroll fade, and go back the same way. While it is open, filtering eases the
 * well to the height of the new rows.
 * The primitives open these panels from a template, so the trigger cannot be read from the
 * overlay's injector; pass it in.
 */
@Directive({
  selector: '[rubyPickFloat]',
  host: { class: 'ruby-float ruby-pick-float', '[attr.data-placement]': 'placement() ?? null' },
})
export class RubyPickFloat {
  readonly trigger = input<HTMLElement | null | undefined>(null, { alias: 'rubyPickFloat' });

  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  /** The well's shape, redrawn when the cut changes: the engine does not watch `--cup`. */
  private readonly shape = contentChild(RubyShape);
  private readonly motion = inject(RubyMotion);
  private readonly overlay = injectOverlay();
  /** Where floating-ui put the well, so the cut goes on the side that faces the trigger. */
  protected readonly placement = this.overlay.finalPlacement;
  private readonly running: Animation[] = [];
  private frame = 0;
  /** The rows are riding the edge of an opening or closing well, so their scroll is not at rest. */
  private riding = false;
  /** The well at full height: how tall it is and where its list was scrolled. */
  private rest = { height: 0, scroll: 0 };
  /** How far the well last reached past the cut, as painted. */
  private reach = 0;

  constructor() {
    const overlay = this.overlay;
    // A joined panel can flip above or below its field. Shifting it sideways to fit the
    // visual viewport would detach the cut-out when the user pans while zoomed in.
    // The combobox input coerces a function to zero. Give floating-ui the live offset directly.
    overlay.updateConfig({
      shift: false,
      offset: PICK_OFFSET,
      additionalMiddleware: [floatPosition()],
    });

    // Reserve the cut before the overlay measures its first position. A chip field can grow later.
    effect((onCleanup) => {
      const trigger = this.trigger();
      if (!trigger) {
        return;
      }
      const tuck: RubyMeasure = () => this.tuck(trigger);
      tuck([]);
      rubySizes.observe(trigger, tuck);
      onCleanup(() => rubySizes.unobserve(trigger, tuck));
    });

    let shown = false;
    let closing = false;
    afterRenderEffect(() => {
      // Read first, so the effect runs again when the well starts to close.
      const isClosing = overlay.isClosing();
      if (!overlay.isPositioned()) {
        return;
      }
      if (!shown) {
        shown = true;
        this.host.setAttribute('data-ruby-in', '');
        if (this.motion.instant()) {
          return;
        }
        this.slide(this.cup(), this.measureRest(), this.motion.ms(RUBY_DURATION.enter));
        return;
      }
      if (isClosing === closing) {
        return;
      }
      closing = isClosing;
      if (this.motion.instant()) {
        return;
      }
      // Closing slides the well back under the trigger; reopening mid-way slides it out again.
      const now = this.height();
      if (isClosing) {
        // Open and still, the well may have changed since it opened (a filtered list).
        if (!this.riding) {
          this.measureRest();
        }
        this.slide(now, this.cup(), this.motion.ms(RUBY_DURATION.move));
      } else {
        // Mid-way the rows ride the edge, so only the height is measured again.
        this.stop();
        this.rest.height = this.height();
        this.slide(now, this.rest.height, this.motion.ms(RUBY_DURATION.enter));
      }
    });

    // New rows reach the observer after Angular renders them and before the browser paints them.
    let rows: MutationObserver | undefined;
    const painted: RubyMeasure = () => {
      this.reach = this.height() - this.cup();
    };
    let watched: HTMLElement | null = null;
    afterNextRender(() => {
      watched = this.surface();
      const track = watched?.querySelector('.ruby-option-track');
      if (watched && track) {
        rubySizes.observe(watched, painted);
        rows = new MutationObserver(() => {
          if (shown && !closing) {
            this.resize();
          }
        });
        rows.observe(track, { childList: true });
      }
    });
    inject(DestroyRef).onDestroy(() => {
      rows?.disconnect();
      if (watched) {
        rubySizes.unobserve(watched, painted);
      }
      this.stop();
    });
  }

  private surface(): HTMLElement | null {
    return this.host.querySelector<HTMLElement>(':scope > .ruby-pick-surface');
  }

  private viewport(): HTMLElement | null {
    return this.host.querySelector<HTMLElement>('.ruby-option-list .ruby-scroll-viewport');
  }

  private tuck(trigger: HTMLElement): void {
    const cs = getComputedStyle(trigger);
    const [, h] = layoutSize(trigger, cs);
    const r = Math.min(nonZeroOr(parseFloat(cs.borderTopLeftRadius), 0), h / 2);
    this.host.style.setProperty('--cup', `${h / 2}px`);
    this.host.style.setProperty('--cup-r', `${r}px`);
    this.shape()?.redraw();
  }

  private cup(): number {
    return nonZeroOr(parseFloat(this.host.style.getPropertyValue('--cup')), 0);
  }

  private height(): number {
    const surface = this.surface();
    return surface ? layoutSize(surface)[1] : 0;
  }

  /** Stops any slide and measures the well at full height. Returns the height. */
  private measureRest(): number {
    this.stop();
    this.rest = { height: this.height(), scroll: this.viewport()?.scrollTop ?? 0 };
    return this.rest.height;
  }

  /** Filtering, or a page of results, changed the rows: eases to their height. */
  private resize(): void {
    const from = this.cup() + this.reach;
    if (this.riding) {
      this.stop();
      this.scrollTo(this.rest.scroll);
    }
    const to = this.measureRest();
    if (!this.motion.instant()) {
      this.grow(from, to, this.motion.ms(RUBY_DURATION.move))?.finished.then(
        () => this.stop(),
        () => {
          /* A cancelled animation has no completion work. */
        },
      );
    }
  }

  private scrollTo(top: number): void {
    const viewport = this.viewport();
    if (viewport) {
      viewport.scrollTop = top;
    }
  }

  private stop(): void {
    cancelAnimations(this.running.splice(0));
    cancelFrame(this.frame);
    this.riding = false;
    this.host.style.height = '';
    this.host.removeAttribute('data-ruby-sliding');
  }

  /**
   * Animates the well's height. The host holds the taller of the two heights meanwhile, so
   * floating-ui never re-places a well that opens upward while it grows. The heights count from the
   * cut, which can deepen on the way: a pick adds a row of chips to the field.
   */
  private grow(from: number, to: number, duration: number): Animation | null {
    const surface = this.surface();
    this.stop();
    if (!surface || !isNonZero(duration) || Math.abs(to - from) < 0.5) {
      return null;
    }
    const cup = this.cup();
    const height = (value: number) => `calc(var(--cup) + ${value - cup}px)`;
    this.host.style.height = height(Math.max(from, to));
    this.host.setAttribute('data-ruby-sliding', '');
    const grow = surface.animate([{ height: height(from) }, { height: height(to) }], {
      duration,
      easing: RUBY_EASE.out,
      fill: 'both',
    });
    this.running.push(grow);
    // The frame timestamp can predate the portal mount. Count only time spent revealing the list.
    if (to > from) {
      grow.startTime = performance.now();
    }
    return grow;
  }

  /** Opens or closes the well, with the rows riding its edge. */
  private slide(from: number, to: number, duration: number): void {
    const grow = this.grow(from, to, duration);
    if (!grow) {
      return;
    }
    this.ride(duration);
    grow.finished.then(
      () => {
        if (to < from) {
          return;
        }
        grow.cancel();
        cancelAnimationFrame(this.frame);
        this.settle();
      },
      () => {
        /* A cancelled animation has no completion work. */
      },
    );
  }

  /**
   * Ends a slide that opened the well: the list goes back to where the primitive scrolled it. The
   * scroll area marks itself scrolling when that scroll lands (next frame, before animation frames
   * run), so the mark is cleared then, and the slide ends a frame later with the scrollbar at rest
   * instead of fading in.
   */
  private settle(): void {
    this.scrollTo(this.rest.scroll);
    this.frame = requestAnimationFrame(() => {
      this.viewport()?.closest('.ruby-scroll-area')?.removeAttribute('data-scrolling');
      this.frame = requestAnimationFrame(() => this.stop());
    });
  }

  /**
   * Keeps the rows on the moving edge each frame. Opening downward the list scrolls by however much
   * of the well is still under the trigger; opening upward the rows already ride the top edge, and
   * holding the scroll keeps the primitive's scroll-into-view on open from pulling them along.
   */
  private ride(duration: number): void {
    const viewport = this.viewport();
    if (!viewport) {
      return;
    }
    this.riding = true;
    const down = !this.host.matches('[data-placement^="top"]');
    const follow = () => {
      const hidden = down ? Math.max(0, this.rest.height - this.height()) : 0;
      viewport.scrollTop = this.rest.scroll + hidden;
      this.frame = requestAnimationFrame(follow);
    };
    follow();
    motionBlur(viewport, duration, ROW_BLUR, 'y');
  }
}
