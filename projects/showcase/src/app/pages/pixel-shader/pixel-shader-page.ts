import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { PixelFxMode, PixelFxOptions } from '@ruby/ui';
import { DEMO, DemoSource, PIXEL_IMPORTS } from '../pixel-shared/pixel-shared';

@Component({
  selector: 'sc-pixel-shader-page',
  imports: [PIXEL_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Shaders" lede="Pixelate, halftone and CRT over any image, video or canvas.">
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
      </sc-versions>

      <sc-section title="Tweak">
        <div class="px-tweak">
          <ru-aspect-frame ratio="3/2">
            <figure class="px-media" [ruPixelFx]="mode()" [cell]="cell()" [color]="color()" [trigger]="trigger()" [pointer]="pointer()">
              @if (source() === 'video') {
                <video [src]="demo.loop" autoplay [muted]="true" loop playsinline aria-label="Drifting light blobs"></video>
              } @else {
                <img [src]="demo.orbs" alt="Three spheres on a floor" width="960" height="640" />
              }
            </figure>
          </ru-aspect-frame>
          <div class="px-controls">
            <ru-segmented [value]="mode()" (valueChange)="mode.set($event ?? 'halftone')" aria-label="Shader">
              <button ruToggle="halftone">Halftone</button>
              <button ruToggle="pixelate">Pixelate</button>
              <button ruToggle="crt">CRT</button>
            </ru-segmented>
            <ru-segmented [value]="color()" (valueChange)="color.set($event ?? '--fg')" aria-label="Halftone ink">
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
            <ru-slider class="px-slider" label="Cell" [min]="3" [max]="20" [(value)]="cell" />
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
  protected readonly mode = signal<PixelFxMode>('halftone');
  protected readonly color = signal('--fg');
  protected readonly trigger = signal<PixelFxOptions['trigger']>('none');
  protected readonly source = signal<DemoSource>('image');
  protected readonly cell = signal(7);
  protected readonly pointer = signal(true);
}
