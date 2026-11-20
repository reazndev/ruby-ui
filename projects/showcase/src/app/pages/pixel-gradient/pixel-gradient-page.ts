import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RuGradient, RuSegmented, RuSlider, RuToggle } from '@ruby/ui';
import { PIXEL_IMPORTS } from '../pixel-shared/pixel-shared';

/** Ground first, then shadow to light. */
const STOPS: Record<string, readonly string[]> = {
  '2': ['--page', '--ruby-700'],
  '3': ['--page', '--ruby-800', '--ruby-bright'],
  '5': ['--page', '--ruby-deep', '--ruby-800', '--ruby-700', '--ruby-bright'],
  '8': ['--page', '--ruby-deep', '--ruby-900', '--ruby-800', '--ruby-700', '--ruby-bright', '--orange-600', '--orange-400'],
};

type Effect = 'none' | 'dither' | 'ascii' | 'halftone';

@Component({
  selector: 'sc-pixel-gradient-page',
  imports: [PIXEL_IMPORTS, RuGradient, RuSegmented, RuToggle, RuSlider],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Gradient" lede="Soft folds of color that rise from the ground and melt back into it. Any pixel effect can use it as its source.">
      <sc-section title="Tweak">
        <div class="tweak">
          <ru-aspect-frame ratio="16/9">
            @switch (effect()) {
              @case ('dither') {
                <div class="px-media" ruDither [palette]="ditherPalette">
                  <canvas ruGradient [colors]="colors()" [grain]="0" [resolution]="0.5"></canvas>
                </div>
              }
              @case ('ascii') {
                <div class="px-media" ruAscii color="sampled"><canvas ruGradient [colors]="colors()" [grain]="0" [resolution]="0.5"></canvas></div>
              }
              @case ('halftone') {
                <div class="px-media" ruPixelFx="halftone"><canvas ruGradient [colors]="colors()" [grain]="0" [resolution]="0.5"></canvas></div>
              }
              @default {
                <div class="px-media"><canvas ruGradient [colors]="colors()" [grain]="grain()" [resolution]="resolution()"></canvas></div>
              }
            }
          </ru-aspect-frame>
          <div class="controls">
            <ru-segmented [value]="stops()" (valueChange)="stops.set($event ?? '5')" aria-label="Color stops">
              @for (n of stopCounts; track n) {
                <button [ruToggle]="n">{{ n }} stops</button>
              }
            </ru-segmented>
            <ru-segmented [value]="effect()" (valueChange)="effect.set($event ?? 'none')" aria-label="Effect on top">
              <button ruToggle="none">Plain</button>
              <button ruToggle="dither">Dither</button>
              <button ruToggle="ascii">ASCII</button>
              <button ruToggle="halftone">Halftone</button>
            </ru-segmented>
            @if (effect() === 'none') {
              <ru-segmented [value]="resolutionName()" (valueChange)="resolutionName.set($event ?? 'full')" aria-label="Resolution">
                <button ruToggle="full">Full</button>
                <button ruToggle="half">Half</button>
                <button ruToggle="quarter">Quarter</button>
              </ru-segmented>
              <ru-slider class="grain" label="Grain" [min]="0" [max]="1" [step]="0.02" [(value)]="grain" />
            }
          </div>
        </div>
      </sc-section>
    </sc-page>
  `,
  styleUrl: '../pixel-shared/pixel.scss',
  styles: `
    .tweak { display: flex; flex-direction: column; gap: 16px; width: 100%; }
    .controls { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
    .grain { width: min(240px, 100%); }
  `,
})
export class PixelGradientPage {
  protected readonly stopCounts = Object.keys(STOPS);
  protected readonly stops = signal('5');
  protected readonly colors = computed(() => STOPS[this.stops()]);
  protected readonly effect = signal<Effect>('none');
  protected readonly grain = signal(0.16);
  protected readonly resolutionName = signal<'full' | 'half' | 'quarter'>('full');
  protected readonly resolution = computed(() => ({ full: undefined, half: 0.5, quarter: 0.25 })[this.resolutionName()]);
  protected readonly ditherPalette = ['--page', '--ruby-deep', '--ruby-700', '--ruby-bright'];
}
