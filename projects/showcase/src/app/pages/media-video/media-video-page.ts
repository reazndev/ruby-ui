import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyVideo } from '@reazndev/ruby-ui/media';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { pickOptions } from '../pixel-shared/pixel-shared';
import { MEDIA_IMPORTS, MEDIA_STYLES } from '../media-shared/media';

@Component({
  selector: 'sc-media-video-page',
  imports: [MEDIA_IMPORTS, RubyVideo, RubySwitch, RubySelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Video player" lede="Minimal controls on a floating pill; they fade while the video plays and the pointer rests.">
      <sc-section title="Player">
        <ruby-video
          class="demo wide"
          src="media/fog-loop.webm"
          poster="media/wide-1.jpg"
          label="Peaks in drifting fog"
          ratio="16/10" />
      </sc-section>

      <sc-section title="Playground" [values]="{ loop: loop(), ratio: ratio() }">
        <div *rubyLazy class="controls">
          <ruby-switch [(checked)]="loop">Loop</ruby-switch>
          <label class="ctrl">Ratio <ruby-select
            [options]="ratioOptions"
            [value]="ratio()"
            (valueChange)="ratio.set($event ?? '16/9')"
            aria-label="Ratio" /></label>
        </div>
        <ng-container *rubyLazy>
          <ruby-video
            class="demo wide"
            src="media/fog-loop.webm"
            label="Peaks in drifting fog"
            [ratio]="ratio()"
            [loop]="loop()" />
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: [
    MEDIA_STYLES,
    `
      .wide { max-width: 560px; }
      .controls { display: flex; flex-wrap: wrap; gap: 8px; }
    `,
  ],
})
export class MediaVideoPage {
  protected readonly loop = signal(true);
  protected readonly ratio = signal('16/9');
  protected readonly ratioOptions = pickOptions(['16/9', '16/10', '1']);
}
