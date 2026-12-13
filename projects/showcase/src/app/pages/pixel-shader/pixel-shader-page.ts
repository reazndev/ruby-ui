import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { PIXEL_FX_MODES, PixelFxMode, PixelFxOptions } from '@reazndev/ruby-ui/pixel';
import { DEMO, DemoSource, PIXEL_IMPORTS, pickOptions } from '../pixel-shared/pixel-shared';

const ACRONYMS: Partial<Record<PixelFxMode, string>> = { crt: 'CRT', vhs: 'VHS', led: 'LED', xray: 'X-ray' };

/** The scale each look reads best at, set when the Tweak section switches to it. */
const CELL: Partial<Record<PixelFxMode, number>> = { pixelate: 14, hex: 14, crt: 4, vhs: 4, film: 6, chromatic: 4, led: 8, sketch: 6, paint: 10 };

@Component({
  selector: 'sc-pixel-shader-page',
  imports: [PIXEL_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Shaders" lede="Eighteen looks over any image, video or canvas: pixel art, tape and film, colour maps and distortions.">
      <sc-versions>
        <sc-version name="Halftone lens" label="default">
          <ruby-aspect-frame ratio="1">
            <figure class="px-media" rubyPixelFx>
              <img [src]="demo.ring" alt="A ring around a red sphere" width="800" height="800" />
            </figure>
          </ruby-aspect-frame>
        </sc-version>
        <sc-version name="Pixelate hover" label='rubyPixelFx="pixelate" trigger="hover"'>
          <ruby-aspect-frame ratio="3/2">
            <figure class="px-media" rubyPixelFx="pixelate" cell="14" trigger="hover" [pointer]="false">
              <img [src]="demo.orbs" alt="Three spheres on a floor" width="960" height="640" />
            </figure>
          </ruby-aspect-frame>
        </sc-version>
        <sc-version name="CRT bulge" label='rubyPixelFx="crt"'>
          <ruby-aspect-frame ratio="3/2">
            <figure class="px-media" rubyPixelFx="crt" cell="4">
              <video [src]="demo.loop" autoplay [muted]="true" loop playsinline aria-label="Drifting light blobs"></video>
            </figure>
          </ruby-aspect-frame>
        </sc-version>
        <sc-version name="VHS tape" label='rubyPixelFx="vhs"'>
          <ruby-aspect-frame ratio="3/2">
            <figure class="px-media" rubyPixelFx="vhs" cell="4">
              <video [src]="demo.loop" autoplay [muted]="true" loop playsinline aria-label="Drifting light blobs"></video>
            </figure>
          </ruby-aspect-frame>
        </sc-version>
        <sc-version name="Glitch" label='rubyPixelFx="glitch"'>
          <ruby-aspect-frame ratio="3/2">
            <figure class="px-media" rubyPixelFx="glitch" cell="5">
              <img [src]="demo.orbs" alt="Three spheres on a floor" width="960" height="640" />
            </figure>
          </ruby-aspect-frame>
        </sc-version>
        <sc-version name="Liquid ripple" label='rubyPixelFx="liquid"'>
          <ruby-aspect-frame ratio="1">
            <figure class="px-media" rubyPixelFx="liquid">
              <img [src]="demo.ring" alt="A ring around a red sphere" width="800" height="800" />
            </figure>
          </ruby-aspect-frame>
        </sc-version>
      </sc-versions>

      <sc-section title="Tweak">
        <div class="tweak-controls">
          <ruby-select [options]="modeOptions" [value]="mode()" (valueChange)="pick($event ?? null)" aria-label="Look" />
          <ruby-segmented [value]="color()" (valueChange)="color.set($event ?? '--fg')" aria-label="Ink">
            <button rubyToggle="--fg">Ink</button>
            <button rubyToggle="--ruby-700">Ruby</button>
            <button rubyToggle="sampled">Sampled</button>
          </ruby-segmented>
          <ruby-segmented [value]="trigger()" (valueChange)="trigger.set($event ?? 'none')" aria-label="Trigger">
            <button rubyToggle="none">None</button>
            <button rubyToggle="hover">Hover</button>
            <button rubyToggle="scroll">Scroll</button>
          </ruby-segmented>
          <ruby-segmented [value]="source()" (valueChange)="source.set($event ?? 'image')" aria-label="Source">
            <button rubyToggle="image">Image</button>
            <button rubyToggle="video">Video</button>
          </ruby-segmented>
          <sc-tweak-slider label="Cell" [min]="3" [max]="20" [(value)]="cell" />
          <ruby-switch [(checked)]="pointer">Pointer lens</ruby-switch>
        </div>
        <div class="tweak">
          <ruby-aspect-frame ratio="3/2">
            <figure class="px-media" [rubyPixelFx]="mode()" [cell]="cell()" [color]="color()" [trigger]="trigger()" [pointer]="pointer()">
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
        <div class="px-grid two">
          <ruby-aspect-frame ratio="3/2">
            <figure class="px-media" rubyPixelFx="pixelate" cell="16" trigger="scroll" [pointer]="false">
              <img [src]="demo.dunes" alt="Dunes under a low sun" width="960" height="640" />
            </figure>
          </ruby-aspect-frame>
          <ruby-aspect-frame ratio="3/2">
            <figure class="px-media" rubyPixelFx cell="8" color="sampled" trigger="scroll" [pointer]="false">
              <img [src]="demo.orbs" alt="Three spheres on a floor" width="960" height="640" />
            </figure>
          </ruby-aspect-frame>
        </div>
      </sc-section>
    </sc-page>
  `,
  styleUrl: '../pixel-shared/pixel.scss',
})
export class PixelShaderPage {
  protected readonly demo = DEMO;
  protected readonly modeOptions = pickOptions(PIXEL_FX_MODES, (m) => ACRONYMS[m] ?? m[0].toUpperCase() + m.slice(1));
  protected readonly mode = signal<PixelFxMode>('halftone');
  protected readonly color = signal('--fg');
  protected readonly trigger = signal<PixelFxOptions['trigger']>('none');
  protected readonly source = signal<DemoSource>('image');
  protected readonly cell = signal(7);
  protected readonly pointer = signal(true);

  protected pick(mode: PixelFxMode | null): void {
    const next = mode ?? 'halftone';
    this.mode.set(next);
    this.cell.set(CELL[next] ?? 7);
  }
}
