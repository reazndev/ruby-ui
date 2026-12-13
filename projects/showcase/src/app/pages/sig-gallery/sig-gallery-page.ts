import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyAutoSkeleton } from '@reazndev/ruby-ui/feedback';
import { RubyExpandGallery, RubyGalleryItem, RubyGalleryOrientation } from '@reazndev/ruby-ui/signature';
import { SIG_IMPORTS, SIG_STYLES } from '../sig-shared/sig';

const ALTS = ['Ruby orb', 'Teal stripes', 'Amber sun', 'Indigo dots', 'Pink and orange', 'Cyan rings', 'Green blobs', 'Ruby line'];

@Component({
  selector: 'sc-sig-gallery-page',
  imports: [SIG_IMPORTS, RubyExpandGallery, RubyAutoSkeleton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Expand gallery" lede="Strips widen under the pointer; the wide one carries an open button in a corner notch.">
      <sc-section title="Gallery">
        <div class="sig-controls">
          <ruby-segmented [value]="orientation()" (valueChange)="orientation.set($event ?? 'auto')" aria-label="Orientation">
            <button rubyToggle="auto">Auto</button>
            <button rubyToggle="horizontal">Horizontal</button>
            <button rubyToggle="vertical">Vertical</button>
          </ruby-segmented>
          <ruby-segmented [value]="count()" (valueChange)="count.set($event ?? 8)" aria-label="Items">
            <button [rubyToggle]="3">3</button>
            <button [rubyToggle]="8">8</button>
          </ruby-segmented>
          <ruby-switch [(checked)]="loading">Loading</ruby-switch>
        </div>
        <div class="sig-tweak">
          <ruby-expand-gallery id="gallery-a" [items]="covers.slice(0, count())" [orientation]="orientation()" [rubySkeleton]="loading()" />
        </div>
      </sc-section>
    </sc-page>
  `,
  styles: [SIG_STYLES],
})
export class SigGalleryPage {
  protected readonly covers: RubyGalleryItem[] = ALTS.map((alt, i) => ({ src: `sig/cover-${i + 1}.jpg`, alt }));
  protected readonly orientation = signal<RubyGalleryOrientation>('auto');
  protected readonly count = signal(8);
  protected readonly loading = signal(false);
}
