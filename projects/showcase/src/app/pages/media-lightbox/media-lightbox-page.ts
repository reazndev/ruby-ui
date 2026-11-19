import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RuImage, RuLightbox, RuLightboxGroup } from '@ruby/ui';
import { COVERS, MEDIA_IMPORTS, MEDIA_STYLES, SCENES } from '../media-shared/media';

@Component({
  selector: 'sc-media-lightbox-page',
  imports: [MEDIA_IMPORTS, RuImage, RuLightbox, RuLightboxGroup],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Lightbox" lede="Opens from the thumbnail and closes back into it. Swipe down or press Escape.">
      <sc-versions>
        <sc-version name="A" label="Full bleed">
          <button class="thumb demo" [ruLightbox]="scenes[0].src" [attr.aria-label]="'Open ' + scenes[0].alt">
            <ru-image [src]="scenes[0].src" [placeholder]="scenes[0].lqip" [alt]="scenes[0].alt" ratio="3/2" />
          </button>
        </sc-version>
        <sc-version name="B" label="Swipe gallery">
          <div class="grid" ruLightboxGroup>
            @for (c of covers; track c.src) {
              <button class="thumb" ruLightbox [attr.aria-label]="'Open ' + c.alt">
                <ru-image [src]="c.src" [placeholder]="c.lqip" [alt]="c.alt" ratio="4/5" />
              </button>
            }
          </div>
        </sc-version>
        <sc-version name="C" label="Ambient glow">
          <div class="pair" ruLightboxGroup="ambient">
            @for (s of scenes.slice(1, 3); track s.src) {
              <button class="thumb" ruLightbox [attr.aria-label]="'Open ' + s.alt">
                <ru-image [src]="s.src" [placeholder]="s.lqip" [alt]="s.alt" ratio="1" />
              </button>
            }
          </div>
        </sc-version>
      </sc-versions>
    </sc-page>
  `,
  styles: [
    MEDIA_STYLES,
    `
      .thumb {
        display: block;
        padding: 0;
        border: 0;
        background: none;
        border-radius: var(--r-card);
        cursor: zoom-in;
        outline: none;
      }
      .thumb:focus-visible ru-image ::ng-deep [data-shape] { --s-focus: 1; }
      .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; width: 100%; max-width: 300px; --r-card: 14px; }
      .pair { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; width: 100%; max-width: 300px; }
    `,
  ],
})
export class MediaLightboxPage {
  protected readonly covers = COVERS;
  protected readonly scenes = SCENES;
}
