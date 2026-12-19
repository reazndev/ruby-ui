import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyLivingAscii } from '@reazndev/ruby-ui/pixel';
import { DEMO, pickOptions, PIXEL_IMPORTS } from '@showcase/pages/pixel-shared/pixel-shared';

const WINDS = ['0', '45', '90', '135', '180', 'auto'] as const;
type Wind = (typeof WINDS)[number];
const WIND_LABELS: Record<Wind, string> = {
  auto: 'Wind follows the texture',
  '0': 'Wind blows right',
  '45': 'Wind blows up and right',
  '90': 'Wind blows up',
  '135': 'Wind blows up and left',
  '180': 'Wind blows left',
};

@Component({
  selector: 'sc-pixel-living-ascii-page',
  imports: [PIXEL_IMPORTS, RubyLivingAscii],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Living ASCII"
      lede="A still picture rebuilt as swaying strands, drawn as strokes that turn with the strands."
    >
      <sc-versions>
        <sc-version
          name="Grass"
          label="default"
        >
          <ruby-aspect-frame ratio="4/5">
            <figure
              class="px-media"
              rubyLivingAscii
            >
              <img
                [src]="demo.grass"
                alt="A meadow of tall grass"
                width="640"
                height="1050"
              />
            </figure>
          </ruby-aspect-frame>
        </sc-version>
        <sc-version
          name="Strands"
          label='rubyLivingAscii="strands"'
        >
          <ruby-aspect-frame ratio="4/5">
            <figure
              class="px-media"
              rubyLivingAscii="strands"
            >
              <img
                [src]="demo.grass"
                alt="A meadow of tall grass"
                width="640"
                height="1050"
              />
            </figure>
          </ruby-aspect-frame>
        </sc-version>
      </sc-versions>

      <sc-section title="Photo">
        <ng-container *rubyLazy>
          <ruby-aspect-frame ratio="3/2">
            <figure
              class="px-media"
              rubyLivingAscii
              wind="20"
              sway="0.6"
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

      <sc-section title="Wind">
        <ng-container *rubyLazy>
          <div class="px-grid">
            @for (w of winds; track w) {
              <div>
                <ruby-aspect-frame ratio="3/2">
                  <figure
                    class="px-media"
                    rubyLivingAscii
                    [wind]="w"
                    [pointer]="false"
                  >
                    <img
                      [src]="demo.grass"
                      alt="A meadow of tall grass"
                      width="640"
                      height="1050"
                    />
                  </figure>
                </ruby-aspect-frame>
                <div class="px-cap">{{ windLabels[w] }}</div>
              </div>
            }
          </div>
        </ng-container>
      </sc-section>

      <sc-section title="Sway">
        <ng-container *rubyLazy>
          <div class="px-grid">
            @for (amount of swayAmounts; track amount) {
              <div>
                <ruby-aspect-frame ratio="3/2">
                  <figure
                    class="px-media"
                    rubyLivingAscii
                    [sway]="amount"
                    [pointer]="false"
                  >
                    <img
                      [src]="demo.grass"
                      alt="A meadow of tall grass"
                      width="640"
                      height="1050"
                    />
                  </figure>
                </ruby-aspect-frame>
                <div class="px-cap">{{ amount }}</div>
              </div>
            }
          </div>
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{ sway: sway(), wind: wind(), pointer: pointer() }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Sway
            <ruby-select
              [options]="swayOptions"
              [value]="sway()"
              (valueChange)="sway.set($event ?? '1')"
              aria-label="Sway"
          /></label>
          <label class="ctrl"
            >Wind
            <ruby-select
              [options]="windOptions"
              [value]="wind()"
              (valueChange)="wind.set($event ?? 'auto')"
              aria-label="Wind"
          /></label>
          <ruby-switch [(checked)]="pointer">Pointer brushes</ruby-switch>
        </div>
        <ng-container *rubyLazy>
          <ruby-aspect-frame ratio="3/2">
            <figure
              class="px-media"
              rubyLivingAscii
              [sway]="sway()"
              [wind]="wind()"
              [pointer]="pointer()"
            >
              <img
                [src]="demo.grass"
                alt="A meadow of tall grass"
                width="640"
                height="1050"
              />
            </figure>
          </ruby-aspect-frame>
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styleUrl: '../pixel-shared/pixel.scss',
})
export class PixelLivingAsciiPage {
  protected readonly demo = DEMO;
  protected readonly windLabels = WIND_LABELS;
  protected readonly winds: Wind[] = WINDS.filter(
    (wind) => wind === '0' || wind === '90' || wind === '180',
  );
  protected readonly swayAmounts = [0.3, 1, 2];
  protected readonly windOptions = pickOptions(WINDS, (w) => WIND_LABELS[w]);
  protected readonly swayOptions = pickOptions(['0', '0.5', '1', '1.5', '2']);
  protected readonly sway = signal('1');
  protected readonly wind = signal<Wind>('auto');
  protected readonly pointer = signal(true);
}
