import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuAfter, RuBefore, RuCompare } from '@reazndev/ruby-ui';
import { MEDIA_IMPORTS, MEDIA_STYLES } from '../media-shared/media';

@Component({
  selector: 'sc-media-compare-page',
  imports: [MEDIA_IMPORTS, RuCompare, RuBefore, RuAfter],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Compare slider" lede="Drag the handle, or anywhere on the photo, to compare. Arrow keys, Home and End move it too.">
      <sc-section title="Colour grade">
        <div class="col">
          <ru-compare class="demo" label="Colour grade" [(value)]="split">
            <img ruBefore src="media/dunes-before.jpg" alt="Before: flat grey" />
            <img ruAfter src="demo/pixel-dunes.jpg" alt="After: graded" />
          </ru-compare>
          <span class="s">{{ split() }}% before</span>
        </div>
      </sc-section>

      <sc-section title="Square">
        <ru-compare class="demo" label="Focus" ratio="1" [value]="30">
          <img ruBefore src="media/orbs-before.jpg" alt="Before: soft" />
          <img ruAfter src="demo/pixel-orbs.jpg" alt="After: sharp" />
        </ru-compare>
      </sc-section>
    </sc-page>
  `,
  styles: [MEDIA_STYLES],
})
export class MediaComparePage {
  protected readonly split = signal(40);
}
