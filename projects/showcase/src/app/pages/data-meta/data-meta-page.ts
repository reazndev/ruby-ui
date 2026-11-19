import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RuMetaItem, RuMetaLine, RuMetaLook, RuRelativeTimePipe, ruClock, ruGitBranch, ruUser } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-data-meta-page',
  imports: [SC_KIT, RuMetaLine, RuMetaItem, RuRelativeTimePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Key-value inline" lede="Metadata in one line.">
      <sc-versions>
        @for (v of versions; track v.name) {
          <sc-version [name]="v.name" [label]="v.label">
            <div class="item">
              <span class="title">Table sorting</span>
              <ru-meta-line [look]="v.look">
                <span ruMetaItem [icon]="v.look === 'dots' ? undefined : clock">Updated {{ updated | ruRelativeTime }}</span>
                <span ruMetaItem [icon]="v.look === 'dots' ? undefined : branch">main</span>
                <span ruMetaItem [icon]="v.look === 'dots' ? undefined : user">Mira</span>
              </ru-meta-line>
            </div>
          </sc-version>
        }
      </sc-versions>
      <sc-section title="Relative time">
        <ru-meta-line>
          @for (t of times; track t) {
            <span ruMetaItem>{{ t | ruRelativeTime }}</span>
          }
        </ru-meta-line>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .item { display: grid; gap: 6px; }
    .title { color: var(--fg); font-size: 15px; font-weight: 600; }
  `,
})
export class DataMetaPage {
  protected readonly versions: { name: string; label: string; look: RuMetaLook }[] = [
    { name: 'A', label: 'Dot separated', look: 'dots' },
    { name: 'B', label: 'Recessed chips', look: 'chips' },
    { name: 'C', label: 'Icon led', look: 'icons' },
  ];
  protected readonly clock = ruClock;
  protected readonly branch = ruGitBranch;
  protected readonly user = ruUser;
  protected readonly updated = Date.now() - 2 * 3600_000;
  protected readonly times = [Date.now() - 20_000, Date.now() - 5 * 60_000, Date.now() - 26 * 3600_000, Date.now() - 9 * 86400_000, Date.now() + 3 * 86400_000];
}
