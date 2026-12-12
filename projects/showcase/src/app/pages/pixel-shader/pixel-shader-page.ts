import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { PIXEL_FX_MODES, PixelFxMode, PixelFxOptions } from '@reazndev/ruby-ui';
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
          <ru-aspect-frame ratio="1">
            <figure class="px-media" ruPixelFx>
              <img [src]="demo.ring" alt="A ring around a red sphere" width="800" height="800" />
            </figure>
          </ru-aspect-frame>
        </sc-version>
        <sc-version name="Pixelate hover" label='ruPixelFx="pixelate" trigger="hover"'>
          <ru-aspect-frame ratio="3/2">
            <figure class="px-media" ruPixelFx="pixelate" cell="14" trigger="hover" [pointer]="false">
              <img [src]="demo.orbs" alt="Three spheres on a floor" width="960" height="640" />
            </figure>
          </ru-aspect-frame>
        </sc-version>
        <sc-version name="CRT bulge" label='ruPixelFx="crt"'>
          <ru-aspect-frame ratio="3/2">
            <figure class="px-media" ruPixelFx="crt" cell="4">
              <video [src]="demo.loop" autoplay [muted]="true" loop playsinline aria-label="Drifting light blobs"></video>
            </figure>
          </ru-aspect-frame>
        </sc-version>
        <sc-version name="VHS tape" label='ruPixelFx="vhs"'>
          <ru-aspect-frame ratio="3/2">
            <figure class="px-media" ruPixelFx="vhs" cell="4">
              <video [src]="demo.loop" autoplay [muted]="true" loop playsinline aria-label="Drifting light blobs"></video>
            </figure>
          </ru-aspect-frame>
        </sc-version>
        <sc-version name="Glitch" label='ruPixelFx="glitch"'>
          <ru-aspect-frame ratio="3/2">
            <figure class="px-media" ruPixelFx="glitch" cell="5">
              <img [src]="demo.orbs" alt="Three spheres on a floor" width="960" height="640" />
            </figure>
          </ru-aspect-frame>
        </sc-version>
        <sc-version name="Liquid ripple" label='ruPixelFx="liquid"'>
          <ru-aspect-frame ratio="1">
            <figure class="px-media" ruPixelFx="liquid">
              <img [src]="demo.ring" alt="A ring around a red sphere" width="800" height="800" />
            </figure>
          </ru-aspect-frame>
        </sc-version>
      </sc-versions>

      <sc-section title="Tweak">
        <div class="tweak">
          <ru-aspect-frame ratio="3/2">
            <figure class="px-media" [ruPixelFx]="mode()" [cell]="cell()" [color]="color()" [trigger]="trigger()" [pointer]="pointer()">
              @if (source() === 'video') {
                <video [src]="demo.loop" autoplay [muted]="true" loop playsinline aria-label="Drifting light blobs"></video>
              } @else {
                <img [src]="demo.orbs" alt="Three spheres on a floor" width="960" height="640" />
              }
            </figure>
          </ru-aspect-frame>
          <div class="tweak-controls">
            <ru-select [options]="modeOptions" [value]="mode()" (valueChange)="pick($event)" aria-label="Look" />
            <ru-segmented [value]="color()" (valueChange)="color.set($event ?? '--fg')" aria-label="Ink">
              <button ruToggle="--fg">Ink</button>
              <button ruToggle="--ruby-700">Ruby</button>
              <button ruToggle="sampled">Sampled</button>
            </ru-segmented>
            <ru-segmented [value]="trigger()" (valueChange)="trigger.set($event ?? 'none')" aria-label="Trigger">
              <button ruToggle="none">None</button>
              <button ruToggle="hover">Hover</button>
              <button ruToggle="scroll">Scroll</button>
            </ru-segmented>
            <ru-segmented [value]="source()" (valueChange)="source.set($event ?? 'image')" aria-label="Source">
              <button ruToggle="image">Image</button>
              <button ruToggle="video">Video</button>
            </ru-segmented>
            <sc-tweak-slider label="Cell" [min]="3" [max]="20" [(value)]="cell" />
            <ru-switch [(checked)]="pointer">Pointer lens</ru-switch>
          </div>
        </div>
      </sc-section>

      <sc-section title="On scroll">
        <div class="px-grid two">
          <ru-aspect-frame ratio="3/2">
            <figure class="px-media" ruPixelFx="pixelate" cell="16" trigger="scroll" [pointer]="false">
              <img [src]="demo.dunes" alt="Dunes under a low sun" width="960" height="640" />
            </figure>
          </ru-aspect-frame>
          <ru-aspect-frame ratio="3/2">
            <figure class="px-media" ruPixelFx cell="8" color="sampled" trigger="scroll" [pointer]="false">
              <img [src]="demo.orbs" alt="Three spheres on a floor" width="960" height="640" />
            </figure>
          </ru-aspect-frame>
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
