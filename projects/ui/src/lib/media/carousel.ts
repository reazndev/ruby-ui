import { NgTemplateOutlet } from '@angular/common';
import {
  afterRenderEffect,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  contentChildren,
  Directive,
  ElementRef,
  inject,
  input,
  linkedSignal,
  model,
  numberAttribute,
  signal,
  TemplateRef,
  untracked,
  viewChild,
  viewChildren,
  ViewEncapsulation,
} from '@angular/core';

import { DeckStack } from './carousel-deck';
import { PeekTrack } from './carousel-peek';
import { RubyIconButton } from '../actions/button';
import { RubySlidingNumber } from '../effects/sliding-number';
import { injectRubyDefaults } from '../foundations/config/defaults';
import type { RubyDefaultAutoplayPause } from '../foundations/config/tokens';
import { RubyIndicator } from '../foundations/indicator/indicator';
import { hoverZone } from '../foundations/interactions/hover-zone';
import { RubyMotion } from '../foundations/motion/motion';
import { isNonZero } from '../foundations/numeric';
import { RubyLayer } from '../foundations/shape/layer';
import { RubyShape } from '../foundations/shape/shape';
import { rubyChevronLeft, rubyChevronRight } from '../icons/icons';
import { injectRubyLabels } from '../services/labels';

/**
 * - `peek`: a swipeable row; cards narrower than the row, centred, with the neighbours peeking in,
 *   scaled down and dimmed by their distance from the centre. Dots in a −1 tray with a sliding
 *   +1 thumb. Stops at both ends.
 * - `deck`: a stacked deck of cards; the top card is thrown to the back
 *   and the count rolls. Loops.
 */
export type RubyCarouselLook = 'peek' | 'deck';

/**
 * What pauses autoplay. Keyboard focus inside always pauses it, and Instant motion
 * (`prefers-reduced-motion`) turns it off.
 * - `hover`: the pointer over the carousel pauses it too; it resumes when the pointer leaves.
 * - `focus`: only focus pauses it, so a hero keeps moving under a resting pointer.
 * - `interaction`: like `hover`, and the first press or key inside stops it for good.
 */
export type RubyCarouselAutoplayPause = RubyDefaultAutoplayPause;

/** What a `rubyCarouselIndicator` template gets. */
export interface RubyCarouselIndicatorContext {
  /** The active slide. */
  readonly $implicit: number;
  readonly count: number;
  /** Moves to a slide, in the direction of travel. */
  readonly go: (index: number) => void;
}

/** What a `rubyCarouselControls` template gets. */
export interface RubyCarouselControlsContext extends RubyCarouselIndicatorContext {
  readonly previous: () => void;
  readonly next: () => void;
  /** False at the first slide of a carousel that does not loop. */
  readonly canGoPrevious: boolean;
  /** False at the last slide of a carousel that does not loop. */
  readonly canGoNext: boolean;
}

/** Replaces the dots (`peek`) or the count (`deck`) between the buttons. */
@Directive({ selector: 'ng-template[rubyCarouselIndicator]' })
export class RubyCarouselIndicator {
  static ngTemplateContextGuard(
    _dir: RubyCarouselIndicator,
    _context: unknown,
  ): _context is RubyCarouselIndicatorContext {
    return true;
  }
  readonly template = inject<TemplateRef<RubyCarouselIndicatorContext>>(TemplateRef);
}

/** Replaces the whole bar under the slides: buttons and indicator. */
@Directive({ selector: 'ng-template[rubyCarouselControls]' })
export class RubyCarouselControls {
  static ngTemplateContextGuard(
    _dir: RubyCarouselControls,
    _context: unknown,
  ): _context is RubyCarouselControlsContext {
    return true;
  }
  readonly template = inject<TemplateRef<RubyCarouselControlsContext>>(TemplateRef);
}

/** One slide. Put it directly inside `ruby-carousel`. */
@Directive({
  selector: '[rubySlide]',
  host: {
    class: 'ruby-slide',
    '[attr.role]': "action ? null : 'group'",
    '[attr.aria-roledescription]': "action ? null : 'slide'",
  },
})
export class RubySlide {
  readonly el: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  readonly action = this.el.matches('button, a');
}

/** What a look's motion engine gets from the carousel. */
export interface CarouselHost {
  /** The element the slides sit in. */
  readonly stage: HTMLElement;
  readonly motion: RubyMotion;
  slides(): readonly RubySlide[];
  index(): number;
  loops(): boolean;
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

const ENGINES: Record<RubyCarouselLook, new (host: CarouselHost) => CarouselEngine> = {
  peek: PeekTrack,
  deck: DeckStack,
};

/**
 * A carousel of slides. Arrow keys, Home and End move by one slide, and the buttons and the
 * position indicator move in the direction of travel. The look decides how slides travel: a
 * scrolling row (`peek`, touch scrolls natively with snap and momentum, a mouse drags with a coast,
 * slides blur while they travel fast) or a deck of cards (`deck`, drag or swipe the top card away).
 *
 *   <ruby-carousel label="Projects" [(index)]="i">
 *     <ruby-image rubySlide src="…" alt="…" />
 *     …
 *   </ruby-carousel>
 *   <ruby-carousel look="deck" label="Covers">…</ruby-carousel>
 *
 * `ng-template[rubyCarouselIndicator]` replaces the dots or count, `ng-template[rubyCarouselControls]`
 * the whole bar.
 */
@Component({
  selector: 'ruby-carousel',
  imports: [
    NgTemplateOutlet,
    RubyIconButton,
    RubySlidingNumber,
    RubyShape,
    RubyLayer,
    RubyIndicator,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'ruby-carousel',
    role: 'region',
    'aria-roledescription': 'carousel',
    '[attr.aria-label]': 'label()',
    '[attr.data-look]': 'look()',
    '(pointerenter)': 'hovered.set(true)',
    '(pointerleave)': 'hovered.set(false)',
    '(focusin)': 'focused.set(true)',
    '(focusout)': 'focused.set(false)',
    '(pointerdown)': 'interacted.set(true)',
    '(keydown)': 'interacted.set(true)',
  },
  template: `
    <div class="ruby-carousel-viewport">
      <div
        #stage
        class="ruby-carousel-track"
        tabindex="0"
        aria-live="polite"
        (keydown)="onKey($event)"
        (dragstart)="$event.preventDefault()"
      >
        <ng-content />
      </div>
    </div>
    @if (controlsTemplate(); as controls) {
      <ng-container
        [ngTemplateOutlet]="controls.template"
        [ngTemplateOutletContext]="controlsContext()"
      />
    } @else {
      <div class="ruby-carousel-bar">
        <button
          rubyIconButton
          class="ruby-carousel-prev"
          round
          size="sm"
          variant="float"
          [icon]="prevIcon"
          [aria-label]="labels.previousSlide"
          [disabled]="!loops() && index() <= 0 ? 'soft' : false"
          (click)="go(index() - 1)"
        ></button>
        @if (indicatorTemplate(); as indicator) {
          <ng-container
            [ngTemplateOutlet]="indicator.template"
            [ngTemplateOutletContext]="controlsContext()"
          />
        } @else if (look() === 'peek') {
          <div
            #dots
            class="ruby-carousel-dots"
            rubyShape
            rubyLayer="-1"
          >
            <span
              class="ruby-carousel-thumb"
              rubyShape
              rubyLayer="1"
              rubyPaint="control"
              [rubyIndicator]="activeDot()"
            ></span>
            @for (s of slides(); track s; let i = $index) {
              <button
                #dot
                type="button"
                class="ruby-carousel-dot"
                [attr.aria-label]="labels.slide(i + 1)"
                [attr.aria-current]="i === index() || null"
                [attr.data-active]="i === index() || null"
                (click)="go(i)"
              ></button>
            }
          </div>
        } @else {
          <span class="ruby-carousel-count"
            ><ruby-sliding-number
              centered
              [value]="index() + 1"
            /><span>/ {{ slides().length }}</span></span
          >
        }
        <button
          rubyIconButton
          class="ruby-carousel-next"
          round
          size="sm"
          variant="float"
          [icon]="nextIcon"
          [aria-label]="labels.nextSlide"
          [disabled]="!loops() && index() >= slides().length - 1 ? 'soft' : false"
          (click)="go(index() + 1)"
        ></button>
      </div>
    }
  `,
  styleUrl: './carousel.scss',
})
export class RubyCarousel {
  protected readonly labels = injectRubyLabels();
  readonly look = input<RubyCarouselLook>('peek');
  /** Accessible name of the carousel. */
  readonly label = input.required<string>();
  /** The active slide. */
  readonly index = model(0);
  readonly loop = input<boolean | undefined, unknown>(undefined, {
    transform: booleanAttribute,
  });
  /** Milliseconds between advances. Zero disables automatic movement. */
  readonly autoplay = input(injectRubyDefaults('carousel').autoplay ?? 0, {
    transform: numberAttribute,
  });
  /** What pauses autoplay; see `RubyCarouselAutoplayPause`. */
  readonly autoplayPause = input<RubyCarouselAutoplayPause>(
    injectRubyDefaults('carousel').autoplayPause ?? 'hover',
  );
  protected readonly hovered = signal(false);
  protected readonly focused = signal(false);
  /** A press or key inside; under `interaction` it stops autoplay until the delay changes. */
  protected readonly interacted = linkedSignal({
    source: this.autoplay,
    computation: () => false,
  });
  protected readonly indicatorTemplate = contentChild(RubyCarouselIndicator);
  protected readonly controlsTemplate = contentChild(RubyCarouselControls);

  protected readonly prevIcon = rubyChevronLeft;
  protected readonly nextIcon = rubyChevronRight;
  protected readonly slides = contentChildren(RubySlide);
  /** The deck goes round; the row stops at its ends. */
  protected readonly loops = computed(() => this.loop() ?? this.look() === 'deck');
  protected readonly controlsContext = computed<RubyCarouselControlsContext>(() => {
    const [i, count, loops] = [this.index(), this.slides().length, this.loops()];
    return {
      $implicit: i,
      count,
      go: (to) => this.go(to),
      previous: () => this.go(this.index() - 1),
      next: () => this.go(this.index() + 1),
      canGoPrevious: loops || i > 0,
      canGoNext: loops || i < count - 1,
    };
  });
  private readonly dotEls = viewChildren<ElementRef<HTMLElement>>('dot');
  protected readonly activeDot = computed(() => this.dotEls()[this.index()]?.nativeElement ?? null);
  private readonly dots = viewChild<ElementRef<HTMLElement>>('dots');
  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('stage');
  private readonly motion = inject(RubyMotion);
  private engine: CarouselEngine | null = null;

  constructor() {
    const host: CarouselHost = {
      stage: null!,
      motion: this.motion,
      slides: () => this.slides(),
      index: () => this.index(),
      loops: () => this.loops(),
      settle: (i) => this.index.set(i),
    };
    afterRenderEffect((onCleanup) => {
      const Engine = ENGINES[this.look()];
      const engine = untracked(() => new Engine({ ...host, stage: this.stage().nativeElement }));
      this.engine = engine;
      onCleanup(() => engine.destroy());
    });
    afterRenderEffect(() => {
      this.look();
      const slides = this.slides();
      const raw = this.index();
      const i = Number.isInteger(raw) ? Math.max(0, Math.min(slides.length - 1, raw)) : 0;
      if (slides.length > 0 && i !== raw) {
        this.index.set(i);
      }
      slides.forEach((s, n) => {
        if (!s.action) {
          s.el.setAttribute('aria-label', this.labels.slidePosition(n + 1, slides.length));
        }
        s.el.toggleAttribute('data-active', n === i);
      });
      untracked(() => this.engine?.sync(i));
    });
    afterRenderEffect((onCleanup) => {
      const delay = this.autoplay();
      const i = this.index();
      const pause = this.autoplayPause();
      if (
        !Number.isFinite(delay) ||
        delay <= 0 ||
        this.motion.instant() ||
        this.focused() ||
        (pause !== 'focus' && this.hovered()) ||
        (pause === 'interaction' && this.interacted())
      ) {
        return;
      }
      if (this.slides().length < 2 || (!this.loops() && i === this.slides().length - 1)) {
        return;
      }
      const timer = setTimeout(() => this.go(i + 1), delay);
      onCleanup(() => clearTimeout(timer));
    });
    afterRenderEffect((onCleanup) => {
      const dots = this.dots()?.nativeElement;
      if (!dots) {
        return;
      }
      const zone = hoverZone(dots, '.ruby-carousel-dot');
      onCleanup(() => zone.destroy());
    });
  }

  /** Moves to slide `i`: clamped for `peek`, round the deck for `deck`. */
  go(i: number): void {
    const n = this.slides().length;
    if (!isNonZero(n)) {
      return;
    }
    const from = this.index();
    if (!Number.isInteger(i)) {
      return;
    }
    const to = this.loops() ? ((i % n) + n) % n : Math.max(0, Math.min(n - 1, i));
    if (to === from) {
      return;
    }
    if (this.engine) {
      this.engine.go(to, i > from ? 1 : -1);
    } else {
      this.index.set(to);
    }
  }

  protected onKey(event: KeyboardEvent): void {
    const step = this.stage().nativeElement.matches(':dir(rtl)') ? -1 : 1;
    const keys: Record<string, number> = {
      ArrowLeft: this.index() - step,
      ArrowRight: this.index() + step,
      Home: 0,
      End: this.slides().length - 1,
    };
    if (!(event.key in keys)) {
      return;
    }
    event.preventDefault();
    this.go(keys[event.key]);
  }
}

export const RubyCarouselImports = [
  RubyCarousel,
  RubySlide,
  RubyCarouselIndicator,
  RubyCarouselControls,
] as const;
