import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DEMO, PIXEL_IMPORTS } from '../pixel-shared/pixel-shared';

@Component({
  selector: 'sc-pixel-shader-page',
  imports: [PIXEL_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Shaders" lede="Pixelate, halftone and CRT over any image, video or canvas.">
      <sc-versions>
        <sc-version name="A" label="Pixelate hover">
          <div class="px-frame" ruShape ruLayer="-2">
            <div class="px-well" ruShape ruLayer="-1"><figure ruShapeClip class="px-media" ruPixelFx="pixelate" cell="14" trigger="hover">
              <img [src]="demo.orbs" alt="Three spheres on a floor" width="960" height="640" />
            </figure></div>
          </div>
        </sc-version>
        <sc-version name="B" label="Halftone lens">
          <div class="px-frame" ruShape ruLayer="-2">
            <div class="px-well" ruShape ruLayer="-1"><figure ruShapeClip class="px-media square" ruPixelFx="halftone" cell="7" pointer>
              <img [src]="demo.ring" alt="A ring around a red sphere" width="800" height="800" />
            </figure></div>
          </div>
        </sc-version>
        <sc-version name="C" label="CRT bulge">
          <div class="px-frame" ruShape ruLayer="-2">
            <div class="px-well" ruShape ruLayer="-1"><figure ruShapeClip class="px-media" ruPixelFx="crt" cell="4" pointer>
              <video [src]="demo.loop" autoplay [muted]="true" loop playsinline aria-label="Drifting light blobs"></video>
            </figure></div>
          </div>
        </sc-version>
      </sc-versions>

      <sc-section title="On scroll">
        <div class="px-grid two">
          <div class="px-frame" ruShape ruLayer="-2">
            <div class="px-well" ruShape ruLayer="-1"><figure ruShapeClip class="px-media" ruPixelFx="pixelate" cell="16" trigger="scroll">
              <img [src]="demo.dunes" alt="Dunes under a low sun" width="960" height="640" />
            </figure></div>
          </div>
          <div class="px-frame" ruShape ruLayer="-2">
            <div class="px-well" ruShape ruLayer="-1"><figure ruShapeClip class="px-media" ruPixelFx="halftone" cell="8" color="sampled" trigger="scroll">
              <img [src]="demo.orbs" alt="Three spheres on a floor" width="960" height="640" />
            </figure></div>
          </div>
        </div>
      </sc-section>
    </sc-page>
  `,
  styleUrls: ['../fx-shared/fx.scss', '../pixel-shared/pixel.scss'],
  styles: [`.px-grid.two { grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); }`],
})
export class PixelShaderPage {
  protected readonly demo = DEMO;
}
