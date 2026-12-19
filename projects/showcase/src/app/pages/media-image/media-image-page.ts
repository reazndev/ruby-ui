import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import { RubyAutoSkeleton, skeletonSamples } from '@reazndev/ruby-ui/feedback';
import { rubyRotateCcw } from '@reazndev/ruby-ui/icons';
import { RubyImage } from '@reazndev/ruby-ui/media';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import {
  COVERS,
  type DemoPhoto,
  MEDIA_IMPORTS,
  MEDIA_STYLES,
  SCENES,
} from '@showcase/pages/media-shared/media';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

const SAMPLE: DemoPhoto = { src: '', alt: 'Cover name' };

@Component({
  selector: 'sc-media-image-page',
  imports: [MEDIA_IMPORTS, RubyImage, RubyAutoSkeleton, RubySwitch, RubySelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Image"
      lede="G2-clipped photos. A skeleton holds the frame while they load, then the photo settles in."
    >
      <sc-section title="Loading to loaded">
        <div class="col">
          <ruby-image
            class="demo"
            [src]="shown()"
            [alt]="photo.alt"
            ratio="3/2"
          />
          <button
            rubyButton
            variant="ghost"
            size="sm"
            [icon]="replay"
            (click)="reload()"
            >Reload</button
          >
        </div>
      </sc-section>

      <sc-section title="Ratios">
        <ng-container *rubyLazy>
          <ruby-image
            class="tile"
            [src]="photo.src"
            [alt]="photo.alt"
            ratio="1"
          />
          <ruby-image
            class="tile"
            [src]="photo.src"
            [alt]="photo.alt"
            ratio="4/5"
          />
          <ruby-image
            class="tile"
            [src]="photo.src"
            [alt]="photo.alt"
            ratio="3/2"
          />
        </ng-container>
      </sc-section>

      <sc-section title="Grid">
        <ng-container *rubyLazy>
          <div class="col">
            <div
              class="grid"
              [rubySkeleton]="loading()"
            >
              @for (c of covers(); track $index) {
                <figure>
                  <ruby-image
                    [src]="c.src"
                    [alt]="c.alt"
                    ratio="4/5"
                  />
                  <figcaption class="ruby-truncate">{{ c.alt }}</figcaption>
                </figure>
              }
            </div>
            <button
              rubyButton
              variant="ghost"
              size="sm"
              [icon]="replay"
              (click)="reloadGrid()"
              >Reload</button
            >
          </div>
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{ ratio: ratio(), lazy: lazy() }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <ruby-switch [(checked)]="lazy">Lazy</ruby-switch>
          <label class="ctrl"
            >Ratio
            <ruby-select
              [options]="ratioOptions"
              [value]="ratio()"
              (valueChange)="ratio.set($event ?? '7/5')"
              aria-label="Ratio"
          /></label>
        </div>
        <ng-container *rubyLazy>
          <ruby-image
            class="demo"
            src="sig/cover-3.jpg"
            alt="Snow peak at dusk"
            [ratio]="ratio()"
            [lazy]="lazy()"
          />
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: [
    MEDIA_STYLES,
    `
      .controls {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
      }
      .tile {
        width: 110px;
      }
      .grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 12px;
        width: 100%;
        max-width: 360px;
        --r-card: 14px;
      }
      figure {
        display: flex;
        flex-direction: column;
        gap: 6px;
        margin: 0;
        min-width: 0;
      }
      figcaption {
        font-size: 12px;
        color: var(--fg-2);
      }
    `,
  ],
})
export class MediaImagePage {
  protected readonly replay = rubyRotateCcw;
  protected readonly photo = SCENES[2];
  protected readonly shown = signal(this.photo.src);
  protected readonly ratio = signal('7/5');
  protected readonly lazy = signal(true);
  protected readonly ratioOptions = pickOptions(['7/5', '1', '4/5', '3/2', '16/9']);
  protected readonly loading = signal(true);
  protected readonly covers = computed(() =>
    this.loading() ? skeletonSamples(6, SAMPLE) : COVERS,
  );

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
