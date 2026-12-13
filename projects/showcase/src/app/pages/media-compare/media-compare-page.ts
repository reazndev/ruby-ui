import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyAfter, RubyBefore, RubyCompare } from '@reazndev/ruby-ui/media';
import { MEDIA_IMPORTS, MEDIA_STYLES } from '../media-shared/media';

@Component({
  selector: 'sc-media-compare-page',
  imports: [MEDIA_IMPORTS, RubyCompare, RubyBefore, RubyAfter],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Compare slider" lede="Drag the handle, or anywhere on the photo, to compare. Arrow keys, Home and End move it too.">
      <sc-section title="Colour grade">
        <div class="col">
          <ruby-compare class="demo" label="Colour grade" [(value)]="split">
            <img rubyBefore src="media/lake-before.jpg" alt="Before: flat grey" />
            <img rubyAfter src="media/lake-after.jpg" alt="After: graded" />
          </ruby-compare>
          <span class="s">{{ split() }}% before</span>
        </div>
      </sc-section>

      <sc-section title="Square">
        <ruby-compare class="demo" label="Focus" ratio="1" [value]="30">
          <img rubyBefore src="media/hills-before.jpg" alt="Before: soft" />
          <img rubyAfter src="media/hills-after.jpg" alt="After: sharp" />
        </ruby-compare>
      </sc-section>
    </sc-page>
  `,
  styles: [MEDIA_STYLES],
})
export class MediaComparePage {
  protected readonly split = signal(40);
}
