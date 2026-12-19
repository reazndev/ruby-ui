import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyAfter, RubyBefore, RubyCompare } from '@reazndev/ruby-ui/media';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { MEDIA_IMPORTS, MEDIA_STYLES } from '@showcase/pages/media-shared/media';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

@Component({
  selector: 'sc-media-compare-page',
  imports: [MEDIA_IMPORTS, RubyCompare, RubyBefore, RubyAfter, RubySelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Compare slider"
      lede="Drag the handle, or anywhere on the photo, to compare. Arrow keys, Home and End move it too."
    >
      <sc-section title="Colour grade">
        <div class="col">
          <ruby-compare
            class="demo"
            label="Colour grade"
            [(value)]="split"
          >
            <img
              rubyBefore
              src="media/lake-before.jpg"
              alt="Before: flat grey"
            />
            <img
              rubyAfter
              src="media/lake-after.jpg"
              alt="After: graded"
            />
          </ruby-compare>
          <span class="s">{{ split() }}% before</span>
        </div>
      </sc-section>

      <sc-section title="Square">
        <ng-container *rubyLazy>
          <ruby-compare
            class="demo"
            label="Focus"
            ratio="1"
            [value]="30"
          >
            <img
              rubyBefore
              src="media/hills-before.jpg"
              alt="Before: soft"
            />
            <img
              rubyAfter
              src="media/hills-after.jpg"
              alt="After: sharp"
            />
          </ruby-compare>
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{ value: value(), ratio: ratio() }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Value
            <ruby-select
              [options]="valueOptions"
              [value]="value()"
              (valueChange)="value.set($event ?? 50)"
              aria-label="Value"
          /></label>
          <label class="ctrl"
            >Ratio
            <ruby-select
              [options]="ratioOptions"
              [value]="ratio()"
              (valueChange)="ratio.set($event ?? '3/2')"
              aria-label="Ratio"
          /></label>
        </div>
        <ng-container *rubyLazy>
          <ruby-compare
            class="demo"
            label="Colour grade"
            [ratio]="ratio()"
            [(value)]="value"
          >
            <img
              rubyBefore
              src="media/lake-before.jpg"
              alt="Before: flat grey"
            />
            <img
              rubyAfter
              src="media/lake-after.jpg"
              alt="After: graded"
            />
          </ruby-compare>
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: [
    MEDIA_STYLES,
    `
      .controls {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
      }
    `,
  ],
})
export class MediaComparePage {
  protected readonly split = signal(40);
  protected readonly value = signal(50);
  protected readonly ratio = signal('3/2');
  protected readonly valueOptions = [0, 25, 50, 75, 100].map((v) => ({
    value: v,
    label: String(v),
  }));
  protected readonly ratioOptions = pickOptions(['3/2', '1', '16/9']);
}
