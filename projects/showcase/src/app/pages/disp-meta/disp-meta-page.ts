import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RuMeta, RuMetaItem, RuRelativeTimePipe, ruClock, ruGitBranch, ruMessageCircle, ruUser } from '@reazndev/ruby-ui';
import { REVIEWER } from '../demo-people';
import { LAY_IMPORTS, LAY_STYLES } from '../lay-shared/lay';

@Component({
  selector: 'sc-disp-meta-page',
  imports: [LAY_IMPORTS, RuMeta, RuMetaItem, RuRelativeTimePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Key-value inline" lede="Inline metadata, each item led by its icon.">
      <sc-section title="Icon led">
        <div class="demo item">
          <span class="t">Ship the notch card</span>
          <ru-meta>
            <span ruMetaItem [icon]="ruClock">{{ updated | ruRelativeTime }}</span>
            <span ruMetaItem [icon]="ruGitBranch">main</span>
            <span ruMetaItem [icon]="ruUser">{{ reviewer.first }}</span>
            <span ruMetaItem [icon]="ruMessage">4</span>
          </ru-meta>
        </div>
      </sc-section>

      <sc-section title="Narrow: items wrap as a group">
        <div class="item narrow">
          <span class="t">Table sorting</span>
          <ru-meta>
            <span ruMetaItem [icon]="ruClock">Updated {{ updated | ruRelativeTime }}</span>
            <span ruMetaItem [icon]="ruGitBranch">feature/sort-columns</span>
            <span ruMetaItem [icon]="ruUser">{{ reviewer.first }}</span>
          </ru-meta>
        </div>
      </sc-section>

      <sc-section title="Relative time">
        <ru-meta>
          @for (t of times; track t) {
            <span ruMetaItem [icon]="ruClock">{{ t | ruRelativeTime }}</span>
          }
        </ru-meta>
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
  protected readonly ruClock = ruClock;
  protected readonly ruGitBranch = ruGitBranch;
  protected readonly ruMessage = ruMessageCircle;
  protected readonly ruUser = ruUser;
}
