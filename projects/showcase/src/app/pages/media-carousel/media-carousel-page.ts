import { ChangeDetectionStrategy, Component, linkedSignal, signal } from '@angular/core';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import {
  RubyCarousel,
  type RubyCarouselAutoplayPause,
  RubyImage,
  RubySlide,
} from '@reazndev/ruby-ui/media';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { COVERS, MEDIA_IMPORTS, MEDIA_STYLES } from '@showcase/pages/media-shared/media';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

@Component({
  selector: 'sc-media-carousel-page',
  imports: [MEDIA_IMPORTS, RubyCarousel, RubyImage, RubySlide, RubySelect, RubySwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Carousel"
      lede="Swipe, drag or use the arrow keys. Slides blur while they travel."
    >
      <sc-versions>
        <sc-version
          class="row"
          name="peek"
          label="Peek cards (default)"
        >
          <ruby-carousel
            class="wide"
            label="Covers"
          >
            @for (c of covers; track c.src) {
              <ruby-image
                rubySlide
                [src]="c.src"
                [alt]="c.alt"
                ratio="4/5"
              />
            }
          </ruby-carousel>
        </sc-version>
        <sc-version
          name="deck"
          label="Card deck"
        >
          <ruby-carousel
            class="wide"
            look="deck"
            label="Covers"
          >
            @for (c of covers; track c.src) {
              <ruby-image
                rubySlide
                [src]="c.src"
                [alt]="c.alt"
                ratio="4/5"
              />
            }
          </ruby-carousel>
        </sc-version>
      </sc-versions>

      <sc-section
        title="Playground"
        [values]="{
          look: look(),
          index: index(),
          loop: loop(),
          autoplay: autoplay(),
          autoplayPause: autoplayPause(),
        }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Look
            <ruby-select
              [options]="lookOptions"
              [value]="look()"
              (valueChange)="look.set($event ?? 'peek')"
              aria-label="Look"
          /></label>
          <label class="ctrl"
            >Slide
            <ruby-select
              [options]="indexOptions"
              [value]="index()"
              (valueChange)="index.set($event ?? 0)"
              aria-label="Slide"
          /></label>
          <label class="ctrl"
            >Autoplay
            <ruby-select
              [options]="autoplayOptions"
              [value]="autoplay()"
              (valueChange)="autoplay.set($event ?? 0)"
              aria-label="Autoplay"
          /></label>
          @if (autoplay() > 0) {
            <label class="ctrl"
              >Pause on
              <ruby-select
                [options]="pauseOptions"
                [value]="autoplayPause()"
                (valueChange)="autoplayPause.set($event ?? 'hover')"
                aria-label="Pause on"
            /></label>
          }
          <ruby-switch [(checked)]="loop">Loop</ruby-switch>
        </div>
        <ng-container *rubyLazy>
          <ruby-carousel
            class="wide"
            label="Covers"
            [look]="look()"
            [(index)]="index"
            [loop]="loop()"
            [autoplay]="autoplay()"
            [autoplayPause]="autoplayPause()"
          >
            @for (c of covers; track c.src) {
              <ruby-image
                rubySlide
                [src]="c.src"
                [alt]="c.alt"
                ratio="4/5"
              />
            }
          </ruby-carousel>
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: [
    MEDIA_STYLES,
    `
      .controls {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
      }
      .wide {
        width: 100%;
      }
      /* The row runs edge to edge in its tile; the deck throws its cards past the tile. */
      .row ::ng-deep .stage {
        padding: 6px 0;
        overflow: hidden;
      }
    `,
  ],
})
export class MediaCarouselPage {
  protected readonly covers = COVERS;
  protected readonly look = signal<'peek' | 'deck'>('peek');
  protected readonly index = signal(0);
  /** Follows the look until changed, like the carousel's own default: only the deck loops. */
  protected readonly loop = linkedSignal(() => this.look() === 'deck');
  protected readonly autoplay = signal(0);
  protected readonly autoplayPause = signal<RubyCarouselAutoplayPause>('hover');
  protected readonly pauseOptions = pickOptions<RubyCarouselAutoplayPause>([
    'hover',
    'focus',
    'interaction',
  ]);
  protected readonly autoplayOptions = [0, 3000, 5000].map((value) => ({
    value,
    label: value !== 0 ? `${value / 1000} s` : 'Off',
  }));
  protected readonly lookOptions = pickOptions<'peek' | 'deck'>(['peek', 'deck']);
  protected readonly indexOptions = COVERS.map((_, value) => ({ value, label: String(value + 1) }));
}
