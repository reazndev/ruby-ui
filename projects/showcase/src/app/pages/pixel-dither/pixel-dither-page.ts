import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DitherAlgorithm } from '@ruby/ui';
import { DEMO, NOTCH, PIXEL_IMPORTS, REPLAY_ICON } from '../pixel-shared/pixel-shared';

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
            @for (k of [replay()]; track k) {
              <figure class="px-media" ruDither="bayer4" trigger="view" pixel="3" [palette]="threeTone">
                <img [src]="demo.orbs" alt="Three spheres on a floor" width="960" height="640" />
              </figure>
            }
            <span #replayButton ruFrameAction class="px-replay">
              <button ruIconButton round variant="secondary" [icon]="replayIcon" aria-label="Replay" (click)="replay.set(replay() + 1)"></button>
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
  protected readonly replay = signal(0);
  protected readonly algorithms: DitherAlgorithm[] = ['atkinson', 'floyd-steinberg', 'bayer2', 'bayer4', 'bayer8', 'blue-noise'];
  protected readonly threeTone = ['--page', '--ruby-700', '--fg'];
  protected readonly twoTone = ['--page', '--fg'];
}
