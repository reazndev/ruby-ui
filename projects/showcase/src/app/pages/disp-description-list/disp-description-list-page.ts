import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuAutoSkeleton, RuCard, RuDescriptionLayout, RuDescriptionList, RuDescriptionSurface } from '@reazndev/ruby-ui';
import { REVIEWER } from '../demo-people';
import { DISP_IMPORTS, DISP_STYLES, demoLoad } from '../disp-shared/disp';

interface Pair {
  k: string;
  v: string;
}

const PAIRS: Pair[] = [
  { k: 'Plan', v: 'Pro, yearly' },
  { k: 'Seats', v: '18 of 25' },
  { k: 'Region', v: 'Frankfurt' },
  { k: 'Renews', v: 'Dec 1, 2026' },
];

@Component({
  selector: 'sc-disp-description-list-page',
  imports: [DISP_IMPORTS, RuDescriptionList, RuCard, RuAutoSkeleton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Description list" lede="Label and value pairs.">
      <sc-versions>
        <sc-version name="well" label="Rows in well · default">
          <ru-description-list class="demo">
            @for (p of pairs; track p.k) {
              <div><dt>{{ p.k }}</dt><dd>{{ p.v }}</dd></div>
            }
          </ru-description-list>
        </sc-version>
        <sc-version name="none" label="Rows in card">
          <ru-card class="demo">
            <ru-description-list surface="none">
              @for (p of pairs; track p.k) {
                <div><dt>{{ p.k }}</dt><dd>{{ p.v }}</dd></div>
              }
            </ru-description-list>
          </ru-card>
        </sc-version>
        <sc-version name="tiles" label="Tiles">
          <ru-card class="demo">
            <ru-description-list layout="tiles" surface="none">
              @for (p of pairs; track p.k) {
                <div><dt>{{ p.k }}</dt><dd>{{ p.v }}</dd></div>
              }
            </ru-description-list>
          </ru-card>
        </sc-version>
      </sc-versions>

      <sc-section title="Settings">
        <div class="stack">
          <div class="controls">
            <label class="ctrl">
              <span>Layout</span>
              <ru-segmented [value]="layout()" (valueChange)="layout.set($event ?? 'rows')" aria-label="Layout">
                <button ruToggle="rows">rows</button>
                <button ruToggle="tiles">tiles</button>
              </ru-segmented>
            </label>
            <label class="ctrl">
              <span>Surface</span>
              <ru-segmented [value]="surface()" (valueChange)="surface.set($event ?? 'well')" aria-label="Surface">
                <button ruToggle="well">well</button>
                <button ruToggle="none">none</button>
              </ru-segmented>
            </label>
            <ru-switch [checked]="load.loading()" (checkedChange)="load.loading.set($event)">Loading</ru-switch>
          </div>
          <ru-description-list class="demo" [layout]="layout()" [surface]="surface()" [ruSkeleton]="load.loading()">
            @for (p of load.items(); track $index) {
              <div><dt>{{ p.k }}</dt><dd>{{ p.v }}</dd></div>
            }
          </ru-description-list>
        </div>
      </sc-section>

      <sc-section title="Long values and one pair">
        <ru-description-list class="demo">
          <div><dt>Webhook</dt><dd>https://hooks.example.com/workspaces/ruby-labs/deployments/production</dd></div>
          <div><dt>Owner</dt><dd>{{ reviewer.name }}, Design engineering, Lisbon office</dd></div>
        </ru-description-list>
        <ru-description-list class="demo">
          <div><dt>Status</dt><dd>Active</dd></div>
        </ru-description-list>
      </sc-section>
    </sc-page>
  `,
  styles: [DISP_STYLES],
})
export class DispDescriptionListPage {
  protected readonly reviewer = REVIEWER;
  protected readonly pairs = PAIRS;
  protected readonly layout = signal<RuDescriptionLayout>('rows');
  protected readonly surface = signal<RuDescriptionSurface>('well');
  protected readonly load = demoLoad(PAIRS, { k: 'Label', v: 'Value text' });
}
