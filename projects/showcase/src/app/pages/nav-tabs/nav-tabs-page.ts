import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RU_TABS, RuTabsVariant } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';
import { NAV_DEMO } from '../nav-shared/nav-demo';

@Component({
  selector: 'sc-nav-tabs-page',
  imports: [SC_KIT, RU_TABS, NAV_DEMO],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Tabs" lede="Lighter tabs with a sliding thumb.">
      <sc-versions>
        @for (v of versions; track v.name) {
          <sc-version [name]="v.name" [label]="v.label">
            <ru-tabs [variant]="v.variant" value="usage">
              <ru-tab-list aria-label="Project">
                <button ruTab value="usage">Usage</button>
                <button ruTab value="readme">Readme</button>
                <button ruTab value="diff">Changes</button>
                <button ruTab value="off" disabled>Logs</button>
              </ru-tab-list>
              <div ruTabPanel value="usage"><sc-nav-usage /></div>
              <div ruTabPanel value="readme"><sc-nav-readme /></div>
              <div ruTabPanel value="diff"><sc-nav-diff /></div>
              <div ruTabPanel value="off"></div>
            </ru-tabs>
          </sc-version>
        }
      </sc-versions>
    </sc-page>
  `,
  styles: `
    ru-tabs { width: 100%; align-self: flex-start; }
  `,
})
export class NavTabsPage {
  protected readonly versions: { name: string; label: string; variant: RuTabsVariant }[] = [
    { name: 'A', label: 'Pill tray', variant: 'pill' },
    { name: 'B', label: 'Ghost pill', variant: 'ghost' },
    { name: 'C', label: 'Ruby underline', variant: 'underline' },
  ];
}
