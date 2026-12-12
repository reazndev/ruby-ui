import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RubyMeta, RubyMetaItem, RubyRelativeTimePipe, rubyClock, rubyGitBranch, rubyMessageCircle, rubyUser } from '@reazndev/ruby-ui';
import { REVIEWER } from '../demo-people';
import { LAY_IMPORTS, LAY_STYLES } from '../lay-shared/lay';

@Component({
  selector: 'sc-disp-meta-page',
  imports: [LAY_IMPORTS, RubyMeta, RubyMetaItem, RubyRelativeTimePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Key-value inline" lede="Inline metadata, each item led by its icon.">
      <sc-section title="Icon led">
        <div class="demo item">
          <span class="t">Ship the notch card</span>
          <ruby-meta>
            <span rubyMetaItem [icon]="rubyClock">{{ updated | rubyRelativeTime }}</span>
            <span rubyMetaItem [icon]="rubyGitBranch">main</span>
            <span rubyMetaItem [icon]="rubyUser">{{ reviewer.first }}</span>
            <span rubyMetaItem [icon]="rubyMessage">4</span>
          </ruby-meta>
        </div>
      </sc-section>

      <sc-section title="Narrow: items wrap as a group">
        <div class="item narrow">
          <span class="t">Table sorting</span>
          <ruby-meta>
            <span rubyMetaItem [icon]="rubyClock">Updated {{ updated | rubyRelativeTime }}</span>
            <span rubyMetaItem [icon]="rubyGitBranch">feature/sort-columns</span>
            <span rubyMetaItem [icon]="rubyUser">{{ reviewer.first }}</span>
          </ruby-meta>
        </div>
      </sc-section>

      <sc-section title="Relative time">
        <ruby-meta>
          @for (t of times; track t) {
            <span rubyMetaItem [icon]="rubyClock">{{ t | rubyRelativeTime }}</span>
          }
        </ruby-meta>
      </sc-section>
    </sc-page>
  `,
  styles: [LAY_STYLES, `.item { display: grid; gap: 6px; } .narrow { width: 200px; }`],
})
export class DispMetaPage {
  protected readonly reviewer = REVIEWER;
  private readonly now = Date.now();
  protected readonly updated = this.now - 2 * 3600_000;
  protected readonly times = [this.now - 20_000, this.now - 5 * 60_000, this.now - 26 * 3600_000, this.now - 9 * 86_400_000, this.now + 3 * 86_400_000];
  protected readonly rubyClock = rubyClock;
  protected readonly rubyGitBranch = rubyGitBranch;
  protected readonly rubyMessage = rubyMessageCircle;
  protected readonly rubyUser = rubyUser;
}
