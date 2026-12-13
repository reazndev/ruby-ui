import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { DitherAlgorithm, PixelTrigger } from '@reazndev/ruby-ui/pixel';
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
          <ruby-aspect-frame ratio="1">
            <figure class="px-media" rubyDither>
              <img [src]="demo.ring" alt="A ring around a red sphere" width="800" height="800" />
            </figure>
          </ruby-aspect-frame>
        </sc-version>
        <sc-version name="Bayer dissolve" label='rubyDither="bayer4" trigger="view"'>
          <ruby-aspect-frame ratio="3/2" [shape]="notch" [shapeTarget]="replayButton">
            <figure class="px-media" rubyDither="bayer4" trigger="view" pixel="3" [palette]="threeTone" #bayer="rubyDither">
              <img [src]="demo.orbs" alt="Three spheres on a floor" width="960" height="640" />
            </figure>
            <span #replayButton rubyFrameAction class="px-replay">
              <button rubyIconButton round variant="float" [icon]="replayIcon" aria-label="Replay" (click)="bayer.replay()"></button>
            </span>
          </ruby-aspect-frame>
        </sc-version>
        <sc-version name="Blue-noise video" label='rubyDither="blue-noise" trigger="none"'>
          <ruby-aspect-frame ratio="3/2">
            <figure class="px-media" rubyDither="blue-noise" trigger="none" [palette]="twoTone">
              <video [src]="demo.loop" autoplay [muted]="true" loop playsinline aria-label="Drifting light blobs"></video>
            </figure>
          </ruby-aspect-frame>
        </sc-version>
      </sc-versions>

      <sc-section title="Algorithms">
        <div class="px-grid">
          @for (a of algorithms; track a) {
            <div>
              <ruby-aspect-frame ratio="3/2">
            <figure class="px-media" [rubyDither]="a" trigger="none">
              <img [src]="demo.dunes" alt="" width="960" height="640" />
            </figure>
              </ruby-aspect-frame>
              <div class="px-cap">{{ a }}</div>
            </div>
          }
        </div>
      </sc-section>

      <sc-section title="Tweak">
        <div class="tweak-controls">
          <ruby-select [options]="algorithmOptions" [(value)]="algorithm" aria-label="Algorithm" />
          <ruby-segmented [value]="trigger()" (valueChange)="trigger.set($event ?? 'hover')" aria-label="Trigger">
            <button rubyToggle="hover">Hover</button>
            <button rubyToggle="view">View</button>
            <button rubyToggle="scroll">Scroll</button>
            <button rubyToggle="none">None</button>
          </ruby-segmented>
          <ruby-segmented [value]="tones()" (valueChange)="tones.set($event ?? '4')" aria-label="Palette">
            <button rubyToggle="2">2 tones</button>
            <button rubyToggle="3">3 tones</button>
            <button rubyToggle="4">4 tones</button>
          </ruby-segmented>
          <ruby-segmented [value]="source()" (valueChange)="source.set($event ?? 'image')" aria-label="Source">
            <button rubyToggle="image">Image</button>
            <button rubyToggle="video">Video</button>
          </ruby-segmented>
          <sc-tweak-slider label="Pixel" [min]="1" [max]="6" [(value)]="pixel" />
        </div>
        <div class="tweak">
          <ruby-aspect-frame ratio="3/2">
            <figure class="px-media" [rubyDither]="algorithm() ?? 'atkinson'" [trigger]="trigger()" [pixel]="pixel()" [palette]="palette()">
              @if (source() === 'video') {
                <video [src]="demo.loop" autoplay [muted]="true" loop playsinline aria-label="Drifting light blobs"></video>
              } @else {
                <img [src]="demo.orbs" alt="Three spheres on a floor" width="960" height="640" />
              }
            </figure>
          </ruby-aspect-frame>
        </div>
      </sc-section>

      <sc-section title="On scroll">
        <ruby-aspect-frame ratio="16/7">
            <figure class="px-media" rubyDither="bayer8" trigger="scroll" pixel="3" [palette]="threeTone">
              <img [src]="demo.dunes" alt="Dunes under a low sun" width="960" height="640" />
            </figure>
        </ruby-aspect-frame>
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
