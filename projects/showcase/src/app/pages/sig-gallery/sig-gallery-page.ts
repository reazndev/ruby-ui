import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyAutoSkeleton } from '@reazndev/ruby-ui/feedback';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import {
  RubyExpandGallery,
  type RubyGalleryItem,
  type RubyGalleryOrientation,
} from '@reazndev/ruby-ui/signature';
import { COVER_ALTS } from '@showcase/pages/media-shared/media';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';
import { SIG_IMPORTS, SIG_STYLES } from '@showcase/pages/sig-shared/sig';

@Component({
  selector: 'sc-sig-gallery-page',
  imports: [SIG_IMPORTS, RubyExpandGallery, RubyAutoSkeleton, RubySelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Expand gallery"
      lede="Strips widen under the pointer; the wide one carries an open button in a corner notch."
    >
      <sc-section title="Gallery">
        <ruby-expand-gallery [items]="covers" />
      </sc-section>

      <sc-section title="Horizontal">
        <ng-container *rubyLazy>
          <ruby-expand-gallery
            [items]="covers"
            orientation="horizontal"
          />
        </ng-container>
      </sc-section>

      <sc-section title="Vertical">
        <ng-container *rubyLazy>
          <ruby-expand-gallery
            [items]="covers"
            orientation="vertical"
          />
        </ng-container>
      </sc-section>

      <sc-section title="Few items">
        <ng-container *rubyLazy>
          <ruby-expand-gallery [items]="few" />
        </ng-container>
      </sc-section>

      <sc-section title="Loading">
        <ng-container *rubyLazy>
          <ruby-expand-gallery
            [items]="covers"
            [rubySkeleton]="true"
          />
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{ orientation: orientation(), loading: loading() }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Orientation
            <ruby-select
              [options]="orientationOptions"
              [value]="orientation()"
              (valueChange)="orientation.set($event ?? 'auto')"
              aria-label="Orientation"
          /></label>
          <ruby-switch [(checked)]="loading">Loading</ruby-switch>
        </div>
        <ng-container *rubyLazy>
          <ruby-expand-gallery
            [items]="covers"
            [orientation]="orientation()"
            [rubySkeleton]="loading()"
          />
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: [
    SIG_STYLES,
    `
      .ctrl {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        font-size: 13px;
        color: var(--fg-2);
      }
    `,
  ],
})
export class SigGalleryPage {
  protected readonly covers: RubyGalleryItem[] = COVER_ALTS.map((alt, i) => ({
    src: `sig/cover-${i + 1}.jpg`,
    alt,
  }));
  protected readonly few = this.covers.slice(0, 3);
  protected readonly orientationOptions = pickOptions<RubyGalleryOrientation>([
    'auto',
    'horizontal',
    'vertical',
  ]);
  protected readonly orientation = signal<RubyGalleryOrientation>('auto');
  protected readonly loading = signal(false);
}
