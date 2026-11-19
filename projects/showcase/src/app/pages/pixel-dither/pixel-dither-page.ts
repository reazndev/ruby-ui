import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DitherAlgorithm } from '@ruby/ui';
import { DEMO, PIXEL_IMPORTS, REPLAY_ICON } from '../pixel-shared/pixel-shared';

@Component({
  selector: 'sc-pixel-dither-page',
  imports: [PIXEL_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Dither" lede="Images, video and canvas dithered to a token palette.">
      <sc-versions>
        <sc-version name="A" label="Bayer dissolve">
          <div class="px-stage">
            @for (k of [replay()]; track k) {
              <div class="px-frame" ruShape ruLayer="-2">
                <div class="px-well" ruShape ruLayer="-1"><figure ruShapeClip class="px-media" ruDither="bayer4" trigger="view">
                  <img [src]="demo.orbs" alt="Three spheres on a floor" width="960" height="640" />
                </figure></div>
              </div>
            }
            <button class="fx-btn round px-replay" ruShape ruInteractive ruLayer="1" ruPaint="control" aria-label="Replay" (click)="replay.set(replay() + 1)">
              <ru-icon [icon]="replayIcon" />
            </button>
          </div>
        </sc-version>
        <sc-version name="B" label="Atkinson hover">
          <div class="px-frame" ruShape ruLayer="-2">
            <div class="px-well" ruShape ruLayer="-1"><figure ruShapeClip class="px-media square" ruDither="atkinson" trigger="hover" pixel="2" [palette]="fourTone">
              <img [src]="demo.ring" alt="A ring around a red sphere" width="800" height="800" />
            </figure></div>
          </div>
        </sc-version>
        <sc-version name="C" label="Blue-noise video">
          <div class="px-frame" ruShape ruLayer="-2">
            <div class="px-well" ruShape ruLayer="-1"><figure ruShapeClip class="px-media" ruDither="blue-noise" pixel="2" [palette]="twoTone">
              <video [src]="demo.loop" autoplay [muted]="true" loop playsinline aria-label="Drifting light blobs"></video>
            </figure></div>
          </div>
        </sc-version>
      </sc-versions>

      <sc-section title="Algorithms">
        <div class="px-grid">
          @for (a of algorithms; track a) {
            <div>
              <div class="px-frame" ruShape ruLayer="-2">
                <div class="px-well" ruShape ruLayer="-1"><figure ruShapeClip class="px-media" [ruDither]="a" pixel="2" [palette]="fourTone">
                  <img [src]="demo.dunes" alt="" width="960" height="640" />
                </figure></div>
              </div>
              <div class="px-cap">{{ a }}</div>
            </div>
          }
        </div>
      </sc-section>

      <sc-section title="On scroll">
        <div class="px-frame" ruShape ruLayer="-2">
          <div class="px-well" ruShape ruLayer="-1"><figure ruShapeClip class="px-media wide" ruDither="bayer8" trigger="scroll" pixel="3">
            <img [src]="demo.dunes" alt="Dunes under a low sun" width="960" height="640" />
          </figure></div>
        </div>
      </sc-section>
    </sc-page>
  `,
  styleUrls: ['../fx-shared/fx.scss', '../pixel-shared/pixel.scss'],
})
export class PixelDitherPage {
  protected readonly demo = DEMO;
  protected readonly replayIcon = REPLAY_ICON;
  protected readonly replay = signal(0);
  protected readonly algorithms: DitherAlgorithm[] = ['bayer2', 'bayer4', 'bayer8', 'blue-noise', 'floyd-steinberg', 'atkinson'];
  protected readonly fourTone = ['--page', '--gray-600', '--ruby-700', '--fg'];
  protected readonly twoTone = ['--page', '--fg'];
}
