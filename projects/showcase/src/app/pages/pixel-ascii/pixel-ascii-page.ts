import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { ASCII_RAMP, AsciiOptions } from '@ruby/ui';
import { DEMO, DemoSource, NOTCH, PIXEL_IMPORTS, REPLAY_ICON } from '../pixel-shared/pixel-shared';

const BLOCKS = ' .·:░▒▓█';

@Component({
  selector: 'sc-pixel-ascii-page',
  imports: [PIXEL_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="ASCII" lede="Images, video and canvas drawn as characters.">
      <sc-versions>
        <sc-version name="Color ripple" label="default">
          <ru-aspect-frame ratio="1">
            <figure class="px-media" ruAscii>
              <img [src]="demo.ring" alt="A ring around a red sphere" width="800" height="800" />
            </figure>
          </ru-aspect-frame>
        </sc-version>
        <sc-version name="Scramble in" label='trigger="view" color="--fg"'>
          <ru-aspect-frame ratio="3/2" [shape]="notch" [shapeTarget]="replayButton">
            <figure class="px-media" ruAscii trigger="view" color="--fg" cell="10" [pointer]="false" #scramble="ruAscii">
              <img [src]="demo.dunes" alt="Dunes under a low sun" width="960" height="640" />
            </figure>
            <span #replayButton ruFrameAction class="px-replay">
              <button ruIconButton round variant="raised" [icon]="replayIcon" aria-label="Replay" (click)="scramble.replay()"></button>
            </span>
          </ru-aspect-frame>
        </sc-version>
        <sc-version name="Ruby video" label='trigger="hover" color="--ruby-900"'>
          <ru-aspect-frame ratio="3/2">
            <figure class="px-media" [ruAscii]="blocks" trigger="hover" color="--ruby-900" cell="8" [pointer]="false">
              <video [src]="demo.loop" autoplay [muted]="true" loop playsinline aria-label="Drifting light blobs"></video>
            </figure>
          </ru-aspect-frame>
        </sc-version>
      </sc-versions>

      <sc-section title="Tweak">
        <div class="px-tweak">
          <ru-aspect-frame ratio="3/2">
            <figure class="px-media" [ruAscii]="ramp()" [cell]="cell()" [color]="color()" [trigger]="trigger()" [pointer]="pointer()">
              @if (source() === 'video') {
                <video [src]="demo.loop" autoplay [muted]="true" loop playsinline aria-label="Drifting light blobs"></video>
              } @else {
                <img [src]="demo.ring" alt="A ring around a red sphere" width="800" height="800" />
              }
            </figure>
          </ru-aspect-frame>
          <div class="px-controls">
            <ru-segmented [value]="rampName()" (valueChange)="rampName.set($event ?? 'classic')" aria-label="Characters">
              <button ruToggle="classic">Classic</button>
              <button ruToggle="blocks">Blocks</button>
            </ru-segmented>
            <ru-segmented [value]="color()" (valueChange)="color.set($event ?? 'sampled')" aria-label="Color">
              <button ruToggle="sampled">Sampled</button>
              <button ruToggle="--fg">Ink</button>
              <button ruToggle="--ruby-900">Ruby</button>
            </ru-segmented>
            <ru-segmented [value]="trigger()" (valueChange)="trigger.set($event ?? 'none')" aria-label="Trigger">
              <button ruToggle="none">None</button>
              <button ruToggle="view">View</button>
              <button ruToggle="hover">Hover</button>
            </ru-segmented>
            <ru-segmented [value]="source()" (valueChange)="source.set($event ?? 'image')" aria-label="Source">
              <button ruToggle="image">Image</button>
              <button ruToggle="video">Video</button>
            </ru-segmented>
            <ru-slider class="px-slider" label="Cell" [min]="6" [max]="18" [(value)]="cell" />
            <ru-switch [(checked)]="pointer">Pointer ripple</ru-switch>
          </div>
        </div>
      </sc-section>
    </sc-page>
  `,
  styleUrl: '../pixel-shared/pixel.scss',
})
export class PixelAsciiPage {
  protected readonly demo = DEMO;
  protected readonly notch = NOTCH;
  protected readonly replayIcon = REPLAY_ICON;
  protected readonly blocks = BLOCKS;
  protected readonly rampName = signal<'classic' | 'blocks'>('classic');
  protected readonly ramp = computed(() => (this.rampName() === 'blocks' ? BLOCKS : ASCII_RAMP));
  protected readonly color = signal('sampled');
  protected readonly trigger = signal<AsciiOptions['trigger']>('none');
  protected readonly source = signal<DemoSource>('image');
  protected readonly cell = signal(9);
  protected readonly pointer = signal(true);
}
