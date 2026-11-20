import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuImage, ruRotateCcw } from '@ruby/ui';
import { MEDIA_IMPORTS, MEDIA_STYLES, SCENES } from '../media-shared/media';

@Component({
  selector: 'sc-media-image-page',
  imports: [MEDIA_IMPORTS, RuImage],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Image" lede="G2-clipped photos. A light sweeps the field while they load, then the photo settles in.">
      <sc-section title="Loading to loaded">
        <div class="col">
          <ru-image class="demo" [src]="shown()" [alt]="photo.alt" ratio="3/2" />
          <button ruButton variant="ghost" size="sm" [icon]="replay" (click)="reload()">Reload</button>
        </div>
      </sc-section>

      <sc-section title="While loading">
        <ru-image class="small" src="" alt="Loading photo" ratio="1" />
        <ru-image class="small" src="" alt="Loading photo" ratio="4/5" />
      </sc-section>
    </sc-page>
  `,
  styles: [
    MEDIA_STYLES,
    `
      .small { width: 120px; --r-card: 16px; }
    `,
  ],
})
export class MediaImagePage {
  protected readonly replay = ruRotateCcw;
  protected readonly photo = SCENES[2];
  protected readonly shown = signal(this.photo.src);

  /** Drops the photo and brings it back after a pause, as a slow network would. */
  protected reload(): void {
    this.shown.set('');
    setTimeout(() => this.shown.set(`${this.photo.src}?r=${Date.now()}`), 1100);
  }
}
