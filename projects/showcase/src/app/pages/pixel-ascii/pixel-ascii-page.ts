import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DEMO, NOTCH, PIXEL_IMPORTS, REPLAY_ICON } from '../pixel-shared/pixel-shared';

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
            @for (k of [replay()]; track k) {
              <figure class="px-media" ruAscii trigger="view" color="--fg" cell="10" [pointer]="false">
                <img [src]="demo.dunes" alt="Dunes under a low sun" width="960" height="640" />
              </figure>
            }
            <span #replayButton ruFrameAction class="px-replay">
              <button ruIconButton round variant="secondary" [icon]="replayIcon" aria-label="Replay" (click)="replay.set(replay() + 1)"></button>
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
    </sc-page>
  `,
  styleUrl: '../pixel-shared/pixel.scss',
})
export class PixelAsciiPage {
  protected readonly demo = DEMO;
  protected readonly notch = NOTCH;
  protected readonly replayIcon = REPLAY_ICON;
  protected readonly replay = signal(0);
  protected readonly blocks = ' .·:░▒▓█';
}
