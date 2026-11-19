import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RU_TABS, RuIcon, RuTabsVariant, ruFileText, ruGitBranch, ruTable } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';
import { NAV_DEMO } from '../nav-shared/nav-demo';

@Component({
  selector: 'sc-nav-joined-tabs-page',
  imports: [SC_KIT, RU_TABS, RuIcon, NAV_DEMO],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Joined tabs" lede="The active tab melts into its panel.">
      <sc-versions>
        @for (v of versions; track v.name) {
          <sc-version [name]="v.name" [label]="v.label">
            <ru-tabs [variant]="v.variant" [(value)]="v.tab">
              <ru-tab-list aria-label="Files">
                <button ruTab value="diff"><ru-icon [icon]="ruGitBranch" />Diff</button>
                <button ruTab value="readme"><ru-icon [icon]="ruFileText" />README.md</button>
                <button ruTab value="csv"><ru-icon [icon]="ruTable" />usage.csv</button>
              </ru-tab-list>
              <div ruTabPanel value="diff"><sc-nav-diff /></div>
              <div ruTabPanel value="readme"><sc-nav-readme /></div>
              <div ruTabPanel value="csv"><sc-nav-usage /></div>
            </ru-tabs>
          </sc-version>
        }
      </sc-versions>
    </sc-page>
  `,
  styles: `
    ru-tabs { width: 100%; }
  `,
})
export class NavJoinedTabsPage {
  protected readonly ruGitBranch = ruGitBranch;
  protected readonly ruFileText = ruFileText;
  protected readonly ruTable = ruTable;
  protected readonly versions: { name: string; label: string; variant: RuTabsVariant; tab: string }[] = [
    { name: 'A', label: 'Raised panel', variant: 'joined', tab: 'csv' },
    { name: 'B', label: 'Well panel', variant: 'well', tab: 'csv' },
    { name: 'C', label: 'Folder tabs', variant: 'folder', tab: 'csv' },
  ];
}
