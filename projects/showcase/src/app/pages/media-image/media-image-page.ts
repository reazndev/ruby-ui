import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RubySegmented, RubyToggle } from '@reazndev/ruby-ui/choice';
import { RubyAutoSkeleton, skeletonSamples } from '@reazndev/ruby-ui/feedback';
import { rubyRotateCcw } from '@reazndev/ruby-ui/icons';
import { RubyImage } from '@reazndev/ruby-ui/media';
import { COVERS, DemoPhoto, MEDIA_IMPORTS, MEDIA_STYLES, SCENES } from '../media-shared/media';

const SAMPLE: DemoPhoto = { src: '', alt: 'Cover name' };

@Component({
  selector: 'sc-media-image-page',
  imports: [MEDIA_IMPORTS, RubyImage, RubyAutoSkeleton, RubySegmented, RubyToggle],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Image" lede="G2-clipped photos. A skeleton holds the frame while they load, then the photo settles in.">
      <sc-section title="Loading to loaded">
        <div class="row controls">
          <ruby-segmented [value]="ratio()" (valueChange)="ratio.set($event ?? '3/2')" aria-label="Ratio">
            <button rubyToggle="1">1:1</button>
            <button rubyToggle="4/5">4:5</button>
            <button rubyToggle="3/2">3:2</button>
          </ruby-segmented>
          <button rubyButton variant="ghost" size="sm" [icon]="replay" (click)="reload()">Reload</button>
        </div>
        <div class="col">
          <ruby-image class="demo" [src]="shown()" [alt]="photo.alt" [ratio]="ratio()" />
        </div>
      </sc-section>

      <sc-section title="Grid">
        <div class="col">
          <div class="grid" [rubySkeleton]="loading()">
            @for (c of covers(); track $index) {
              <figure>
                <ruby-image [src]="c.src" [alt]="c.alt" ratio="4/5" />
                <figcaption>{{ c.alt }}</figcaption>
              </figure>
            }
          </div>
          <button rubyButton variant="ghost" size="sm" [icon]="replay" (click)="reloadGrid()">Reload</button>
        </div>
      </sc-section>
    </sc-page>
  `,
  styles: [
    MEDIA_STYLES,
    `
      .row { display: flex; align-items: center; gap: 8px; }
      .grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; width: 100%; max-width: 360px; --r-card: 14px; }
      figure { display: flex; flex-direction: column; gap: 6px; margin: 0; min-width: 0; }
      figcaption { font-size: 12px; color: var(--fg-2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    `,
  ],
})
export class MediaImagePage {
  protected readonly replay = rubyRotateCcw;
  protected readonly photo = SCENES[2];
  protected readonly shown = signal(this.photo.src);
  protected readonly ratio = signal('3/2');
  protected readonly loading = signal(true);
  protected readonly covers = computed(() => (this.loading() ? skeletonSamples(6, SAMPLE) : COVERS));

  constructor() {
    this.reloadGrid();
  }

  /** Drops the photo and brings it back after a pause, as a slow network would. */
  protected reload(): void {
    this.shown.set('');
    setTimeout(() => this.shown.set(`${this.photo.src}?r=${Date.now()}`), 1100);
  }

  protected reloadGrid(): void {
    this.loading.set(true);
    setTimeout(() => this.loading.set(false), 1600);
  }
}
