import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { type PixelFxMode, type PixelFxOptions } from '@reazndev/ruby-ui/pixel';
import { DEMO, pickOptions, PIXEL_IMPORTS } from '@showcase/pages/pixel-shared/pixel-shared';

const LOOKS: Array<{ mode: PixelFxMode; label: string; cell: number }> = [
  { mode: 'led', label: 'LED', cell: 8 },
  { mode: 'sketch', label: 'Sketch', cell: 6 },
  { mode: 'film', label: 'Film', cell: 6 },
  { mode: 'paint', label: 'Paint', cell: 10 },
];

@Component({
  selector: 'sc-pixel-shader-page',
  imports: [PIXEL_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Shaders"
      lede="Eighteen looks over any image, video or canvas: pixel art, tape and film, colour maps and distortions."
    >
      <sc-versions>
        <sc-version
          name="Halftone lens"
          label="default"
        >
          <ruby-aspect-frame ratio="1">
            <figure
              class="px-media"
              rubyPixelFx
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
          name="Pixelate hover"
          label='rubyPixelFx="pixelate" trigger="hover"'
        >
          <ruby-aspect-frame ratio="3/2">
            <figure
              class="px-media"
              rubyPixelFx="pixelate"
              cell="14"
              trigger="hover"
              [pointer]="false"
            >
              <img
                [src]="demo.lake"
                alt="Boat on a glacier lake"
                width="960"
                height="640"
              />
            </figure>
          </ruby-aspect-frame>
        </sc-version>
      </sc-versions>

      <sc-section title="CRT bulge">
        <ng-container *rubyLazy>
          <ruby-aspect-frame ratio="3/2">
            <figure
              class="px-media"
              rubyPixelFx="crt"
              cell="4"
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

      <sc-section title="VHS tape">
        <ng-container *rubyLazy>
          <ruby-aspect-frame ratio="3/2">
            <figure
              class="px-media"
              rubyPixelFx="vhs"
              cell="4"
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

      <sc-section title="Glitch">
        <ng-container *rubyLazy>
          <ruby-aspect-frame ratio="3/2">
            <figure
              class="px-media"
              rubyPixelFx="glitch"
              cell="5"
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

      <sc-section title="Liquid ripple">
        <ng-container *rubyLazy>
          <ruby-aspect-frame ratio="1">
            <figure
              class="px-media"
              rubyPixelFx="liquid"
            >
              <img
                [src]="demo.peak"
                alt="Snow peak at dusk"
                width="720"
                height="900"
              />
            </figure>
          </ruby-aspect-frame>
        </ng-container>
      </sc-section>

      <sc-section title="More looks">
        <ng-container *rubyLazy>
          <div class="px-grid">
            @for (look of looks; track look.mode) {
              <div>
                <ruby-aspect-frame ratio="3/2">
                  <figure
                    class="px-media"
                    [rubyPixelFx]="look.mode"
                    [cell]="look.cell"
                    [pointer]="false"
                  >
                    <img
                      [src]="demo.lake"
                      alt=""
                      width="960"
                      height="640"
                    />
                  </figure>
                </ruby-aspect-frame>
                <div class="px-cap">{{ look.label }}</div>
              </div>
            }
          </div>
        </ng-container>
      </sc-section>

      <sc-section title="Inks">
        <ng-container *rubyLazy>
          <div class="px-grid">
            @for (ink of inks; track ink.value) {
              <div>
                <ruby-aspect-frame ratio="3/2">
                  <figure
                    class="px-media"
                    rubyPixelFx
                    [color]="ink.value"
                    [pointer]="false"
                  >
                    <img
                      [src]="demo.lake"
                      alt=""
                      width="960"
                      height="640"
                    />
                  </figure>
                </ruby-aspect-frame>
                <div class="px-cap">{{ ink.label }}</div>
              </div>
            }
          </div>
        </ng-container>
      </sc-section>

      <sc-section title="On scroll">
        <ng-container *rubyLazy>
          <div class="px-grid two">
            <ruby-aspect-frame ratio="3/2">
              <figure
                class="px-media"
                rubyPixelFx="pixelate"
                cell="16"
                trigger="scroll"
                [pointer]="false"
              >
                <img
                  [src]="demo.valley"
                  alt="Valley in evening light"
                  width="960"
                  height="640"
                />
              </figure>
            </ruby-aspect-frame>
            <ruby-aspect-frame ratio="3/2">
              <figure
                class="px-media"
                rubyPixelFx
                cell="8"
                color="sampled"
                trigger="scroll"
                [pointer]="false"
              >
                <img
                  [src]="demo.lake"
                  alt="Boat on a glacier lake"
                  width="960"
                  height="640"
                />
              </figure>
            </ruby-aspect-frame>
          </div>
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{ color: color(), trigger: trigger(), cell: cell(), pointer: pointer() }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Ink
            <ruby-select
              [options]="inkOptions"
              [value]="color()"
              (valueChange)="color.set($event ?? '--fg')"
              aria-label="Ink"
          /></label>
          <label class="ctrl"
            >Trigger
            <ruby-select
              [options]="triggerOptions"
              [value]="trigger()"
              (valueChange)="trigger.set($event ?? 'none')"
              aria-label="Trigger"
          /></label>
          <label class="ctrl"
            >Cell
            <ruby-select
              [options]="cellOptions"
              [value]="cell()"
              (valueChange)="cell.set($event ?? '7')"
              aria-label="Cell"
          /></label>
          <ruby-switch [(checked)]="pointer">Pointer lens</ruby-switch>
        </div>
        <ng-container *rubyLazy>
          <ruby-aspect-frame ratio="3/2">
            <figure
              class="px-media"
              rubyPixelFx
              [color]="color()"
              [trigger]="trigger()"
              [cell]="cell()"
              [pointer]="pointer()"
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
})
export class PixelShaderPage {
  protected readonly demo = DEMO;
  protected readonly looks = LOOKS;
  protected readonly inks = [
    { value: '--fg', label: 'Ink' },
    { value: '--ruby-700', label: 'Ruby' },
    { value: 'sampled', label: 'Sampled' },
  ];
  protected readonly inkOptions = pickOptions(
    this.inks.map((i) => i.value),
    (v) => this.inks.find((i) => i.value === v)!.label,
  );
  protected readonly triggerOptions = pickOptions<NonNullable<PixelFxOptions['trigger']>>([
    'none',
    'hover',
    'scroll',
  ]);
  protected readonly cellOptions = pickOptions(['3', '4', '7', '10', '14', '20']);
  protected readonly color = signal('--fg');
  protected readonly trigger = signal<PixelFxOptions['trigger']>('none');
  protected readonly cell = signal('7');
  protected readonly pointer = signal(true);
}
