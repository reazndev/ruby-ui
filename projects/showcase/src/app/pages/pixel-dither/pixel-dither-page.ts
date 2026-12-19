import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { type DitherAlgorithm, type PixelTrigger } from '@reazndev/ruby-ui/pixel';
import {
  DEMO,
  NOTCH,
  pickOptions,
  PIXEL_IMPORTS,
  REPLAY_ICON,
} from '@showcase/pages/pixel-shared/pixel-shared';

const ALGORITHMS: DitherAlgorithm[] = [
  'atkinson',
  'floyd-steinberg',
  'bayer2',
  'bayer4',
  'bayer8',
  'blue-noise',
];
const PALETTES = [
  { label: '2 tones', value: ['--page', '--fg'] },
  { label: '3 tones', value: ['--page', '--ruby-700', '--fg'] },
  { label: '4 tones', value: ['--page', '--gray-600', '--ruby-700', '--fg'] },
];

@Component({
  selector: 'sc-pixel-dither-page',
  imports: [PIXEL_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Dither"
      lede="Images, video and canvas dithered to a token palette."
    >
      <sc-versions>
        <sc-version
          name="Atkinson hover"
          label="default"
        >
          <ruby-aspect-frame ratio="1">
            <figure
              class="px-media"
              rubyDither
            >
              <img
                [src]="demo.peak"
                alt="Snow peak at dusk"
                width="720"
                height="900"
              />
            </figure>
          </ruby-aspect-frame>
        </sc-version>
        <sc-version
          name="Bayer dissolve"
          label='rubyDither="bayer4" trigger="view"'
        >
          <ruby-aspect-frame
            ratio="3/2"
            [shape]="notch"
            [shapeTarget]="replayButton"
          >
            <figure
              class="px-media"
              rubyDither="bayer4"
              trigger="view"
              pixel="3"
              [palette]="threeTone"
              #bayer="rubyDither"
            >
              <img
                [src]="demo.lake"
                alt="Boat on a glacier lake"
                width="960"
                height="640"
              />
            </figure>
            <span
              #replayButton
              rubyFrameAction
              class="px-replay"
            >
              <button
                rubyIconButton
                round
                variant="float"
                [icon]="replayIcon"
                aria-label="Replay"
                (click)="bayer.replay()"
              ></button>
            </span>
          </ruby-aspect-frame>
        </sc-version>
      </sc-versions>

      <sc-section title="Blue-noise video">
        <ng-container *rubyLazy>
          <ruby-aspect-frame ratio="3/2">
            <figure
              class="px-media"
              rubyDither="blue-noise"
              trigger="none"
              [palette]="twoTone"
            >
              <video
                [src]="demo.loop"
                autoplay
                [muted]="true"
                loop
                playsinline
                aria-label="Drifting light blobs"
              ></video>
            </figure>
          </ruby-aspect-frame>
        </ng-container>
      </sc-section>

      <sc-section title="Algorithms">
        <ng-container *rubyLazy>
          <div class="px-grid algorithms">
            @for (a of algorithms; track a) {
              <div>
                <ruby-aspect-frame ratio="3/2">
                  <figure
                    class="px-media"
                    [rubyDither]="a"
                    trigger="none"
                  >
                    <img
                      [src]="demo.valley"
                      alt=""
                      width="960"
                      height="640"
                    />
                  </figure>
                </ruby-aspect-frame>
                <div class="px-cap">{{ a }}</div>
              </div>
            }
          </div>
        </ng-container>
      </sc-section>

      <sc-section title="Palettes">
        <ng-container *rubyLazy>
          <div class="px-grid">
            @for (p of palettes; track p.label) {
              <div>
                <ruby-aspect-frame ratio="3/2">
                  <figure
                    class="px-media"
                    rubyDither
                    trigger="none"
                    [palette]="p.value"
                  >
                    <img
                      [src]="demo.lake"
                      alt=""
                      width="960"
                      height="640"
                    />
                  </figure>
                </ruby-aspect-frame>
                <div class="px-cap">{{ p.label }}</div>
              </div>
            }
          </div>
        </ng-container>
      </sc-section>

      <sc-section title="Pixel sizes">
        <ng-container *rubyLazy>
          <div class="px-grid">
            @for (size of pixelSizes; track size) {
              <div>
                <ruby-aspect-frame ratio="3/2">
                  <figure
                    class="px-media"
                    rubyDither
                    trigger="none"
                    [pixel]="size"
                  >
                    <img
                      [src]="demo.lake"
                      alt=""
                      width="960"
                      height="640"
                    />
                  </figure>
                </ruby-aspect-frame>
                <div class="px-cap">{{ size }}</div>
              </div>
            }
          </div>
        </ng-container>
      </sc-section>

      <sc-section title="On scroll">
        <ng-container *rubyLazy>
          <ruby-aspect-frame ratio="16/7">
            <figure
              class="px-media"
              rubyDither="bayer8"
              trigger="scroll"
              pixel="3"
              [palette]="threeTone"
            >
              <img
                [src]="demo.valley"
                alt="Valley in evening light"
                width="960"
                height="640"
              />
            </figure>
          </ruby-aspect-frame>
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{ trigger: trigger(), pixel: pixel() }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Trigger
            <ruby-select
              [options]="triggerOptions"
              [value]="trigger()"
              (valueChange)="trigger.set($event ?? 'hover')"
              aria-label="Trigger"
          /></label>
          <label class="ctrl"
            >Pixel
            <ruby-select
              [options]="pixelOptions"
              [value]="pixel()"
              (valueChange)="pixel.set($event ?? '2')"
              aria-label="Pixel"
          /></label>
        </div>
        <ng-container *rubyLazy>
          <ruby-aspect-frame ratio="3/2">
            <figure
              class="px-media"
              rubyDither
              [trigger]="trigger()"
              [pixel]="pixel()"
            >
              <img
                [src]="demo.lake"
                alt="Boat on a glacier lake"
                width="960"
                height="640"
              />
            </figure>
          </ruby-aspect-frame>
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styleUrl: '../pixel-shared/pixel.scss',
  styles: `
    .algorithms {
      grid-template-columns: repeat(6, minmax(0, 1fr));
    }
  `,
})
export class PixelDitherPage {
  protected readonly demo = DEMO;
  protected readonly notch = NOTCH;
  protected readonly replayIcon = REPLAY_ICON;
  protected readonly algorithms = ALGORITHMS;
  protected readonly palettes = PALETTES;
  protected readonly pixelSizes = [1, 3, 6];
  protected readonly triggerOptions = pickOptions<PixelTrigger>([
    'hover',
    'view',
    'scroll',
    'none',
  ]);
  protected readonly pixelOptions = pickOptions(['1', '2', '3', '4', '6']);
  protected readonly trigger = signal<PixelTrigger>('hover');
  protected readonly pixel = signal('2');
  protected readonly threeTone = ['--page', '--ruby-700', '--fg'];
  protected readonly twoTone = ['--page', '--fg'];
}
