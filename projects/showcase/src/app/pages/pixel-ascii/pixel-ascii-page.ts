import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { ASCII_RAMP, AsciiOptions } from '@reazndev/ruby-ui/pixel';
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
          <ruby-aspect-frame ratio="1">
            <figure class="px-media" rubyAscii>
              <img [src]="demo.ring" alt="A ring around a red sphere" width="800" height="800" />
            </figure>
          </ruby-aspect-frame>
        </sc-version>
        <sc-version name="Scramble in" label='trigger="view" color="--fg"'>
          <ruby-aspect-frame ratio="3/2" [shape]="notch" [shapeTarget]="replayButton">
            <figure class="px-media" rubyAscii trigger="view" color="--fg" cell="10" [pointer]="false" #scramble="rubyAscii">
              <img [src]="demo.dunes" alt="Dunes under a low sun" width="960" height="640" />
            </figure>
            <span #replayButton rubyFrameAction class="px-replay">
              <button rubyIconButton round variant="float" [icon]="replayIcon" aria-label="Replay" (click)="scramble.replay()"></button>
            </span>
          </ruby-aspect-frame>
        </sc-version>
        <sc-version name="Ruby video" label='trigger="hover" color="--ruby-900"'>
          <ruby-aspect-frame ratio="3/2">
            <figure class="px-media" [rubyAscii]="blocks" trigger="hover" color="--ruby-900" cell="8" [pointer]="false">
              <video [src]="demo.loop" autoplay [muted]="true" loop playsinline aria-label="Drifting light blobs"></video>
            </figure>
          </ruby-aspect-frame>
        </sc-version>
      </sc-versions>

      <sc-section title="Tweak">
        <div class="tweak-controls">
          <ruby-segmented [value]="rampName()" (valueChange)="rampName.set($event ?? 'classic')" aria-label="Characters">
            <button rubyToggle="classic">Classic</button>
            <button rubyToggle="blocks">Blocks</button>
          </ruby-segmented>
          <ruby-segmented [value]="color()" (valueChange)="color.set($event ?? 'sampled')" aria-label="Color">
            <button rubyToggle="sampled">Sampled</button>
            <button rubyToggle="--fg">Ink</button>
            <button rubyToggle="--ruby-900">Ruby</button>
          </ruby-segmented>
          <ruby-segmented [value]="trigger()" (valueChange)="trigger.set($event ?? 'none')" aria-label="Trigger">
            <button rubyToggle="none">None</button>
            <button rubyToggle="view">View</button>
            <button rubyToggle="hover">Hover</button>
          </ruby-segmented>
          <ruby-segmented [value]="source()" (valueChange)="source.set($event ?? 'image')" aria-label="Source">
            <button rubyToggle="image">Image</button>
            <button rubyToggle="video">Video</button>
          </ruby-segmented>
          <sc-tweak-slider label="Cell" [min]="6" [max]="18" [(value)]="cell" />
          <ruby-switch [(checked)]="pointer">Pointer ripple</ruby-switch>
        </div>
        <div class="tweak">
          <ruby-aspect-frame ratio="3/2">
            <figure class="px-media" [rubyAscii]="ramp()" [cell]="cell()" [color]="color()" [trigger]="trigger()" [pointer]="pointer()">
              @if (source() === 'video') {
                <video [src]="demo.loop" autoplay [muted]="true" loop playsinline aria-label="Drifting light blobs"></video>
              } @else {
                <img [src]="demo.ring" alt="A ring around a red sphere" width="800" height="800" />
              }
            </figure>
          </ruby-aspect-frame>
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
