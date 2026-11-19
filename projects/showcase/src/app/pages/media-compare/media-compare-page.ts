import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuAfter, RuBefore, RuCompare } from '@ruby/ui';
import { MEDIA_IMPORTS, MEDIA_STYLES } from '../media-shared/media';

@Component({
  selector: 'sc-media-compare-page',
  imports: [MEDIA_IMPORTS, RuCompare, RuBefore, RuAfter],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Compare slider" lede="Drag the handle, or anywhere on the photo, to compare.">
      <sc-versions>
        <sc-version name="A" label="Pill handle">
          <ru-compare class="demo" variant="line" label="Colour grade" [(value)]="line">
            <img ruBefore src="media/dunes-before.jpg" alt="Before: flat grey" />
            <img ruAfter src="demo/pixel-dunes.jpg" alt="After: graded" />
          </ru-compare>
        </sc-version>
        <sc-version name="B" label="Top over bottom">
          <ru-compare class="demo" variant="stack" label="Focus" ratio="1">
            <img ruBefore src="media/orbs-before.jpg" alt="Before: soft" />
            <img ruAfter src="demo/pixel-orbs.jpg" alt="After: sharp" />
          </ru-compare>
        </sc-version>
        <sc-version name="C" label="Notched split">
          <ru-compare class="demo" variant="split" label="Colour grade" [value]="40">
            <img ruBefore src="media/dunes-before.jpg" alt="Before: flat grey" />
            <img ruAfter src="demo/pixel-dunes.jpg" alt="After: graded" />
          </ru-compare>
        </sc-version>
      </sc-versions>
    </sc-page>
  `,
  styles: [MEDIA_STYLES],
})
export class MediaComparePage {
  protected readonly line = signal(50);
}
