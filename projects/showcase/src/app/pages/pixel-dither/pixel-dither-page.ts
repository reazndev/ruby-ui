import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { DitherAlgorithm, PixelTrigger } from '@ruby/ui';
import { DEMO, DemoSource, NOTCH, PIXEL_IMPORTS, REPLAY_ICON, pickOptions } from '../pixel-shared/pixel-shared';

const ALGORITHMS: DitherAlgorithm[] = ['atkinson', 'floyd-steinberg', 'bayer2', 'bayer4', 'bayer8', 'blue-noise'];
const TONES: Record<string, readonly string[]> = {
  '2': ['--page', '--fg'],
  '3': ['--page', '--ruby-700', '--fg'],
  '4': ['--page', '--gray-600', '--ruby-700', '--fg'],
};

@Component({
  selector: 'sc-pixel-dither-page',
  imports: [PIXEL_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Dither" lede="Images, video and canvas dithered to a token palette.">
      <sc-versions>
        <sc-version name="Atkinson hover" label="default">
          <ru-aspect-frame ratio="1">
            <figure class="px-media" ruDither>
              <img [src]="demo.ring" alt="A ring around a red sphere" width="800" height="800" />
            </figure>
          </ru-aspect-frame>
        </sc-version>
        <sc-version name="Bayer dissolve" label='ruDither="bayer4" trigger="view"'>
          <ru-aspect-frame ratio="3/2" [shape]="notch" [shapeTarget]="replayButton">
            <figure class="px-media" ruDither="bayer4" trigger="view" pixel="3" [palette]="threeTone" #bayer="ruDither">
              <img [src]="demo.orbs" alt="Three spheres on a floor" width="960" height="640" />
            </figure>
            <span #replayButton ruFrameAction class="px-replay">
              <button ruIconButton round variant="raised" [icon]="replayIcon" aria-label="Replay" (click)="bayer.replay()"></button>
            </span>
          </ru-aspect-frame>
        </sc-version>
        <sc-version name="Blue-noise video" label='ruDither="blue-noise" trigger="none"'>
          <ru-aspect-frame ratio="3/2">
            <figure class="px-media" ruDither="blue-noise" trigger="none" [palette]="twoTone">
              <video [src]="demo.loop" autoplay [muted]="true" loop playsinline aria-label="Drifting light blobs"></video>
            </figure>
          </ru-aspect-frame>
        </sc-version>
      </sc-versions>

      <sc-section title="Algorithms">
        <div class="px-grid">
          @for (a of algorithms; track a) {
            <div>
              <ru-aspect-frame ratio="3/2">
            <figure class="px-media" [ruDither]="a" trigger="none">
              <img [src]="demo.dunes" alt="" width="960" height="640" />
            </figure>
              </ru-aspect-frame>
              <div class="px-cap">{{ a }}</div>
            </div>
          }
        </div>
      </sc-section>

      <sc-section title="Tweak">
        <div class="px-tweak">
          <ru-aspect-frame ratio="3/2">
            <figure class="px-media" [ruDither]="algorithm() ?? 'atkinson'" [trigger]="trigger()" [pixel]="pixel()" [palette]="palette()">
              @if (source() === 'video') {
                <video [src]="demo.loop" autoplay [muted]="true" loop playsinline aria-label="Drifting light blobs"></video>
              } @else {
                <img [src]="demo.orbs" alt="Three spheres on a floor" width="960" height="640" />
              }
            </figure>
          </ru-aspect-frame>
          <div class="px-controls">
            <ru-select [options]="algorithmOptions" [(value)]="algorithm" aria-label="Algorithm" />
            <ru-segmented [value]="trigger()" (valueChange)="trigger.set($event ?? 'hover')" aria-label="Trigger">
              <button ruToggle="hover">Hover</button>
              <button ruToggle="view">View</button>
              <button ruToggle="scroll">Scroll</button>
              <button ruToggle="none">None</button>
            </ru-segmented>
            <ru-segmented [value]="tones()" (valueChange)="tones.set($event ?? '4')" aria-label="Palette">
              <button ruToggle="2">2 tones</button>
              <button ruToggle="3">3 tones</button>
              <button ruToggle="4">4 tones</button>
            </ru-segmented>
            <ru-segmented [value]="source()" (valueChange)="source.set($event ?? 'image')" aria-label="Source">
              <button ruToggle="image">Image</button>
              <button ruToggle="video">Video</button>
            </ru-segmented>
            <ru-slider class="px-slider" label="Pixel" [min]="1" [max]="6" [(value)]="pixel" />
          </div>
        </div>
      </sc-section>

      <sc-section title="On scroll">
        <ru-aspect-frame ratio="16/7">
            <figure class="px-media" ruDither="bayer8" trigger="scroll" pixel="3" [palette]="threeTone">
              <img [src]="demo.dunes" alt="Dunes under a low sun" width="960" height="640" />
            </figure>
        </ru-aspect-frame>
      </sc-section>
    </sc-page>
  `,
  styleUrl: '../pixel-shared/pixel.scss',
})
export class PixelDitherPage {
  protected readonly demo = DEMO;
  protected readonly notch = NOTCH;
  protected readonly replayIcon = REPLAY_ICON;
  protected readonly algorithms = ALGORITHMS;
  protected readonly algorithmOptions = pickOptions(ALGORITHMS);
  protected readonly algorithm = signal<DitherAlgorithm | undefined>('atkinson');
  protected readonly trigger = signal<PixelTrigger>('hover');
  protected readonly tones = signal('4');
  protected readonly palette = computed(() => TONES[this.tones()]);
  protected readonly source = signal<DemoSource>('image');
  protected readonly pixel = signal(2);
  protected readonly threeTone = ['--page', '--ruby-700', '--fg'];
  protected readonly twoTone = ['--page', '--fg'];
}
