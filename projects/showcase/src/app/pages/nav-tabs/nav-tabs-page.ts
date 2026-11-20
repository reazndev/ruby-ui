import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RU_TABS, RuSwitch, RuTabsVariant } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';
import { NAV_DEMO } from '../nav-shared/nav-demo';

@Component({
  selector: 'sc-nav-tabs-page',
  imports: [SC_KIT, RU_TABS, RuSwitch, NAV_DEMO],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Tabs" lede="Lighter tabs with a sliding thumb.">
      <div class="controls">
        <ru-switch [(checked)]="activateOnFocus">Activate on focus</ru-switch>
      </div>
      <sc-versions>
        @for (v of versions; track v.name) {
          <sc-version [name]="v.name" [label]="v.label">
            <ru-tabs [variant]="v.variant" value="usage" [activateOnFocus]="activateOnFocus()">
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
    .controls { display: flex; flex-wrap: wrap; align-items: center; gap: 14px; }
    ru-tabs { width: 100%; align-self: flex-start; }
  `,
})
export class NavTabsPage {
  protected readonly activateOnFocus = signal(true);
  protected readonly versions: { name: string; label: string; variant: RuTabsVariant }[] = [
    { name: 'pill', label: 'Pill tray (default for light tabs)', variant: 'pill' },
    { name: 'ghost', label: 'Ghost pill', variant: 'ghost' },
  ];
}
