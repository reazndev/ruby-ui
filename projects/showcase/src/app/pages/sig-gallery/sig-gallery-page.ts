import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RuExpandGallery, RuGalleryItem } from '@ruby/ui';
import { SIG_IMPORTS } from '../sig-shared/sig';

const ALTS = ['Ruby orb', 'Teal stripes', 'Amber sun', 'Indigo dots', 'Pink and orange', 'Cyan rings', 'Green blobs', 'Ruby line'];

@Component({
  selector: 'sc-sig-gallery-page',
  imports: [SIG_IMPORTS, RuExpandGallery],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Expand gallery" lede="Strips widen under the pointer; vertical on phones.">
      <sc-versions>
        <sc-version name="A" label="Notched action">
          <ru-expand-gallery id="gallery-a" [items]="covers" variant="notch" />
        </sc-version>
        <sc-version name="B" label="Fisheye">
          <ru-expand-gallery id="gallery-b" [items]="covers" variant="fisheye" [active]="3" />
        </sc-version>
        <sc-version name="C" label="Focus and blur">
          <ru-expand-gallery id="gallery-c" [items]="covers" variant="focus" [active]="5" />
        </sc-version>
      </sc-versions>
    </sc-page>
  `,
  styles: `
    sc-versions { grid-template-columns: 1fr; }
  `,
})
export class SigGalleryPage {
  protected readonly covers: RuGalleryItem[] = ALTS.map((alt, i) => ({ src: `sig/cover-${i + 1}.jpg`, alt }));
}
