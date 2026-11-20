import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ElementRef,
  ViewEncapsulation,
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
import { RuSlidingNumber } from '../effects/sliding-number';
import { RuMotion } from '../foundations/motion/motion';
import { RuIndicator } from '../foundations/indicator/indicator';
import { hoverZone } from '../foundations/interactions/hover-zone';
import { RuLayer } from '../foundations/shape/layer';
import { RuShape } from '../foundations/shape/shape';
import { ruChevronLeft, ruChevronRight } from '../icons/icons';
import { DeckStack } from './carousel-deck';
import { PeekTrack } from './carousel-peek';

/**
 * - `peek`: a swipeable row; cards narrower than the row, centred, with the neighbours peeking in,
 *   scaled down and dimmed by their distance from the centre. Dots in a −2 tray with a sliding
 *   +1 thumb. Stops at both ends.
 * - `deck`: a stacked deck of cards that fans out on hover; the top card is thrown to the back
 *   and the count rolls. Loops.
 */
export type RuCarouselLook = 'peek' | 'deck';

/** One slide. Put it directly inside `ru-carousel`. */
@Directive({
  selector: '[ruSlide]',
  host: { class: 'ru-slide', role: 'group', 'aria-roledescription': 'slide' },
})
export class RuSlide {
  readonly el: HTMLElement = inject(ElementRef).nativeElement;
}

/** What a look's motion engine gets from the carousel. */
export interface CarouselHost {
  /** The element the slides sit in. */
  readonly stage: HTMLElement;
  readonly motion: RuMotion;
  slides(): readonly RuSlide[];
  index(): number;
  /** Records a new active slide; the engine has already started moving to it. */
  settle(index: number): void;
}

/** A look's motion: how the slides travel, and how pointers move them. */
export interface CarouselEngine {
  /** Moves to slide `to`, travelling in `dir`. */
  go(to: number, dir: 1 | -1): void;
  /** Runs after each render with the active slide, also when it was set from outside. */
  sync(index: number): void;
  destroy(): void;
}

const ENGINES: Record<RuCarouselLook, new (host: CarouselHost) => CarouselEngine> = { peek: PeekTrack, deck: DeckStack };

/**
 * A carousel of slides. Arrow keys, Home and End move by one slide, and the buttons and the
 * position indicator move in the direction of travel. The look decides how slides travel: a
 * scrolling row (`peek`, touch scrolls natively with snap and momentum, a mouse drags with a coast,
 * slides blur while they travel fast) or a deck of cards (`deck`, drag or swipe the top card away).
 *
 *   <ru-carousel label="Projects" [(index)]="i">
 *     <ru-image ruSlide src="…" alt="…" />
 *     …
 *   </ru-carousel>
 *   <ru-carousel look="deck" label="Covers">…</ru-carousel>
 */
@Component({
  selector: 'ru-carousel',
  imports: [RuIconButton, RuSlidingNumber, RuShape, RuLayer, RuIndicator],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'ru-carousel',
    role: 'region',
    'aria-roledescription': 'carousel',
    '[attr.aria-label]': 'label()',
    '[attr.data-look]': 'look()',
  },
  template: `
    <div class="ru-carousel-viewport">
      <div #stage class="ru-carousel-track" tabindex="0" aria-live="polite" (keydown)="onKey($event)" (dragstart)="$event.preventDefault()">
        <ng-content />
      </div>
    </div>
    <div class="ru-carousel-bar">
      <button
        ruIconButton
        round
        size="sm"
        variant="secondary"
        [icon]="prevIcon"
        aria-label="Previous slide"
        [disabled]="!loops() && index() <= 0"
        (click)="go(index() - 1)"
      ></button>
      @if (look() === 'peek') {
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
        <span class="ru-carousel-count"><ru-sliding-number [value]="index() + 1" /><span>/ {{ slides().length }}</span></span>
      }
      <button
        ruIconButton
        round
        size="sm"
        variant="secondary"
        [icon]="nextIcon"
        aria-label="Next slide"
        [disabled]="!loops() && index() >= slides().length - 1"
        (click)="go(index() + 1)"
      ></button>
    </div>
  `,
  styleUrl: './carousel.scss',
})
export class RuCarousel {
  readonly look = input<RuCarouselLook>('peek');
  /** Accessible name of the carousel. */
  readonly label = input.required<string>();
  /** The active slide. */
  readonly index = model(0);

  protected readonly prevIcon = ruChevronLeft;
  protected readonly nextIcon = ruChevronRight;
  protected readonly slides = contentChildren(RuSlide);
  /** The deck goes round; the row stops at its ends. */
  protected readonly loops = computed(() => this.look() === 'deck');
  private readonly dotEls = viewChildren<ElementRef<HTMLElement>>('dot');
  protected readonly activeDot = computed(() => this.dotEls()[this.index()]?.nativeElement ?? null);
  private readonly dots = viewChild<ElementRef<HTMLElement>>('dots');
  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('stage');
  private readonly motion = inject(RuMotion);
  private engine: CarouselEngine | null = null;

  constructor() {
    const host: CarouselHost = {
      stage: null!,
      motion: this.motion,
      slides: () => this.slides(),
      index: () => this.index(),
      settle: (i) => this.index.set(i),
    };
    afterRenderEffect((onCleanup) => {
      const Engine = ENGINES[this.look()];
      const engine = untracked(() => new Engine({ ...host, stage: this.stage().nativeElement }));
      this.engine = engine;
      onCleanup(() => engine.destroy());
    });
    afterRenderEffect(() => {
      const i = this.index();
      const slides = this.slides();
      slides.forEach((s, n) => {
        s.el.setAttribute('aria-label', `${n + 1} of ${slides.length}`);
        s.el.toggleAttribute('data-active', n === i);
      });
      untracked(() => this.engine?.sync(i));
    });
    afterRenderEffect((onCleanup) => {
      const dots = this.dots()?.nativeElement;
      if (!dots) return;
      const zone = hoverZone(dots, '.ru-carousel-dot');
      onCleanup(() => zone.destroy());
    });
  }

  /** Moves to slide `i`: clamped for `peek`, round the deck for `deck`. */
  go(i: number): void {
    const n = this.slides().length;
    if (!n) return;
    const from = this.index();
    const to = this.loops() ? (i + n) % n : Math.max(0, Math.min(n - 1, i));
    if (to === from) return;
    if (this.engine) this.engine.go(to, i > from ? 1 : -1);
    else this.index.set(to);
  }

  protected onKey(event: KeyboardEvent): void {
    const keys: Record<string, number> = { ArrowLeft: this.index() - 1, ArrowRight: this.index() + 1, Home: 0, End: this.slides().length - 1 };
    if (!(event.key in keys)) return;
    event.preventDefault();
    this.go(keys[event.key]);
  }
}
