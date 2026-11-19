import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DEMO, PIXEL_IMPORTS, REPLAY_ICON } from '../pixel-shared/pixel-shared';

@Component({
  selector: 'sc-pixel-ascii-page',
  imports: [PIXEL_IMPORTS],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="ASCII" lede="Images, video and canvas drawn as characters.">
      <sc-versions>
        <sc-version name="A" label="Scramble in">
          <div class="px-stage">
            @for (k of [replay()]; track k) {
              <div class="px-frame" ruShape ruLayer="-2">
                <div class="px-well" ruShape ruLayer="-1"><figure ruShapeClip class="px-media" ruAscii trigger="view" cell="10">
                  <img [src]="demo.dunes" alt="Dunes under a low sun" width="960" height="640" />
                </figure></div>
              </div>
            }
            <button class="fx-btn round px-replay" ruShape ruInteractive ruLayer="1" ruPaint="control" aria-label="Replay" (click)="replay.set(replay() + 1)">
              <ru-icon [icon]="replayIcon" />
            </button>
          </div>
        </sc-version>
        <sc-version name="B" label="Color ripple">
          <div class="px-frame" ruShape ruLayer="-2">
            <div class="px-well" ruShape ruLayer="-1"><figure ruShapeClip class="px-media square" ruAscii color="sampled" cell="9" pointer>
              <img [src]="demo.ring" alt="A ring around a red sphere" width="800" height="800" />
            </figure></div>
          </div>
        </sc-version>
        <sc-version name="C" label="Ruby video">
          <div class="px-frame" ruShape ruLayer="-2">
            <div class="px-well" ruShape ruLayer="-1"><figure ruShapeClip class="px-media" [ruAscii]="blocks" color="--ruby-900" cell="8" trigger="hover">
              <video [src]="demo.loop" autoplay [muted]="true" loop playsinline aria-label="Drifting light blobs"></video>
            </figure></div>
          </div>
        </sc-version>
      </sc-versions>
    </sc-page>
  `,
  styleUrls: ['../fx-shared/fx.scss', '../pixel-shared/pixel.scss'],
})
export class PixelAsciiPage {
  protected readonly demo = DEMO;
  protected readonly replayIcon = REPLAY_ICON;
  protected readonly replay = signal(0);
  protected readonly blocks = ' .·:░▒▓█';
}
