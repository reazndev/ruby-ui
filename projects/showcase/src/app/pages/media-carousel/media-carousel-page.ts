import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuCarousel, RuImage, RuSlide } from '@reazndev/ruby-ui';
import { COVERS, MEDIA_IMPORTS, MEDIA_STYLES } from '../media-shared/media';

@Component({
  selector: 'sc-media-carousel-page',
  imports: [MEDIA_IMPORTS, RuCarousel, RuImage, RuSlide],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Carousel" lede="Swipe, drag or use the arrow keys. Slides blur while they travel.">
      <sc-versions>
        <sc-version class="row" name="peek" label="Peek cards (default)">
          <ru-carousel class="wide" label="Covers" [(index)]="peek">
            @for (c of covers; track c.src) {
              <ru-image ruSlide [src]="c.src" [alt]="c.alt" ratio="4/5" />
            }
          </ru-carousel>
        </sc-version>
        <sc-version name="deck" label="Fanning deck">
          <ru-carousel class="wide" look="deck" label="Covers">
            @for (c of covers; track c.src) {
              <ru-image ruSlide [src]="c.src" [alt]="c.alt" ratio="4/5" />
            }
          </ru-carousel>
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
