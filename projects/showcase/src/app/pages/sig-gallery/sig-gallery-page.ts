import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RuExpandGallery, RuGalleryItem } from '@ruby/ui';
import { SIG_IMPORTS } from '../sig-shared/sig';

const ALTS = ['Ruby orb', 'Teal stripes', 'Amber sun', 'Indigo dots', 'Pink and orange', 'Cyan rings', 'Green blobs', 'Ruby line'];

@Component({
  selector: 'sc-sig-gallery-page',
  imports: [SIG_IMPORTS, RuExpandGallery],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Expand gallery" lede="Strips widen under the pointer; the wide one carries an open button in a corner notch.">
      <sc-section title="Gallery">
        <ru-expand-gallery id="gallery-a" [items]="covers" />
      </sc-section>
      <sc-section title="Vertical">
        <ru-expand-gallery class="vertical" [items]="covers.slice(0, 5)" orientation="vertical" [active]="2" />
      </sc-section>
    </sc-page>
  `,
  styles: `
    .vertical { max-width: 360px; --gallery-vh: 420px; }
  `,
})
export class SigGalleryPage {
  protected readonly covers: RuGalleryItem[] = ALTS.map((alt, i) => ({ src: `sig/cover-${i + 1}.jpg`, alt }));
}
