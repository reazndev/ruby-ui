import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DEMO, PIXEL_IMPORTS } from '../pixel-shared/pixel-shared';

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
}
