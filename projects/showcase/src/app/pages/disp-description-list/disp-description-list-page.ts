import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RuCard, RuDescriptionList, RuWell } from '@ruby/ui';
import { LAY_IMPORTS, LAY_STYLES } from '../lay-shared/lay';

@Component({
  selector: 'sc-disp-description-list-page',
  imports: [LAY_IMPORTS, RuDescriptionList, RuCard, RuWell],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Description list" lede="Label and value pairs.">
      <sc-versions>
        <sc-version name="A" label="Rows in card">
          <ru-card class="demo">
            <dl ruDescriptionList>
              @for (p of pairs; track p.k) {
                <div><dt>{{ p.k }}</dt><dd>{{ p.v }}</dd></div>
              }
            </dl>
          </ru-card>
        </sc-version>
        <sc-version name="B" label="Tiles">
          <ru-card class="demo">
            <dl ruDescriptionList layout="tiles">
              @for (p of pairs; track p.k) {
                <div><dt>{{ p.k }}</dt><dd>{{ p.v }}</dd></div>
              }
            </dl>
          </ru-card>
        </sc-version>
        <sc-version name="C" label="Rows in well">
          <div ruWell class="demo well">
            <dl ruDescriptionList>
              @for (p of pairs; track p.k) {
                <div><dt>{{ p.k }}</dt><dd>{{ p.v }}</dd></div>
              }
            </dl>
          </div>
        </sc-version>
      </sc-versions>
    </sc-page>
  `,
  styles: [LAY_STYLES, `.well { padding: 4px 16px; }`],
})
export class DispDescriptionListPage {
  protected readonly pairs = [
    { k: 'Plan', v: 'Pro, yearly' },
    { k: 'Seats', v: '18 of 25' },
    { k: 'Region', v: 'Frankfurt' },
    { k: 'Renews', v: 'Dec 1, 2026' },
  ];
}
