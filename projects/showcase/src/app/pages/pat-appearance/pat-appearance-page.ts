import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RuAppearanceLook, RuAppearanceSettings } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-pat-appearance-page',
  imports: [SC_KIT, RuAppearanceSettings],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Theme and motion" lede="Changes apply to the whole app at once.">
      <sc-versions>
        @for (v of versions; track v.look) {
          <sc-version [name]="v.name" [label]="v.label">
            <ru-appearance-settings [look]="v.look" />
          </sc-version>
        }
      </sc-versions>
    </sc-page>
  `,
})
export class PatAppearancePage {
  protected readonly versions: { name: string; label: string; look: RuAppearanceLook }[] = [
    { name: 'A', label: 'Settings rows', look: 'rows' },
    { name: 'B', label: 'Compact panel', look: 'compact' },
    { name: 'C', label: 'Preview tiles', look: 'tiles' },
  ];
}
