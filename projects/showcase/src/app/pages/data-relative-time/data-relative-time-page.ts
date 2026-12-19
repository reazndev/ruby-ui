import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RubyRelativeTimePipe } from '@reazndev/ruby-ui/data';
import { RubyListImports } from '@reazndev/ruby-ui/display';
import { LAY_IMPORTS, LAY_STYLES } from '@showcase/pages/lay-shared/lay';

const MINUTE = 60_000;
const ago = (minutes: number) => new Date(Date.now() - minutes * MINUTE);

@Component({
  selector: 'sc-data-relative-time-page',
  imports: [LAY_IMPORTS, RubyListImports, RubyRelativeTimePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Relative time"
      lede="Dates as “2h ago” or “in 3 days”. Times from the last day keep ticking."
    >
      <sc-versions>
        <sc-version
          name="narrow"
          label="Narrow, default"
        >
          <ruby-list class="demo">
            @for (run of runs; track run.name) {
              <div rubyListItem
                >{{ run.name }}<time rubyMeta>{{ run.at | rubyRelativeTime }}</time></div
              >
            }
          </ruby-list>
        </sc-version>
        <sc-version
          name="long"
          label="Long, in a sentence"
        >
          <p class="m">Your trial ends {{ trialEnds | rubyRelativeTime: 'long' }}.</p>
        </sc-version>
      </sc-versions>

      <sc-section title="Styles">
        <div style="display: grid; grid-template-columns: repeat(3, auto); gap: 8px 32px">
          <span class="s">narrow</span><span class="s">short</span><span class="s">long</span>
          @for (time of samples; track $index) {
            <time class="m">{{ time | rubyRelativeTime }}</time>
            <time class="m">{{ time | rubyRelativeTime: 'short' }}</time>
            <time class="m">{{ time | rubyRelativeTime: 'long' }}</time>
          }
        </div>
      </sc-section>
    </sc-page>
  `,
  styles: [LAY_STYLES],
})
export class DataRelativeTimePage {
  protected readonly runs = [
    { name: 'Deploy to production', at: ago(0) },
    { name: 'Nightly build', at: ago(7) },
    { name: 'Visual tests', at: ago(2 * 60) },
    { name: 'Release notes', at: ago(26 * 60) },
  ];
  protected readonly trialEnds = ago(-3 * 24 * 60);
  protected readonly samples = [
    ago(0),
    ago(5),
    ago(3 * 60),
    ago(24 * 60),
    ago(-2 * 24 * 60),
    ago(-45 * 24 * 60),
  ];
}
