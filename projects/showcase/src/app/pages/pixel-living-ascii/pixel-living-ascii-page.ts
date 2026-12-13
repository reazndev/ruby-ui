import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { LivingAsciiMode, RubyLivingAscii } from '@reazndev/ruby-ui/pixel';
import { DEMO, PIXEL_IMPORTS, pickOptions } from '../pixel-shared/pixel-shared';

type Wind = 'auto' | '0' | '45' | '90' | '135' | '180';
const WIND_LABELS: Record<Wind, string> = {
  auto: 'Wind follows the texture',
  '0': 'Wind blows right',
  '45': 'Wind blows up and right',
  '90': 'Wind blows up',
  '135': 'Wind blows up and left',
  '180': 'Wind blows left',
};
const WINDS = Object.keys(WIND_LABELS) as Wind[];

@Component({
  selector: 'sc-pixel-living-ascii-page',
  imports: [PIXEL_IMPORTS, RubyLivingAscii],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Living ASCII" lede="A still picture rebuilt as swaying strands, drawn as strokes that turn with the strands.">
      <sc-versions>
        <sc-version name="Grass" label="default">
          <ruby-aspect-frame ratio="4/5">
            <figure class="px-media" rubyLivingAscii>
              <img [src]="demo.grass" alt="A meadow of tall grass" width="640" height="1050" />
            </figure>
          </ruby-aspect-frame>
        </sc-version>
        <sc-version name="Strands" label='rubyLivingAscii="strands"'>
          <ruby-aspect-frame ratio="4/5">
            <figure class="px-media" rubyLivingAscii="strands">
              <img [src]="demo.grass" alt="A meadow of tall grass" width="640" height="1050" />
            </figure>
          </ruby-aspect-frame>
        </sc-version>
        <sc-version name="Dunes" label='wind="20" sway="0.6"'>
          <ruby-aspect-frame ratio="3/2">
            <figure class="px-media" rubyLivingAscii wind="20" sway="0.6">
              <img [src]="demo.dunes" alt="Dunes under a low sun" width="960" height="640" />
            </figure>
          </ruby-aspect-frame>
        </sc-version>
      </sc-versions>

      <sc-section title="Tweak">
        <div class="tweak-controls">
          <ruby-segmented [value]="mode()" (valueChange)="mode.set($event ?? 'ascii')" aria-label="Mode">
            <button rubyToggle="ascii">ASCII</button>
            <button rubyToggle="strands">Strands</button>
          </ruby-segmented>
          <sc-tweak-slider label="Sway" [min]="0" [max]="2" [step]="0.1" [(value)]="sway" />
          <ruby-select [options]="windOptions" [value]="windName()" (valueChange)="windName.set($event ?? 'auto')" aria-label="Wind" />
          <ruby-switch [(checked)]="pointer">Pointer brushes</ruby-switch>
        </div>
        <div class="tweak">
          <ruby-aspect-frame ratio="3/2">
            <figure class="px-media" [rubyLivingAscii]="mode()" [wind]="wind()" [sway]="sway()" [pointer]="pointer()">
              <img [src]="demo.grass" alt="A meadow of tall grass" width="640" height="1050" />
            </figure>
          </ruby-aspect-frame>
        </div>
      </sc-section>
    </sc-page>
  `,
  styleUrl: '../pixel-shared/pixel.scss',
})
export class PixelLivingAsciiPage {
  protected readonly demo = DEMO;
  protected readonly mode = signal<LivingAsciiMode>('ascii');
  protected readonly sway = signal(1);
  protected readonly windOptions = pickOptions(WINDS, (w) => WIND_LABELS[w]);
  protected readonly windName = signal<Wind>('auto');
  protected readonly wind = computed(() => (this.windName() === 'auto' ? 'auto' : Number(this.windName())));
  protected readonly pointer = signal(true);
}
