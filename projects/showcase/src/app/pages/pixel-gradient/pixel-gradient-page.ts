import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyGradient } from '@reazndev/ruby-ui/gradient';
import { pickOptions, PIXEL_IMPORTS } from '@showcase/pages/pixel-shared/pixel-shared';

/** Ground first, then shadow to light. */
const STOPS: Record<string, readonly string[]> = {
  '2': ['--page', '--ruby-700'],
  '3': ['--page', '--ruby-800', '--ruby-bright'],
  '5': ['--page', '--ruby-deep', '--ruby-800', '--ruby-700', '--ruby-bright'],
  // Only steps that stay the same in both themes: the scales flip their light end in dark mode.
  '8': [
    '--page',
    '--ruby-deep',
    '--ruby-800',
    '--ruby-700',
    '--ruby-bright',
    '--orange-800',
    '--orange-700',
    '--amber-700',
  ],
};

@Component({
  selector: 'sc-pixel-gradient-page',
  imports: [PIXEL_IMPORTS, RubyGradient],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Gradient"
      lede="Soft folds of color that rise from the ground and melt back into it. Any pixel effect can use it as its source."
    >
      <sc-section title="Color stops">
        <div class="px-grid">
          @for (n of stopCounts; track n) {
            <div>
              <ruby-aspect-frame ratio="16/9">
                <div class="px-media"
                  ><canvas
                    rubyGradient
                    [colors]="stopSets[n]"
                    [resolution]="0.5"
                  ></canvas
                ></div>
              </ruby-aspect-frame>
              <div class="px-cap">{{ n }} stops</div>
            </div>
          }
        </div>
      </sc-section>

      <sc-section title="Dither">
        <ng-container *rubyLazy>
          <ruby-aspect-frame ratio="16/9">
            <div
              class="px-media"
              rubyDither
              [palette]="ditherPalette"
            >
              <canvas
                rubyGradient
                [colors]="stopSets['5']"
                [grain]="0"
                [resolution]="0.5"
              ></canvas>
            </div>
          </ruby-aspect-frame>
        </ng-container>
      </sc-section>

      <sc-section title="ASCII">
        <ng-container *rubyLazy>
          <ruby-aspect-frame ratio="16/9">
            <div
              class="px-media"
              rubyAscii
              color="sampled"
              ><canvas
                rubyGradient
                [colors]="stopSets['5']"
                [grain]="0"
                [resolution]="0.5"
              ></canvas
            ></div>
          </ruby-aspect-frame>
        </ng-container>
      </sc-section>

      <sc-section title="Halftone">
        <ng-container *rubyLazy>
          <ruby-aspect-frame ratio="16/9">
            <div
              class="px-media"
              rubyPixelFx="halftone"
              ><canvas
                rubyGradient
                [colors]="stopSets['5']"
                [grain]="0"
                [resolution]="0.5"
              ></canvas
            ></div>
          </ruby-aspect-frame>
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{ grain: grain(), resolution: resolution() }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Grain
            <ruby-select
              [options]="grainOptions"
              [value]="grain()"
              (valueChange)="grain.set($event ?? '0.16')"
              aria-label="Grain"
          /></label>
          <label class="ctrl"
            >Resolution
            <ruby-select
              [options]="resolutionOptions"
              [value]="resolution()"
              (valueChange)="resolution.set($event ?? '')"
              aria-label="Resolution"
          /></label>
        </div>
        <ng-container *rubyLazy>
          <ruby-aspect-frame ratio="16/9">
            <div class="px-media"
              ><canvas
                rubyGradient
                [colors]="stopSets['5']"
                [grain]="grain()"
                [resolution]="resolution()"
              ></canvas
            ></div>
          </ruby-aspect-frame>
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styleUrl: '../pixel-shared/pixel.scss',
})
export class PixelGradientPage {
  protected readonly stopSets = STOPS;
  protected readonly stopCounts = Object.keys(STOPS);
  protected readonly grainOptions = pickOptions(['0', '0.16', '0.5', '1']);
  protected readonly resolutionOptions = [
    { value: '', label: 'Full' },
    { value: '0.5', label: 'Half' },
    { value: '0.25', label: 'Quarter' },
  ];
  protected readonly grain = signal('0.16');
  protected readonly resolution = signal('');
  protected readonly ditherPalette = ['--page', '--ruby-deep', '--ruby-700', '--ruby-bright'];
}
