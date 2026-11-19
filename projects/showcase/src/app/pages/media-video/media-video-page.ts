import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RuVideo } from '@ruby/ui';
import { MEDIA_IMPORTS, MEDIA_STYLES } from '../media-shared/media';

@Component({
  selector: 'sc-media-video-page',
  imports: [MEDIA_IMPORTS, RuVideo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Video player" lede="Minimal controls; they fade while the video plays and the pointer rests.">
      <sc-versions>
        <sc-version name="A" label="Floating pill">
          <ru-video class="demo" src="demo/pixel-loop.webm" poster="demo/pixel-ring.jpg" label="Glass ring loop" ratio="16/10" />
        </sc-version>
        <sc-version name="B" label="Corner notch">
          <ru-video class="demo" variant="corner" src="demo/pixel-loop.webm" poster="demo/pixel-ring.jpg" label="Glass ring loop" ratio="16/10" />
        </sc-version>
      </sc-versions>
    </sc-page>
  `,
  styles: [MEDIA_STYLES],
})
export class MediaVideoPage {}
