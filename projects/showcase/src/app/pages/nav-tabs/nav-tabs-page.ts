import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RU_TABS, RuSegmented, RuSwitch, RuTabsVariant, RuToggle } from '@reazndev/ruby-ui';
import { SC_KIT } from '../../kit/kit';
import { NAV_DEMO } from '../nav-shared/nav-demo';

@Component({
  selector: 'sc-nav-tabs-page',
  imports: [SC_KIT, RU_TABS, RuSegmented, RuSwitch, RuToggle, NAV_DEMO],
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

      <sc-section title="Many tabs">
        <ru-segmented [value]="manyVariant()" (valueChange)="pickVariant($event)" aria-label="Option">
          <button ruToggle="pill">Pill</button>
          <button ruToggle="ghost">Ghost</button>
        </ru-segmented>
        <ru-tabs class="narrow" [variant]="manyVariant()" value="Readme" [activateOnFocus]="activateOnFocus()">
          <ru-tab-list aria-label="Workspace files">
            @for (t of manyTabs; track t) {
              <button ruTab [value]="t">{{ t }}</button>
            }
          </ru-tab-list>
        </ru-tabs>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .controls { display: flex; flex-wrap: wrap; align-items: center; gap: 14px; }
    ru-tabs { width: 100%; align-self: flex-start; }
    ru-tabs.narrow { max-width: 420px; }
  `,
})
export class NavTabsPage {
  protected readonly activateOnFocus = signal(true);
  protected readonly manyVariant = signal<'pill' | 'ghost'>('pill');
  protected readonly manyTabs = ['Overview', 'Readme', 'Architecture', 'Usage', 'Configuration', 'Changelog', 'License'];

  protected pickVariant(v: string | null): void {
    if (v === 'pill' || v === 'ghost') this.manyVariant.set(v);
  }
  protected readonly versions: { name: string; label: string; variant: RuTabsVariant }[] = [
    { name: 'pill', label: 'Pill tray (default for light tabs)', variant: 'pill' },
    { name: 'ghost', label: 'Ghost pill', variant: 'ghost' },
  ];
}
