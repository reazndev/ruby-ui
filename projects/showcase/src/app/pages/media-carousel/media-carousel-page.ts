import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyCarousel, RubyImage, RubySlide } from '@reazndev/ruby-ui/media';
import { COVERS, MEDIA_IMPORTS, MEDIA_STYLES } from '../media-shared/media';

@Component({
  selector: 'sc-media-carousel-page',
  imports: [MEDIA_IMPORTS, RubyCarousel, RubyImage, RubySlide],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Carousel" lede="Swipe, drag or use the arrow keys. Slides blur while they travel.">
      <sc-versions>
        <sc-version class="row" name="peek" label="Peek cards (default)">
          <ruby-carousel class="wide" label="Covers" [(index)]="peek">
            @for (c of covers; track c.src) {
              <ruby-image rubySlide [src]="c.src" [alt]="c.alt" ratio="4/5" />
            }
          </ruby-carousel>
        </sc-version>
        <sc-version name="deck" label="Fanning deck">
          <ruby-carousel class="wide" look="deck" label="Covers">
            @for (c of covers; track c.src) {
              <ruby-image rubySlide [src]="c.src" [alt]="c.alt" ratio="4/5" />
            }
          </ruby-carousel>
        </sc-version>
      </sc-versions>
    </sc-page>
  `,
  styles: [
    MEDIA_STYLES,
    `
      .wide { width: 100%; }
      /* The row runs edge to edge in its tile; the deck throws its cards past the tile. */
      .row ::ng-deep .stage { padding-inline: 0; overflow: hidden; }
    `,
  ],
})
export class MediaCarouselPage {
  protected readonly covers = COVERS;
  protected readonly peek = signal(1);
}
