import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RuMeta, RuMetaVariant, RuRelativeTimePipe, ruClock, ruGitBranch, ruMessageCircle } from '@ruby/ui';
import { LAY_IMPORTS, LAY_STYLES } from '../lay-shared/lay';

@Component({
  selector: 'sc-disp-meta-page',
  imports: [LAY_IMPORTS, RuMeta, RuRelativeTimePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Key-value inline" lede="Inline metadata with relative time.">
      <sc-versions>
        @for (v of versions; track v.name) {
          <sc-version [name]="v.name" [label]="v.label">
            <div class="demo item">
              <span class="t">Ship the notch card</span>
              <ru-meta [variant]="v.variant">
                <span>@if (v.variant !== 'dots') {<ru-icon [icon]="ruClock" />}{{ updated | ruRelativeTime }}</span>
                <span>@if (v.variant !== 'dots') {<ru-icon [icon]="ruGitBranch" />}main</span>
                <span>@if (v.variant !== 'dots') {<ru-icon [icon]="ruMessage" />}4</span>
              </ru-meta>
            </div>
          </sc-version>
        }
      </sc-versions>

      <sc-section title="Relative time">
        <ru-meta>
          @for (t of times; track t) {
            <span>{{ t | ruRelativeTime }}</span>
          }
        </ru-meta>
      </sc-section>
    </sc-page>
  `,
  styles: [LAY_STYLES, `.item { display: grid; gap: 6px; }`],
})
export class DispMetaPage {
  protected readonly versions: { name: string; label: string; variant: RuMetaVariant }[] = [
    { name: 'A', label: 'Dot joined', variant: 'dots' },
    { name: 'B', label: 'Icon led', variant: 'icons' },
    { name: 'C', label: 'Sunken chips', variant: 'chips' },
  ];
  private readonly now = Date.now();
  protected readonly updated = this.now - 2 * 3600_000;
  protected readonly times = [this.now - 20_000, this.now - 5 * 60_000, this.now - 26 * 3600_000, this.now - 9 * 86_400_000, this.now + 3 * 86_400_000];
  protected readonly ruClock = ruClock;
  protected readonly ruGitBranch = ruGitBranch;
  protected readonly ruMessage = ruMessageCircle;
}
