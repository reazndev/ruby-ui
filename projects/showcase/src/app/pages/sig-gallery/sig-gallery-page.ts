import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuAutoSkeleton, RuExpandGallery, RuGalleryItem, RuGalleryOrientation } from '@reazndev/ruby-ui';
import { SIG_IMPORTS, SIG_STYLES } from '../sig-shared/sig';

const ALTS = ['Ruby orb', 'Teal stripes', 'Amber sun', 'Indigo dots', 'Pink and orange', 'Cyan rings', 'Green blobs', 'Ruby line'];

@Component({
  selector: 'sc-sig-gallery-page',
  imports: [SIG_IMPORTS, RuExpandGallery, RuAutoSkeleton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Expand gallery" lede="Strips widen under the pointer; the wide one carries an open button in a corner notch.">
      <sc-section title="Gallery">
        <div class="sig-tweak">
          <ru-expand-gallery id="gallery-a" [items]="covers.slice(0, count())" [orientation]="orientation()" [ruSkeleton]="loading()" />
          <div class="sig-controls">
            <ru-segmented [value]="orientation()" (valueChange)="orientation.set($event ?? 'auto')" aria-label="Orientation">
              <button ruToggle="auto">Auto</button>
              <button ruToggle="horizontal">Horizontal</button>
              <button ruToggle="vertical">Vertical</button>
            </ru-segmented>
            <ru-segmented [value]="count()" (valueChange)="count.set($event ?? 8)" aria-label="Items">
              <button [ruToggle]="3">3</button>
              <button [ruToggle]="8">8</button>
            </ru-segmented>
            <ru-switch [(checked)]="loading">Loading</ru-switch>
          </div>
        </div>
      </sc-section>
    </sc-page>
  `,
  styles: [SIG_STYLES],
})
export class SigGalleryPage {
  protected readonly covers: RuGalleryItem[] = ALTS.map((alt, i) => ({ src: `sig/cover-${i + 1}.jpg`, alt }));
  protected readonly orientation = signal<RuGalleryOrientation>('auto');
  protected readonly count = signal(8);
  protected readonly loading = signal(false);
}
