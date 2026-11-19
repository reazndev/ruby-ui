import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuCarousel, RuDeck, RuImage, RuSlide } from '@ruby/ui';
import { COVERS, MEDIA_IMPORTS, MEDIA_STYLES, SCENES } from '../media-shared/media';

@Component({
  selector: 'sc-media-carousel-page',
  imports: [MEDIA_IMPORTS, RuCarousel, RuDeck, RuImage, RuSlide],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Carousel" lede="Swipe, drag or use the arrow keys. Slides blur while they travel.">
      <sc-versions>
        <sc-version name="A" label="Peek cards">
          <ru-carousel class="wide" variant="peek" label="Covers" [(index)]="peek">
            @for (c of covers; track c.src) {
              <ru-image ruSlide [src]="c.src" [placeholder]="c.lqip" [alt]="c.alt" ratio="4/5" />
            }
          </ru-carousel>
        </sc-version>
        <sc-version name="B" label="Full bleed">
          <ru-carousel class="wide" variant="bleed" label="Scenes">
            @for (s of scenes; track s.src) {
              <ru-image ruSlide [src]="s.src" [placeholder]="s.lqip" [alt]="s.alt" ratio="3/2" />
            }
          </ru-carousel>
        </sc-version>
        <sc-version name="C" label="Fanning deck">
          <ru-deck label="Covers">
            @for (c of covers; track c.src) {
              <ru-image ruSlide [src]="c.src" [placeholder]="c.lqip" [alt]="c.alt" ratio="4/5" />
            }
          </ru-deck>
        </sc-version>
      </sc-versions>
    </sc-page>
  `,
  styles: [
    MEDIA_STYLES,
    `
      .wide { width: 100%; }
      sc-version ::ng-deep .stage { padding-inline: 0; overflow: hidden; }
      ru-carousel[variant='bleed'] { padding-inline: 20px; }
    `,
  ],
})
export class MediaCarouselPage {
  protected readonly covers = COVERS;
  protected readonly scenes = SCENES;
  protected readonly peek = signal(1);
}
