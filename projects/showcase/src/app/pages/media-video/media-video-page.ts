import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RubyVideo } from '@reazndev/ruby-ui/media';
import { MEDIA_IMPORTS, MEDIA_STYLES } from '../media-shared/media';

@Component({
  selector: 'sc-media-video-page',
  imports: [MEDIA_IMPORTS, RubyVideo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Video player" lede="Minimal controls on a floating pill; they fade while the video plays and the pointer rests.">
      <sc-section title="Player">
        <ruby-video class="demo wide" src="demo/pixel-loop.webm" poster="demo/pixel-ring.jpg" label="Glass ring loop" ratio="16/10" />
      </sc-section>
    </sc-page>
  `,
  styles: [
    MEDIA_STYLES,
    `
      .wide { max-width: 560px; }
    `,
  ],
})
export class MediaVideoPage {}
