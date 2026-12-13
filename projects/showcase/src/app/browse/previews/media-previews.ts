import { ChangeDetectionStrategy, Component, ElementRef, computed, effect, inject, signal, viewChild } from '@angular/core';
import {
  RuAfter,
  RuBefore,
  RuCarousel,
  RuCompare,
  RuContentSwap,
  RuExpandGallery,
  RuGalleryItem,
  RuIcon,
  RuIconButton,
  RuImage,
  RuLayer,
  RuMarquee,
  RuSlideOutPlayer,
  RuShape,
  RuShowcaseFrame,
  RuSlide,
  RuSlidingNumber,
  RuSwitch,
  RuVideo,
  ruBox,
  ruChevronLeft,
  ruChevronRight,
  ruLayers,
  ruPalette,
  ruSparkles,
  ruType,
  ruX,
  ruZap,
} from '@reazndev/ruby-ui';
import { PreviewState, previewLoop } from '../preview';
import { FIT } from './fit';

const COVERS = [1, 3, 6, 2, 4, 8].map((n, i) => ({
  src: `sig/cover-${n}.jpg`,
  alt: ['Red glow', 'Sunset disc', 'Rings', 'Stripes', 'Dot grid', 'Ruby line'][i],
}));

/** The wide strip moves along the gallery as if the pointer swept across it. */
@Component({
  selector: 'sc-gallery-preview',
  imports: [RuExpandGallery],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ru-expand-gallery orientation="horizontal" [items]="items" [active]="active()" />`,
  styles: ':host { position: absolute; inset: 14px; } ru-expand-gallery { --gallery-h: 100%; height: 100%; }',
})
export class GalleryPreview {
  protected readonly items: RuGalleryItem[] = COVERS.slice(0, 5);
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
  imports: [RuSlideOutPlayer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ru-slide-out-player [playing]="playing()" [progress]="seconds() / length" [time]="time()" />`,
  styles: ':host { display: flex; justify-content: center; width: 100%; } ru-slide-out-player { --bar: 140px; }',
})
export class PlayerPreview {
  protected readonly length = LENGTH;
  protected readonly playing = signal(false);
  protected readonly seconds = signal(84);
  protected readonly time = computed(() => clock(this.seconds()));

  constructor() {
    // The clock runs fast, so the progress line visibly moves within one card loop.
    const tick = () => {
      this.seconds.update((s) => s + 5);
      return 700;
    };
    previewLoop([
      () => this.playing.set(false),
      () => {
        this.seconds.set(84);
        this.playing.set(true);
        return 900;
      },
      ...Array.from({ length: 6 }, () => tick),
    ]);
  }
}

/** Each photo loads: the empty field sweeps with light, then the photo settles in. */
@Component({
  selector: 'sc-image-preview',
  imports: [RuImage],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ru-image [src]="src()" alt="" ratio="3/2" [lazy]="false" />`,
  styles: ':host { width: min(100%, 220px); }',
})
export class ImagePreview {
  private readonly photos = ['demo/pixel-ring.jpg', 'demo/pixel-dunes.jpg', 'demo/pixel-orbs.jpg'];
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
  imports: [RuCarousel, RuImage, RuSlide],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-carousel class="fit" label="Covers" [index]="index()">
      @for (c of covers; track c.src) {
        <ru-image ruSlide [src]="c.src" [alt]="c.alt" ratio="4/5" [lazy]="false" />
      }
    </ru-carousel>
  `,
  styles: [
    FIT,
    `
    ru-carousel { width: 100%; }
    :host ::ng-deep .ru-carousel[data-look='peek'] .ru-carousel-track { --slide-w: 104px; --slide-gap: 10px; }
    ru-image { --r-card: 14px; }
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

/**
 * A miniature of the lightbox, which is a full-screen modal: a thumbnail grows into the dark
 * viewer, pages to the next photo, and folds back into the thumbnail it now shows.
 */
@Component({
  selector: 'sc-lightbox-preview',
  imports: [RuImage, RuIconButton, RuSlidingNumber, RuShape, RuLayer, RuContentSwap],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="thumbs">
      @for (c of covers; track c.src; let i = $index) {
        <ru-image class="thumb" [class.away]="open() && index() === i" [src]="c.src" [alt]="c.alt" ratio="4/5" [lazy]="false" />
      }
    </div>
    <div class="viewer" data-theme="dark" [class.open]="open()" [style.transform-origin]="origin()">
      <ru-content-swap class="photo" [key]="index()" distance="40px">
        <img [src]="covers[index()].src" alt="" />
      </ru-content-swap>
      <button class="close" ruIconButton round variant="float" size="sm" [icon]="icons.close" aria-label="Close"></button>
      <div class="pager" ruShape ruLayer="1">
        <button ruIconButton round size="sm" [icon]="icons.prev" aria-label="Previous image"></button>
        <span class="count"><ru-sliding-number [value]="index() + 1" /><span>/ {{ covers.length }}</span></span>
        <button ruIconButton round size="sm" [icon]="icons.next" aria-label="Next image"></button>
      </div>
    </div>
  `,
  styles: `
    :host { position: absolute; inset: 0; display: grid; place-items: center; }
    .thumbs { display: grid; grid-template-columns: repeat(3, 64px); gap: 8px; --r-card: 12px; }
    .thumb { transition: opacity var(--t-hover) var(--ease-out); }
    .thumb.away { opacity: 0; }
    .viewer {
      position: absolute;
      inset: 0;
      display: grid;
      place-items: center;
      background: var(--page);
      container-type: size;
      opacity: 0;
      scale: 0.24;
      transition: opacity var(--t-enter) var(--ease-out), scale var(--t-morph) var(--ease-spring);
    }
    .viewer.open { opacity: 1; scale: 1; }
    .photo img { display: block; height: 62cqh; aspect-ratio: 4 / 5; object-fit: cover; border-radius: 10px; }
    .close { position: absolute; top: 8px; right: 8px; }
    .pager { position: absolute; bottom: 8px; display: flex; align-items: center; gap: 2px; padding: 3px; border-radius: var(--r); }
    .count { display: inline-flex; gap: 4px; padding: 0 6px; font-size: 12px; color: var(--fg-2); font-variant-numeric: tabular-nums; }
  `,
})
export class LightboxPreview {
  protected readonly covers = COVERS.slice(0, 3);
  protected readonly icons = { close: ruX, prev: ruChevronLeft, next: ruChevronRight };
  protected readonly open = signal(false);
  protected readonly index = signal(1);
  /** The viewer grows from, and folds back into, the thumbnail it shows. */
  protected readonly origin = computed(() => `calc(50% + ${(this.index() - 1) * 72}px) 50%`);

  constructor() {
    previewLoop([
      () => {
        this.open.set(false);
        this.index.set(1);
      },
      () => this.open.set(true),
      () => this.index.set(2),
      () => this.open.set(false),
    ]);
  }
}

/** The split glides to each new position; both tiles stay notched around the handle. */
@Component({
  selector: 'sc-compare-preview',
  imports: [RuCompare, RuBefore, RuAfter],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-compare label="Colour grade" [value]="split()">
      <img ruBefore src="media/dunes-before.jpg" alt="Before: flat grey" />
      <img ruAfter src="demo/pixel-dunes.jpg" alt="After: graded" />
    </ru-compare>
  `,
  styles: `
    :host { width: min(100%, 240px); }
    /* The compare jumps when its value is set from outside; the preview lets it glide instead. */
    ru-compare ::ng-deep :is(.ru-compare-before, .ru-compare-after, .ru-compare-img, .ru-compare-handle) {
      transition-property: left, right, translate;
      transition-duration: var(--t-morph);
      transition-timing-function: var(--ease-io);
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
  { icon: ruBox, word: 'Shapes' },
  { icon: ruZap, word: 'Motion' },
  { icon: ruLayers, word: 'Layers' },
  { icon: ruPalette, word: 'Tokens' },
  { icon: ruType, word: 'Figtree' },
  { icon: ruSparkles, word: 'Effects' },
];

/** A logo strip and a rail of cards loop in opposite directions; both stop while the card is away. */
@Component({
  selector: 'sc-marquee-preview',
  imports: [RuMarquee, RuIcon, RuImage],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-marquee speed="36">
      @for (l of logos; track l.word) {
        <span class="logo"><ru-icon [icon]="l.icon" />{{ l.word }}</span>
      }
    </ru-marquee>
    <ru-marquee look="rail" speed="28" reverse>
      @for (c of covers; track c.src) {
        <ru-image class="card" [lazy]="false" [src]="c.src" [alt]="c.alt" ratio="4/3" />
      }
    </ru-marquee>
  `,
  styles: `
    :host { display: grid; gap: 14px; width: 100%; }
    .logo { display: inline-flex; align-items: center; gap: 8px; font-size: 15px; font-weight: 650; color: var(--fg-3); white-space: nowrap; }
    .logo ru-icon { font-size: 18px; }
    .card { width: 104px; --r-card: 12px; }
  `,
})
export class MarqueePreview {
  protected readonly logos = LOGOS;
  protected readonly covers = COVERS;

  constructor() {
    const host: HTMLElement = inject(ElementRef).nativeElement;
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
  imports: [RuVideo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ru-video src="demo/pixel-loop.webm" poster="demo/pixel-ring.jpg" label="Glass ring loop" ratio="16/10" />`,
  styles: ':host { width: min(100%, 260px); }',
})
export class VideoPreview {
  private readonly video = viewChild.required(RuVideo);
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;

  constructor() {
    const set = (play: boolean) => () => {
      if (this.video().playing() !== play) this.video().toggle();
      return play ? 3600 : undefined;
    };
    previewLoop([set(false), set(true)]);
    const state = inject(PreviewState);
    effect(() => {
      if (!state.playing()) this.host.querySelector('video')?.pause();
    });
  }
}

const SOURCE = `<ru-switch
  [(checked)]="sync">
  Sync
</ru-switch>`;

/** A live component on the frame's stage, its source one tab away. */
@Component({
  selector: 'sc-showcase-frame-preview',
  imports: [RuShowcaseFrame, RuSwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ru-showcase-frame [code]="source" filename="settings.html">
      <ru-switch [checked]="on()">Sync</ru-switch>
    </ru-showcase-frame>
  `,
  styles: `
    :host { width: min(100%, 260px); }
    :host ::ng-deep .ru-showcase-frame[data-look] .ru-tab-panel:is(.ru-sf-stage, .ru-sf-code) { min-height: 0; height: 104px; overflow: hidden; }
  `,
})
export class ShowcaseFramePreview {
  protected readonly source = SOURCE;
  protected readonly on = signal(true);
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;

  constructor() {
    // The frame keeps its tab to itself, so the preview presses the tab buttons. The click must not
    // bubble: the whole card is a link.
    const show = (tab: 'preview' | 'code') => {
      this.host.querySelector(`[ruTab][value="${tab}"]`)?.dispatchEvent(new MouseEvent('click'));
    };
    previewLoop([
      () => {
        show('preview');
        this.on.set(true);
      },
      () => this.on.set(false),
      () => show('code'),
    ]);
  }
}
