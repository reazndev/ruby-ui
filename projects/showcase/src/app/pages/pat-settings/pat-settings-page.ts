import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RU_SETTINGS, RuSegmented, RuSettingsLook, RuSwitch, RuToggle } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-pat-settings-page',
  imports: [SC_KIT, RU_SETTINGS, RuSwitch, RuSegmented, RuToggle],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Settings section" lede="Label, description and one control per row.">
      <sc-versions>
        @for (v of versions; track v.look) {
          <sc-version [name]="v.name" [label]="v.label">
            <ru-settings-section class="demo" heading="Notifications" description="Where we reach you." [look]="v.look">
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
            </ru-settings-section>
          </sc-version>
        }
      </sc-versions>
    </sc-page>
  `,
  styles: `.demo { width: 100%; }`,
})
export class PatSettingsPage {
  protected readonly email = signal(true);
  protected readonly desktop = signal(false);
  protected readonly density = signal<'compact' | 'comfy'>('comfy');
  protected readonly versions: { name: string; label: string; look: RuSettingsLook }[] = [
    { name: 'A', label: 'Stacked', look: 'stacked' },
    { name: 'B', label: 'Aside', look: 'aside' },
    { name: 'C', label: 'Joined tab', look: 'tab' },
  ];
}
