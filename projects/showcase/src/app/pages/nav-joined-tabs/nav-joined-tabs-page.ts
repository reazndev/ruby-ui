import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RU_TABS, RuIcon, RuSegmented, RuSwitch, RuTabsVariant, RuToggle, ruFileText, ruGitBranch, ruTable } from '@reazndev/ruby-ui';
import { SC_KIT } from '../../kit/kit';
import { NAV_DEMO } from '../nav-shared/nav-demo';

@Component({
  selector: 'sc-nav-joined-tabs-page',
  imports: [SC_KIT, RU_TABS, RuIcon, RuSegmented, RuSwitch, RuToggle, NAV_DEMO],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Joined tabs" lede="The active tab melts into its panel.">
      <sc-versions>
        @for (v of versions; track v.name) {
          <sc-version [name]="v.name" [label]="v.label">
            <ru-tabs [variant]="v.variant" [(value)]="v.tab" [activateOnFocus]="activateOnFocus()">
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

      <sc-section title="Scrollable & varying widths">
        <div class="controls">
          <ru-segmented [value]="scrollVariant()" (valueChange)="pickVariant($event)" aria-label="Variant">
            <button ruToggle="raised">Raised</button>
            <button ruToggle="well">Well</button>
          </ru-segmented>
          <ru-switch [(checked)]="fill">Fill height</ru-switch>
          <ru-switch [(checked)]="activateOnFocus">Activate on focus</ru-switch>
        </div>
        <div class="box" [class.tall]="fill()">
          <ru-tabs id="scroll-tabs" [variant]="scrollVariant()" [fill]="fill()" [activateOnFocus]="activateOnFocus()" [(value)]="scrollTab">
            <ru-tab-list aria-label="Workspace files">
              @for (t of manyTabs; track t.value) {
                <button ruTab [value]="t.value" [disabled]="t.disabled">{{ t.label }}</button>
              }
            </ru-tab-list>
            @for (t of manyTabs; track t.value) {
              <div ruTabPanel [value]="t.value">
                <p class="note">{{ t.note }}</p>
              </div>
            }
          </ru-tabs>
        </div>
      </sc-section>
    </sc-page>
  `,
  styles: `
    ru-tabs { width: 100%; }
    sc-version ru-tabs { align-self: flex-start; }
    .controls { display: flex; flex-wrap: wrap; align-items: center; gap: 14px; width: 100%; }
    .box { display: flex; width: 100%; max-width: 520px; }
    .box.tall { height: 220px; }
    .note { margin: 0; padding: 10px 8px; color: var(--fg-2); font-size: 13px; }
  `,
})
export class NavJoinedTabsPage {
  protected readonly ruGitBranch = ruGitBranch;
  protected readonly ruFileText = ruFileText;
  protected readonly ruTable = ruTable;
  protected readonly scrollVariant = signal<'raised' | 'well'>('raised');
  protected readonly fill = signal(false);
  protected readonly activateOnFocus = signal(true);
  protected scrollTab = 'readme';
  protected readonly versions: { name: string; label: string; variant: RuTabsVariant; tab: string }[] = [
    { name: 'raised', label: 'Raised panel (default)', variant: 'raised', tab: 'csv' },
    { name: 'well', label: 'Well panel', variant: 'well', tab: 'csv' },
  ];
  protected readonly manyTabs = [
    { value: 'a', label: 'A', note: 'Single-letter tab at the left edge.', disabled: false },
    { value: 'readme', label: 'README.md', note: 'Medium width tab.', disabled: false },
    { value: 'arch', label: 'Architecture overview', note: 'Wide tab to check join width transitions.', disabled: false },
    { value: 'csv', label: 'usage.csv', note: 'Usage breakdown.', disabled: false },
    { value: 'locked', label: 'Secrets', note: 'Disabled tab.', disabled: true },
    { value: 'cfg', label: 'Configuration', note: 'Scrolled into view on narrow widths.', disabled: false },
    { value: 'log', label: 'Changelog', note: 'Last tab in the scrollable row.', disabled: false },
  ];

  protected pickVariant(v: string | null): void {
    if (v === 'raised' || v === 'well') this.scrollVariant.set(v);
  }
}
