import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RU_SETTINGS, RuButton, RuSegmented, RuSettingsLayout, RuSwitch, RuToggle } from '@reazndev/ruby-ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-pat-settings-page',
  imports: [SC_KIT, RU_SETTINGS, RuButton, RuSwitch, RuSegmented, RuToggle],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Settings section" lede="Label, description and one control per row.">
      <sc-section title="Live">
        <ru-switch [(checked)]="loading">Loading</ru-switch>
      </sc-section>
      <!-- One column: the aside layout needs a wide container to take its left column. -->
      <sc-versions class="one">
        @for (v of layouts; track v.layout) {
          <sc-version [name]="v.layout" [label]="v.label">
            <ru-settings-section class="demo" heading="Notifications" description="Where we reach you." [layout]="v.layout" [loading]="loading()">
              <ru-settings-row label="Email" description="A daily digest of your issues.">
                <ru-switch [(checked)]="email" />
              </ru-settings-row>
              <ru-settings-row label="Desktop" description="Mentions and assignments.">
                <ru-switch [(checked)]="desktop" />
              </ru-settings-row>
              <ru-settings-row label="Density">
                <ru-segmented [(value)]="density" aria-label="Density">
                  <button ruToggle="compact">Compact</button>
                  <button ruToggle="comfy">Comfy</button>
                </ru-segmented>
              </ru-settings-row>
              <ru-settings-row label="Export" description="Every issue as CSV.">
                <button ruButton size="sm">Export</button>
              </ru-settings-row>
            </ru-settings-section>
          </sc-version>
        }
      </sc-versions>
    </sc-page>
  `,
  styles: `
    .one { grid-template-columns: minmax(0, 1fr); }
    .demo { width: 100%; }
  `,
})
export class PatSettingsPage {
  protected readonly loading = signal(false);
  protected readonly email = signal(true);
  protected readonly desktop = signal(false);
  protected readonly density = signal<'compact' | 'comfy'>('comfy');
  protected readonly layouts: { layout: RuSettingsLayout; label: string }[] = [
    { layout: 'stacked', label: 'Stacked, default' },
    { layout: 'aside', label: 'Aside' },
  ];
}
