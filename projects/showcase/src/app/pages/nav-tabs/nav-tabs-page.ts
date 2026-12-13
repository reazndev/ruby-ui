import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubySegmented, RubyToggle, RubySwitch } from '@reazndev/ruby-ui/choice';
import { RubyIcon, rubyFileText, rubyGitBranch, rubyTable } from '@reazndev/ruby-ui/icons';
import { RubyTabsImports, RubyTabsVariant } from '@reazndev/ruby-ui/navigation';
import { SC_KIT } from '../../kit/kit';
import { NAV_DEMO } from '../nav-shared/nav-demo';

@Component({
  selector: 'sc-nav-tabs-page',
  imports: [SC_KIT, RubyTabsImports, RubyIcon, RubySegmented, RubyToggle, RubySwitch, NAV_DEMO],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Tabs" lede="Join the active tab to its panel or use a sliding pill.">
      <sc-section>
        <ruby-tabs value="overview" aria-label="Project">
          <ruby-tab-list aria-label="Project views">
            <button rubyTab value="overview">Overview</button>
            <button rubyTab value="activity">Activity</button>
            <button rubyTab value="settings">Settings</button>
          </ruby-tab-list>
          <div rubyTabPanel value="overview">Three projects are live.</div>
          <div rubyTabPanel value="activity">The last build passed 12 minutes ago.</div>
          <div rubyTabPanel value="settings">Only owners can change project settings.</div>
        </ruby-tabs>
      </sc-section>
      <ruby-switch [(checked)]="activateOnFocus">Activate on focus</ruby-switch>
      <sc-versions>
        @for (v of versions; track v.name) {
          <sc-version [name]="v.name" [label]="v.label">
            <ruby-tabs [variant]="v.variant" value="csv" [activateOnFocus]="activateOnFocus()">
              <ruby-tab-list aria-label="Files">
                <button rubyTab value="diff"><ruby-icon [icon]="rubyGitBranch" />Diff</button>
                <button rubyTab value="readme"><ruby-icon [icon]="rubyFileText" />README.md</button>
                <button rubyTab value="csv"><ruby-icon [icon]="rubyTable" />usage.csv</button>
              </ruby-tab-list>
              <div rubyTabPanel value="diff"><sc-nav-diff /></div>
              <div rubyTabPanel value="readme"><sc-nav-readme /></div>
              <div rubyTabPanel value="csv"><sc-nav-usage /></div>
            </ruby-tabs>
          </sc-version>
        }
      </sc-versions>

      <sc-section title="Scrollable tabs">
        <div class="controls">
          <ruby-switch [(checked)]="fill">Fill height</ruby-switch>
          <ruby-segmented [value]="variant()" (valueChange)="variant.set($event ?? 'well')" aria-label="Tab style">
            @for (v of versions; track v.variant) {
              <button [rubyToggle]="v.variant">{{ v.name }}</button>
            }
          </ruby-segmented>
        </div>
        <div class="box" [class.tall]="fill()">
          <ruby-tabs id="scroll-tabs" [variant]="variant()" [fill]="fill()" [activateOnFocus]="activateOnFocus()" [(value)]="scrollTab">
            <ruby-tab-list aria-label="Workspace files">
              @for (t of manyTabs; track t.value) {
                <button rubyTab [value]="t.value" [disabled]="t.disabled">{{ t.label }}</button>
              }
            </ruby-tab-list>
            @for (t of manyTabs; track t.value) {
              <div rubyTabPanel [value]="t.value">
                <p class="note">{{ t.note }}</p>
              </div>
            }
          </ruby-tabs>
        </div>
      </sc-section>
    </sc-page>
  `,
  styles: `
    sc-page > ruby-switch { align-self: flex-start; }
    ruby-tabs { width: 100%; max-width: 480px; }
    sc-version ruby-tabs { align-self: flex-start; }
    .controls { display: flex; flex-wrap: wrap; align-items: center; gap: 14px; width: 100%; }
    .box { display: flex; width: 100%; max-width: 520px; }
    .box.tall { height: 220px; }
    .note { margin: 0; padding: 10px 8px; color: var(--fg-2); font-size: 13px; }
  `,
})
export class NavTabsPage {
  protected readonly rubyGitBranch = rubyGitBranch;
  protected readonly rubyFileText = rubyFileText;
  protected readonly rubyTable = rubyTable;
  protected readonly variant = signal<RubyTabsVariant>('well');
  protected readonly fill = signal(false);
  protected readonly activateOnFocus = signal(true);
  protected scrollTab = 'readme';
  protected readonly versions: { name: string; label: string; variant: RubyTabsVariant }[] = [
    { name: 'Joined', label: 'well (default)', variant: 'well' },
    { name: 'Pill', label: 'With tray', variant: 'pill' },
    { name: 'Ghost', label: 'Without tray', variant: 'ghost' },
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
}
