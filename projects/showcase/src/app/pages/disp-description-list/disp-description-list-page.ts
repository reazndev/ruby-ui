import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RuCard, RuDescriptionList } from '@ruby/ui';
import { LAY_IMPORTS, LAY_STYLES } from '../lay-shared/lay';

@Component({
  selector: 'sc-disp-description-list-page',
  imports: [LAY_IMPORTS, RuDescriptionList, RuCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Description list" lede="Label and value pairs.">
      <sc-versions>
        <sc-version name="well" label="Rows in well · default">
          <dl ruDescriptionList class="demo">
            @for (p of pairs; track p.k) {
              <div><dt>{{ p.k }}</dt><dd>{{ p.v }}</dd></div>
            }
          </dl>
        </sc-version>
        <sc-version name="none" label="Rows in card">
          <ru-card class="demo">
            <dl ruDescriptionList surface="none">
              @for (p of pairs; track p.k) {
                <div><dt>{{ p.k }}</dt><dd>{{ p.v }}</dd></div>
              }
            </dl>
          </ru-card>
        </sc-version>
        <sc-version name="tiles" label="Tiles">
          <ru-card class="demo">
            <dl ruDescriptionList layout="tiles" surface="none">
              @for (p of pairs; track p.k) {
                <div><dt>{{ p.k }}</dt><dd>{{ p.v }}</dd></div>
              }
            </dl>
          </ru-card>
        </sc-version>
      </sc-versions>

      <sc-section title="Tiles in a well">
        <dl ruDescriptionList class="demo" layout="tiles">
          @for (p of pairs; track p.k) {
            <div><dt>{{ p.k }}</dt><dd>{{ p.v }}</dd></div>
          }
        </dl>
      </sc-section>
    </sc-page>
  `,
  styles: [LAY_STYLES],
})
export class DispDescriptionListPage {
  protected readonly pairs = [
    { k: 'Plan', v: 'Pro, yearly' },
    { k: 'Seats', v: '18 of 25' },
    { k: 'Region', v: 'Frankfurt' },
    { k: 'Renews', v: 'Dec 1, 2026' },
  ];
}
