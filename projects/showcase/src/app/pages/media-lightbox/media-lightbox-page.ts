import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RubyImage, RubyLightbox, RubyLightboxGroup } from '@reazndev/ruby-ui/media';
import { COVERS, MEDIA_IMPORTS, MEDIA_STYLES, SCENES } from '@showcase/pages/media-shared/media';

@Component({
  selector: 'sc-media-lightbox-page',
  imports: [MEDIA_IMPORTS, RubyImage, RubyLightbox, RubyLightboxGroup],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Lightbox"
      lede="Opens from the thumbnail and closes back into it. Swipe sideways to page, swipe down or press Escape to close."
    >
      <sc-section title="Gallery">
        <div
          class="grid"
          rubyLightboxGroup
        >
          @for (c of covers; track c.src) {
            <button
              class="thumb"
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
      </sc-section>

      <sc-section title="One photo">
        <ng-container *rubyLazy>
          <button
            class="thumb demo"
            [rubyLightbox]="scenes[0].src"
            [attr.aria-label]="'Open ' + scenes[0].alt"
          >
            <ruby-image
              [src]="scenes[0].src"
              [alt]="scenes[0].alt"
              ratio="3/2"
              [lazy]="false"
            />
          </button>
        </ng-container>
      </sc-section>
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
      .thumb:focus-visible ruby-image ::ng-deep [data-shape] {
        --s-focus: 1;
      }
      .grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 8px;
        width: 100%;
        max-width: 300px;
        --r-card: 14px;
      }
    `,
  ],
})
export class MediaLightboxPage {
  protected readonly covers = COVERS;
  protected readonly scenes = SCENES;
}
