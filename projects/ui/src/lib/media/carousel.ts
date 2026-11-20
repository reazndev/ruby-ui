import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  ViewEncapsulation,
  afterNextRender,
  afterRenderEffect,
  computed,
  contentChildren,
  inject,
  input,
  model,
  untracked,
  viewChild,
  viewChildren,
} from '@angular/core';
import { RuIconButton } from '../actions/button';
import { RuDotBar } from '../dot-matrix/dot-progress';
import { RU_DURATION, RU_EASE, RuMotion } from '../foundations/motion/motion';
import { RuIndicator } from '../foundations/indicator/indicator';
import { hoverZone } from '../foundations/interactions/hover-zone';
import { RuLayer } from '../foundations/shape/layer';
import { RuShape } from '../foundations/shape/shape';
import { ShapeKind, rectShape } from '../foundations/shape/kinds';
import { cubicBezierEasing } from '../icons/easing';
import { ruChevronLeft, ruChevronRight } from '../icons/icons';
import { RuShapeClip } from '../signature/shape-clip/shape-clip';
import { liveBlur } from './live-blur';

/**
 * - `peek`: cards narrower than the row, centred, with the neighbours peeking in, scaled down and
 *   dimmed by their distance from the centre. Dots in a −2 tray with a sliding +1 thumb.
 * - `bleed`: one slide fills a G2-clipped frame edge to edge; a dot-matrix bar shows progress.
 */
export type RuCarouselVariant = 'peek' | 'bleed';

/** One slide. Put it directly inside `ru-carousel` or `ru-deck`. */
@Directive({
  selector: '[ruSlide]',
  host: { class: 'ru-slide', role: 'group', 'aria-roledescription': 'slide' },
})
export class RuSlide {
  readonly el: HTMLElement = inject(ElementRef).nativeElement;
}

/** Marks slides with their position for screen readers and styles. Shared with the deck. */
export function labelSlides(slides: readonly RuSlide[], active: number): void {
  slides.forEach((s, i) => {
    s.el.setAttribute('aria-label', `${i + 1} of ${slides.length}`);
    s.el.toggleAttribute('data-active', i === active);
  });
}

const easeIo = cubicBezierEasing(RU_EASE.io);
const easeOut = cubicBezierEasing(RU_EASE.out);
const noSurface: ShapeKind = () => null;
/** How far (ms) a released drag coasts on its velocity before it snaps. */
const COAST = 170;

/**
 * A swipeable row of slides. Touch scrolls natively with snap and momentum; a mouse can drag with
 * a coast on release; arrow keys, Home and End move by one slide. Slides blur along the row while
 * they travel fast, and the buttons and dots move in the direction of travel.
 *
 *   <ru-carousel variant="peek" label="Projects" [(index)]="i">
 *     <ru-image ruSlide src="…" alt="…" />
 *     …
 *   </ru-carousel>
 */
@Component({
  selector: 'ru-carousel',
  imports: [RuIconButton, RuShape, RuShapeClip, RuLayer, RuIndicator, RuDotBar],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'ru-carousel',
    role: 'region',
    'aria-roledescription': 'carousel',
    '[attr.aria-label]': 'label()',
    '[attr.data-variant]': 'variant()',
  },
  template: `
    <div class="ru-carousel-viewport" [ruShape]="frameKind()" [ruLayer]="variant() === 'bleed' ? -1 : 0">
      <div
        #track
        class="ru-carousel-track"
        ruShapeClip
        tabindex="0"
        aria-live="polite"
        (scroll)="onScroll()"
        (keydown)="onKey($event)"
        (pointerdown)="onPointerDown($event)"
        (dragstart)="$event.preventDefault()"
      >
        <ng-content />
      </div>
    </div>
    <div class="ru-carousel-bar">
      <button
        ruIconButton
        round
        size="sm"
        variant="secondary"
        class="ru-carousel-prev"
        [icon]="prevIcon"
        aria-label="Previous slide"
        [disabled]="index() <= 0"
        (click)="go(index() - 1)"
      ></button>
      @if (variant() === 'peek') {
        <div #dots class="ru-carousel-dots" ruShape ruLayer="-2">
          <span class="ru-carousel-thumb" ruShape ruLayer="1" ruPaint="control" [ruIndicator]="activeDot()"></span>
          @for (s of slides(); track s; let i = $index) {
            <button
              #dot
              type="button"
              class="ru-carousel-dot"
              [attr.aria-label]="'Slide ' + (i + 1)"
              [attr.aria-current]="i === index() || null"
              [attr.data-active]="i === index() || null"
              (click)="go(i)"
            ></button>
          }
        </div>
      } @else {
        <ru-dot-bar class="ru-carousel-progress" label="Slide" [value]="index() + 1" [max]="slides().length" [cols]="slides().length * 5" rows="1" dot="5" />
      }
      <button
        ruIconButton
        round
        size="sm"
        variant="secondary"
        class="ru-carousel-next"
        [icon]="nextIcon"
        aria-label="Next slide"
        [disabled]="index() >= slides().length - 1"
        (click)="go(index() + 1)"
      ></button>
    </div>
  `,
  styleUrl: './carousel.scss',
})
export class RuCarousel {
  readonly variant = input<RuCarouselVariant>('peek');
  /** Accessible name of the carousel. */
  readonly label = input.required<string>();
  /** The active slide. */
  readonly index = model(0);

  protected readonly prevIcon = ruChevronLeft;
  protected readonly nextIcon = ruChevronRight;
  protected readonly slides = contentChildren(RuSlide);
  protected readonly frameKind = computed<ShapeKind>(() => (this.variant() === 'bleed' ? rectShape : noSurface));
  private readonly dotEls = viewChildren<ElementRef<HTMLElement>>('dot');
  protected readonly activeDot = computed(() => this.dotEls()[this.index()]?.nativeElement ?? null);
  private readonly dots = viewChild<ElementRef<HTMLElement>>('dots');
  private readonly trackRef = viewChild.required<ElementRef<HTMLElement>>('track');
  private readonly motion = inject(RuMotion);
  private readonly destroyRef = inject(DestroyRef);

  /** The index the scroll position belongs to, so outside writes to `index` can be told apart. */
  private shown = -1;
  private tween = 0;
  private frame = 0;
  private lastX = 0;
  private lastT = 0;
  private velocity = 0;
  private blur: ReturnType<typeof liveBlur> | null = null;

  constructor() {
    afterNextRender(() => {
      const track = this.trackRef().nativeElement;
      this.blur = liveBlur(track);
      this.lastX = track.scrollLeft;
      this.shown = this.index();
      track.scrollLeft = this.snapLeft(this.index());
      this.update();
      this.destroyRef.onDestroy(() => {
        cancelAnimationFrame(this.tween);
        cancelAnimationFrame(this.frame);
        this.blur?.destroy();
      });
    });
    afterRenderEffect(() => {
      const dots = this.dots()?.nativeElement;
      if (!dots) return;
      const zone = hoverZone(dots, '.ru-carousel-dot');
      return () => zone.destroy();
    });
    afterRenderEffect(() => {
      const i = this.index();
      labelSlides(this.slides(), i);
      // Written from outside (two-way binding): scroll there.
      if (i !== this.shown && this.shown >= 0) untracked(() => this.go(i));
    });
  }

  /** Moves to slide `i` (clamped), easing in and out at the global speed. */
  go(i: number): void {
    const n = this.slides().length;
    if (!n) return;
    const target = Math.max(0, Math.min(n - 1, i));
    this.shown = target;
    this.index.set(target);
    const distance = Math.abs(target - this.nearest(this.trackRef().nativeElement.scrollLeft));
    this.scrollTo(this.snapLeft(target), this.motion.ms(RU_DURATION.move * (1.3 + 0.2 * Math.min(3, distance))), easeIo);
  }

  protected onKey(event: KeyboardEvent): void {
    const keys: Record<string, number> = { ArrowLeft: this.index() - 1, ArrowRight: this.index() + 1, Home: 0, End: this.slides().length - 1 };
    if (!(event.key in keys)) return;
    event.preventDefault();
    this.go(keys[event.key]);
  }

  /** Mouse drag; touch and pens scroll natively. */
  protected onPointerDown(event: PointerEvent): void {
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    const track = this.trackRef().nativeElement;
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
      track.removeAttribute('data-dragging');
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
      target = Math.max(0, Math.min(this.slides().length - 1, target));
      this.shown = target;
      this.index.set(target);
      this.scrollTo(this.snapLeft(target), this.motion.ms(RU_DURATION.enter * 1.2), easeOut);
    };
    track.addEventListener('pointermove', move);
    track.addEventListener('pointerup', up);
    track.addEventListener('pointercancel', up);
  }

  protected onScroll(): void {
    if (!this.frame) this.frame = requestAnimationFrame((t) => this.tick(t));
  }

  /** One frame of scroll bookkeeping: velocity, blur, the peek scale and the live index. */
  private tick(now: number): void {
    this.frame = 0;
    const track = this.trackRef().nativeElement;
    const x = track.scrollLeft;
    const dt = Math.max(1, now - this.lastT);
    this.velocity = this.lastT ? (x - this.lastX) / dt : 0;
    this.lastX = x;
    this.lastT = now;
    this.update();
    if (!this.tween && !track.hasAttribute('data-dragging')) {
      const i = this.nearest(x);
      if (i !== this.index()) {
        this.shown = i;
        this.index.set(i);
      }
    }
    // Keep ticking until the row is still, so the blur clears.
    if (Math.abs(this.velocity) > 0.01) this.frame = requestAnimationFrame((t) => this.tick(t));
    else this.lastT = 0;
  }

  private update(): void {
    const track = this.trackRef().nativeElement;
    this.blur?.set(this.motion.instant() ? 0 : Math.abs(this.velocity) * 0.9);
    if (this.variant() !== 'peek') return;
    const x = track.scrollLeft;
    this.slides().forEach((s, i) => {
      const step = s.el.offsetWidth || 1;
      s.el.style.setProperty('--peek', `${Math.min(1, Math.abs(x - this.snapLeft(i)) / step).toFixed(3)}`);
    });
  }

  /** The scroll position where slide `i` rests: centred for `peek`, at the start for `bleed`. */
  private snapLeft(i: number): number {
    const track = this.trackRef().nativeElement;
    const slide = this.slides()[i]?.el;
    if (!slide) return 0;
    const max = track.scrollWidth - track.clientWidth;
    const left =
      this.variant() === 'peek'
        ? slide.offsetLeft + slide.offsetWidth / 2 - track.clientWidth / 2
        : slide.offsetLeft - (parseFloat(getComputedStyle(track).scrollPaddingLeft) || 0);
    return Math.max(0, Math.min(max, left));
  }

  private nearest(x: number): number {
    return this.slides().reduce((best, _, i) => (Math.abs(this.snapLeft(i) - x) < Math.abs(this.snapLeft(best) - x) ? i : best), 0);
  }

  /** Tweens scrollLeft with snapping paused; at Instant it jumps. */
  private scrollTo(left: number, duration: number, ease: (t: number) => number): void {
    const track = this.trackRef().nativeElement;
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
