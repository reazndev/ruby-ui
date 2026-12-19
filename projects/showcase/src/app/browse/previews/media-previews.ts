import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import {
  rubyBox,
  RubyIcon,
  rubyLayers,
  rubyPalette,
  rubySparkles,
  rubyType,
  rubyZap,
} from '@reazndev/ruby-ui/icons';
import {
  RubyAfter,
  RubyBefore,
  RubyCarousel,
  RubyCompare,
  RubyImage,
  RubyLightbox,
  RubyLightboxGroup,
  RubyMarquee,
  RubySlide,
  RubyVideo,
} from '@reazndev/ruby-ui/media';
import {
  RubyExpandGallery,
  type RubyGalleryItem,
  RubySlideOutPlayer,
} from '@reazndev/ruby-ui/signature';
import { previewLoop, PreviewState } from '@showcase/browse/preview';
import { COVERS } from '@showcase/pages/media-shared/media';

import { FIT } from './fit';

/** The wide strip moves along the gallery as if the pointer swept across it. */
@Component({
  selector: 'sc-gallery-preview',
  imports: [RubyExpandGallery],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ruby-expand-gallery
    orientation="horizontal"
    [items]="items"
    [(active)]="active"
  />`,
  styles:
    ':host { position: absolute; inset: 14px; } ruby-expand-gallery { --gallery-h: 100%; height: 100%; }',
})
export class GalleryPreview {
  protected readonly items: RubyGalleryItem[] = COVERS.slice(0, 5);
  protected readonly active = signal(0);

  constructor() {
    previewLoop([0, 2, 4, 1].map((i) => () => this.active.set(i)));
  }
}

const LENGTH = 214;
const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/** Play slides the bar out from under the button; the time runs, then pause draws it back in. */
@Component({
  selector: 'sc-player-preview',
  imports: [RubySlideOutPlayer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ruby-slide-out-player
    [(playing)]="playing"
    [progress]="seconds() / length"
    [time]="time()"
  />`,
  styles:
    ':host { display: flex; justify-content: center; width: 100%; } ruby-slide-out-player { --bar: 140px; }',
})
export class PlayerPreview {
  protected readonly length = LENGTH;
  protected readonly playing = signal(false);
  protected readonly seconds = signal(84);
  protected readonly time = computed(() => clock(this.seconds()));

  constructor() {
    const state = inject(PreviewState);
    effect((cleanup) => {
      if (!this.playing() || !state.visible()) {
        return;
      }
      const timer = setInterval(() => this.seconds.update((s) => (s + 1) % LENGTH), 1000);
      cleanup(() => clearInterval(timer));
    });
  }
}

/** Each photo loads: the empty field sweeps with light, then the photo settles in. */
@Component({
  selector: 'sc-image-preview',
  imports: [RubyImage],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ruby-image
    [src]="src()"
    alt=""
    ratio="3/2"
    [lazy]="false"
  />`,
  styles: ':host { width: min(100%, 220px); }',
})
export class ImagePreview {
  private readonly photos = ['sig/cover-3.jpg', 'media/wide-1.jpg', 'media/hills-after.jpg'];
  protected readonly src = signal(this.photos[0]);

  constructor() {
    previewLoop(
      this.photos.flatMap((_, i) => [
        () => {
          this.src.set('');
          return 1300;
        },
        () => this.src.set(this.photos[(i + 1) % this.photos.length]),
      ]),
    );
  }
}

/** The peek row travels from cover to cover; the thumb slides along the dots. */
@Component({
  selector: 'sc-carousel-preview',
  imports: [RubyCarousel, RubyImage, RubySlide],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-carousel
      class="fit"
      label="Covers"
      [(index)]="index"
    >
      @for (c of covers; track c.src) {
        <ruby-image
          rubySlide
          [src]="c.src"
          [alt]="c.alt"
          ratio="4/5"
          [lazy]="false"
        />
      }
    </ruby-carousel>
  `,
  styles: [
    FIT,
    `
      ruby-carousel {
        width: 100%;
      }
      :host ::ng-deep .ruby-carousel[data-look='peek'] .ruby-carousel-track {
        --slide-w: 104px;
        --slide-gap: 10px;
      }
      ruby-image {
        --r-card: 14px;
      }
    `,
  ],
})
export class CarouselPreview {
  protected readonly covers = COVERS;
  protected readonly index = signal(1);

  constructor() {
    previewLoop([1, 2, 3, 2, 0].map((i) => () => this.index.set(i)));
  }
}

@Component({
  selector: 'sc-lightbox-preview',
  imports: [RubyImage, RubyLightbox, RubyLightboxGroup],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="thumbs"
      rubyLightboxGroup
    >
      @for (c of covers; track c.src) {
        <button
          rubyLightbox
          [attr.aria-label]="'Open ' + c.alt"
        >
          <ruby-image
            [src]="c.src"
            [alt]="c.alt"
            ratio="4/5"
            [lazy]="false"
          />
        </button>
      }
    </div>
  `,
  styles: `
    .thumbs {
      display: grid;
      grid-template-columns: repeat(3, 64px);
      gap: 8px;
      --r-card: 12px;
    }
    button {
      padding: 0;
      border: 0;
      background: none;
      border-radius: var(--r-card);
      cursor: zoom-in;
    }
    button:focus-visible ruby-image ::ng-deep [data-shape] {
      --s-focus: 1;
    }
  `,
})
export class LightboxPreview {
  protected readonly covers = COVERS.slice(0, 3);
}

/** The split glides to each new position; both tiles stay notched around the handle. */
@Component({
  selector: 'sc-compare-preview',
  imports: [RubyCompare, RubyBefore, RubyAfter],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-compare
      label="Colour grade"
      [(value)]="split"
    >
      <img
        rubyBefore
        src="media/lake-before.jpg"
        alt="Before: flat grey"
      />
      <img
        rubyAfter
        src="media/lake-after.jpg"
        alt="After: graded"
      />
    </ruby-compare>
  `,
  styles: `
    :host {
      width: min(100%, 240px);
    }
  `,
})
export class ComparePreview {
  protected readonly split = signal(40);

  constructor() {
    previewLoop([40, 72, 22, 55].map((v) => () => this.split.set(v)));
  }
}

const LOGOS = [
  { icon: rubyBox, word: 'Shapes' },
  { icon: rubyZap, word: 'Motion' },
  { icon: rubyLayers, word: 'Layers' },
  { icon: rubyPalette, word: 'Tokens' },
  { icon: rubyType, word: 'Figtree' },
  { icon: rubySparkles, word: 'Effects' },
];

/** A logo strip and a rail of cards loop in opposite directions; both stop while the card is away. */
@Component({
  selector: 'sc-marquee-preview',
  imports: [RubyMarquee, RubyIcon, RubyImage],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ruby-marquee speed="36">
      @for (l of logos; track l.word) {
        <span class="logo"><ruby-icon [icon]="l.icon" />{{ l.word }}</span>
      }
    </ruby-marquee>
    <ruby-marquee
      look="rail"
      speed="28"
      reverse
    >
      @for (c of covers; track c.src) {
        <ruby-image
          class="card"
          [lazy]="false"
          [src]="c.src"
          [alt]="c.alt"
          ratio="4/3"
        />
      }
    </ruby-marquee>
  `,
  styles: `
    :host {
      display: grid;
      gap: 14px;
      width: 100%;
    }
    .logo {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-size: 15px;
      font-weight: 650;
      color: var(--fg-3);
      white-space: nowrap;
    }
    .logo ruby-icon {
      font-size: 18px;
    }
    .card {
      width: 104px;
      --r-card: 12px;
    }
  `,
})
export class MarqueePreview {
  protected readonly logos = LOGOS;
  protected readonly covers = COVERS;

  constructor() {
    const host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const state = inject(PreviewState);
    // The marquee loops on its own; pause its loops while the card is off screen or at Instant.
    effect(() => {
      const playing = state.playing();
      host.getAnimations({ subtree: true }).forEach((a) => (playing ? a.play() : a.pause()));
    });
  }
}

/** The floating pill plays and pauses the clip; the video holds still while the card is away. */
@Component({
  selector: 'sc-video-preview',
  imports: [RubyVideo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ruby-video
    src="media/fog-loop.webm"
    poster="media/wide-1.jpg"
    label="Peaks in drifting fog"
    ratio="16/10"
  />`,
  styles: `
    :host {
      width: min(100%, 260px);
      container-type: inline-size;
    }
    @container (max-width: 255px) {
      :host ::ng-deep .ruby-video-time > span {
        display: none;
      }
      :host ::ng-deep .ruby-video-scrub {
        min-width: 0;
      }
    }
  `,
})
export class VideoPreview {
  private readonly video = viewChild.required(RubyVideo);
  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  constructor() {
    const set = (play: boolean) => () => {
      if (this.video().playing() !== play) {
        this.video().toggle();
      }
      return play ? 3600 : undefined;
    };
    previewLoop([set(false), set(true)]);
    const state = inject(PreviewState);
    effect(() => {
      if (!state.visible()) {
        this.host.querySelector('video')?.pause();
      }
    });
  }
}
