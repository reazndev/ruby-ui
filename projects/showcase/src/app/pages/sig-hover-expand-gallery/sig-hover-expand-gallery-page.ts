import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RubyHoverExpandGallery } from '@reazndev/ruby-ui/signature';
import { SC_KIT } from '@showcase/kit/kit';

@Component({
  selector: 'sc-sig-hover-expand-gallery-page',
  imports: [SC_KIT, RubyHoverExpandGallery],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Hover expand gallery"
      lede="Hover a narrow strip to give that photograph the frame. The last image stays open, even after you move away."
    >
      <sc-section title="Gallery">
        <ruby-hover-expand-gallery
          [items]="covers"
          aria-label="Alpine light"
        />
      </sc-section>

      <sc-section title="Inspiration">
        <p
          >Interaction inspired by
          <a href="https://skiper-ui.com/v1/skiper52">Skiper UI’s ExpandOnHover</a>.</p
        >
      </sc-section>
    </sc-page>
  `,
})
export class SigHoverExpandGalleryPage {
  protected readonly covers = [
    { src: 'sig/cover-1.jpg', alt: 'Dolomite ridge at sunrise' },
    { src: 'sig/cover-2.jpg', alt: 'Peak above the clouds' },
    { src: 'sig/cover-3.jpg', alt: 'Snow peak at dusk' },
    { src: 'sig/cover-4.jpg', alt: 'Pine forest in fog' },
    { src: 'sig/cover-6.jpg', alt: 'Glacier lake in a valley' },
    { src: 'sig/cover-8.jpg', alt: 'Hills fading into haze' },
  ];
}
