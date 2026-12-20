import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import { RubyFieldImports } from '@reazndev/ruby-ui/fields';
import { rubyFileText, rubyGitBranch, RubyIcon, rubyTable } from '@reazndev/ruby-ui/icons';
import { RubyTabsImports, type RubyTabsVariant } from '@reazndev/ruby-ui/navigation';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { SC_KIT } from '@showcase/kit/kit';
import { NAV_DEMO } from '@showcase/pages/nav-shared/nav-demo';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

@Component({
  selector: 'sc-nav-tabs-page',
  imports: [SC_KIT, RubyTabsImports, RubyFieldImports, RubyIcon, RubySelect, RubySwitch, NAV_DEMO],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Tabs"
      lede="Join the active tab to its panel or use a sliding pill."
    >
      <sc-section>
        <ruby-tabs
          value="overview"
          aria-label="Project"
        >
          <ruby-tab-list aria-label="Project views">
            <button
              rubyTab
              value="overview"
              >Overview</button
            >
            <button
              rubyTab
              value="activity"
              >Activity</button
            >
            <button
              rubyTab
              value="settings"
              >Settings</button
            >
          </ruby-tab-list>
          <div
            rubyTabPanel
            value="overview"
            >Three projects are live.</div
          >
          <div
            rubyTabPanel
            value="activity"
            >The last build passed 12 minutes ago.</div
          >
          <div
            rubyTabPanel
            value="settings"
            >Only owners can change project settings.</div
          >
        </ruby-tabs>
      </sc-section>
      <sc-versions>
        <ng-container *rubyLazy>
          <sc-version
            name="Joined"
            label="well (default)"
          >
            <ruby-tabs
              variant="well"
              value="csv"
            >
              <ruby-tab-list aria-label="Files">
                <button
                  rubyTab
                  value="diff"
                  ><ruby-icon [icon]="rubyGitBranch" />Diff</button
                >
                <button
                  rubyTab
                  value="readme"
                  ><ruby-icon [icon]="rubyFileText" />README.md</button
                >
                <button
                  rubyTab
                  value="csv"
                  ><ruby-icon [icon]="rubyTable" />usage.csv</button
                >
              </ruby-tab-list>
              <div
                rubyTabPanel
                value="diff"
                ><sc-nav-diff
              /></div>
              <div
                rubyTabPanel
                value="readme"
                ><sc-nav-readme
              /></div>
              <div
                rubyTabPanel
                value="csv"
                ><sc-nav-usage
              /></div>
            </ruby-tabs>
          </sc-version>
        </ng-container>
      </sc-versions>

      <sc-section title="With tray">
        <ng-container *rubyLazy>
          <ruby-tabs
            variant="pill"
            value="csv"
          >
            <ruby-tab-list aria-label="Files">
              <button
                rubyTab
                value="diff"
                ><ruby-icon [icon]="rubyGitBranch" />Diff</button
              >
              <button
                rubyTab
                value="readme"
                ><ruby-icon [icon]="rubyFileText" />README.md</button
              >
              <button
                rubyTab
                value="csv"
                ><ruby-icon [icon]="rubyTable" />usage.csv</button
              >
            </ruby-tab-list>
            <div
              rubyTabPanel
              value="diff"
              ><sc-nav-diff
            /></div>
            <div
              rubyTabPanel
              value="readme"
              ><sc-nav-readme
            /></div>
            <div
              rubyTabPanel
              value="csv"
              ><sc-nav-usage
            /></div>
          </ruby-tabs>
        </ng-container>
      </sc-section>

      <sc-section title="Without tray">
        <ng-container *rubyLazy>
          <ruby-tabs
            variant="ghost"
            value="csv"
          >
            <ruby-tab-list aria-label="Files">
              <button
                rubyTab
                value="diff"
                ><ruby-icon [icon]="rubyGitBranch" />Diff</button
              >
              <button
                rubyTab
                value="readme"
                ><ruby-icon [icon]="rubyFileText" />README.md</button
              >
              <button
                rubyTab
                value="csv"
                ><ruby-icon [icon]="rubyTable" />usage.csv</button
              >
            </ruby-tab-list>
            <div
              rubyTabPanel
              value="diff"
              ><sc-nav-diff
            /></div>
            <div
              rubyTabPanel
              value="readme"
              ><sc-nav-readme
            /></div>
            <div
              rubyTabPanel
              value="csv"
              ><sc-nav-usage
            /></div>
          </ruby-tabs>
        </ng-container>
      </sc-section>

      <sc-section title="Scrollable tabs">
        <ng-container *rubyLazy>
          <div class="box">
            <ruby-tabs
              id="scroll-tabs"
              [(value)]="scrollTab"
            >
              <ruby-tab-list aria-label="Workspace files">
                @for (t of manyTabs; track t.value) {
                  <button
                    rubyTab
                    [value]="t.value"
                    [disabled]="t.disabled"
                    >{{ t.label }}</button
                  >
                }
              </ruby-tab-list>
              @for (t of manyTabs; track t.value) {
                <div
                  rubyTabPanel
                  [value]="t.value"
                >
                  <p class="note">{{ t.note }}</p>
                </div>
              }
            </ruby-tabs>
          </div>
        </ng-container>
      </sc-section>

      <sc-section title="Fill height">
        <ng-container *rubyLazy>
          <div class="box tall">
            <ruby-tabs
              fill
              [(value)]="fillTab"
            >
              <ruby-tab-list aria-label="Workspace files">
                @for (t of manyTabs; track t.value) {
                  <button
                    rubyTab
                    [value]="t.value"
                    [disabled]="t.disabled"
                    >{{ t.label }}</button
                  >
                }
              </ruby-tab-list>
              @for (t of manyTabs; track t.value) {
                <div
                  rubyTabPanel
                  [value]="t.value"
                >
                  <p class="note">{{ t.note }}</p>
                </div>
              }
            </ruby-tabs>
          </div>
        </ng-container>
      </sc-section>

      <sc-section title="Activate on click">
        <ng-container *rubyLazy>
          <ruby-tabs
            [activateOnFocus]="false"
            value="overview"
            aria-label="Project"
          >
            <ruby-tab-list aria-label="Project views">
              <button
                rubyTab
                value="overview"
                >Overview</button
              >
              <button
                rubyTab
                value="activity"
                >Activity</button
              >
              <button
                rubyTab
                value="settings"
                >Settings</button
              >
            </ruby-tab-list>
            <div
              rubyTabPanel
              value="overview"
              >Three projects are live.</div
            >
            <div
              rubyTabPanel
              value="activity"
              >The last build passed 12 minutes ago.</div
            >
            <div
              rubyTabPanel
              value="settings"
              >Only owners can change project settings.</div
            >
          </ruby-tabs>
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{
          variant: variant(),
          fill: fill(),
          activateOnFocus: activateOnFocus(),
          keepMounted: keepMounted(),
        }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Variant
            <ruby-select
              [options]="variantOptions"
              [value]="variant()"
              (valueChange)="variant.set($event ?? 'well')"
              aria-label="Variant"
          /></label>
          <ruby-switch [(checked)]="fill">Fill height</ruby-switch>
          <ruby-switch [(checked)]="activateOnFocus">Activate on focus</ruby-switch>
          <ruby-switch [(checked)]="keepMounted">Keep mounted</ruby-switch>
        </div>
        <ng-container *rubyLazy>
          <div
            class="box"
            [class.tall]="fill()"
          >
            <ruby-tabs
              [variant]="variant()"
              [fill]="fill()"
              [activateOnFocus]="activateOnFocus()"
              [(value)]="scrollTab"
            >
              <ruby-tab-list aria-label="Workspace files">
                @for (t of manyTabs; track t.value) {
                  <button
                    rubyTab
                    [value]="t.value"
                    [disabled]="t.disabled"
                    >{{ t.label }}</button
                  >
                }
              </ruby-tab-list>
              @for (t of manyTabs; track t.value) {
                <div
                  rubyTabPanel
                  [value]="t.value"
                  [keepMounted]="keepMounted()"
                >
                  <ng-template rubyTabContent>
                    <p class="note">{{ t.note }}</p>
                    <ruby-field class="notes">
                      <input
                        rubyInput
                        placeholder="Type, then switch tabs"
                        [attr.aria-label]="t.label + ' notes'"
                      />
                    </ruby-field>
                  </ng-template>
                </div>
              }
            </ruby-tabs>
          </div>
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styles: `
    ruby-tabs {
      width: 100%;
      max-width: 480px;
    }
    [rubyTabPanel]:not(:has(> *)) {
      color: var(--fg-2);
      line-height: 1.5;
    }
    sc-version ruby-tabs {
      align-self: flex-start;
    }
    .ctrl {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-size: 13px;
      color: var(--fg-2);
    }
    .box {
      display: flex;
      width: 100%;
      max-width: 520px;
    }
    .box.tall {
      height: 220px;
    }
    .note {
      margin: 0;
      padding: 10px 8px;
      color: var(--fg-2);
      font-size: 13px;
    }
    .notes {
      margin: 0 8px 8px;
    }
  `,
})
export class NavTabsPage {
  protected readonly rubyGitBranch = rubyGitBranch;
  protected readonly rubyFileText = rubyFileText;
  protected readonly rubyTable = rubyTable;
  protected readonly variant = signal<RubyTabsVariant>('well');
  protected readonly fill = signal(false);
  protected readonly activateOnFocus = signal(true);
  protected readonly keepMounted = signal(false);
  protected scrollTab = 'readme';
  protected fillTab = 'readme';
  protected readonly variantOptions = pickOptions<RubyTabsVariant>(['well', 'pill', 'ghost']);
  protected readonly manyTabs = [
    { value: 'a', label: 'A', note: 'Single-letter tab at the left edge.', disabled: false },
    { value: 'readme', label: 'README.md', note: 'Medium width tab.', disabled: false },
    {
      value: 'arch',
      label: 'Architecture overview',
      note: 'Wide tab to check join width transitions.',
      disabled: false,
    },
    { value: 'csv', label: 'usage.csv', note: 'Usage breakdown.', disabled: false },
    { value: 'locked', label: 'Secrets', note: 'Disabled tab.', disabled: true },
    {
      value: 'cfg',
      label: 'Configuration',
      note: 'Scrolled into view on narrow widths.',
      disabled: false,
    },
    { value: 'log', label: 'Changelog', note: 'Last tab in the scrollable row.', disabled: false },
  ];
}
