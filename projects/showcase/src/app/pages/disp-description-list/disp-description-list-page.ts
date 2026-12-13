import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyDescriptionLayout, RubyDescriptionList, RubyDescriptionSurface } from '@reazndev/ruby-ui/display';
import { RubyAutoSkeleton } from '@reazndev/ruby-ui/feedback';
import { RubyCard } from '@reazndev/ruby-ui/layout';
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
  imports: [DISP_IMPORTS, RubyDescriptionList, RubyCard, RubyAutoSkeleton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Description list" lede="Label and value pairs.">
      <sc-versions>
        <sc-version name="well" label="Rows in well · default">
          <ruby-description-list class="demo">
            @for (p of pairs; track p.k) {
              <div><dt>{{ p.k }}</dt><dd>{{ p.v }}</dd></div>
            }
          </ruby-description-list>
        </sc-version>
        <sc-version name="none" label="Rows in card">
          <ruby-card class="demo">
            <ruby-description-list surface="none">
              @for (p of pairs; track p.k) {
                <div><dt>{{ p.k }}</dt><dd>{{ p.v }}</dd></div>
              }
            </ruby-description-list>
          </ruby-card>
        </sc-version>
        <sc-version name="tiles" label="Tiles">
          <ruby-card class="demo">
            <ruby-description-list layout="tiles" surface="none">
              @for (p of pairs; track p.k) {
                <div><dt>{{ p.k }}</dt><dd>{{ p.v }}</dd></div>
              }
            </ruby-description-list>
          </ruby-card>
        </sc-version>
      </sc-versions>

      <sc-section title="Settings">
        <div class="controls">
          <label class="ctrl">
            <span>Layout</span>
            <ruby-segmented [value]="layout()" (valueChange)="layout.set($event ?? 'rows')" aria-label="Layout">
              <button rubyToggle="rows">rows</button>
              <button rubyToggle="tiles">tiles</button>
            </ruby-segmented>
          </label>
          <label class="ctrl">
            <span>Surface</span>
            <ruby-segmented [value]="surface()" (valueChange)="surface.set($event ?? 'well')" aria-label="Surface">
              <button rubyToggle="well">well</button>
              <button rubyToggle="none">none</button>
            </ruby-segmented>
          </label>
          <ruby-switch [checked]="load.loading()" (checkedChange)="load.loading.set($event)">Loading</ruby-switch>
        </div>
        <div class="stack">
          <ruby-description-list class="demo" [layout]="layout()" [surface]="surface()" [rubySkeleton]="load.loading()">
            @for (p of load.items(); track $index) {
              <div><dt>{{ p.k }}</dt><dd>{{ p.v }}</dd></div>
            }
          </ruby-description-list>
        </div>
      </sc-section>

      <sc-section title="Long values and one pair">
        <ruby-description-list class="demo">
          <div><dt>Webhook</dt><dd>https://hooks.example.com/workspaces/ruby-labs/deployments/production</dd></div>
          <div><dt>Owner</dt><dd>{{ reviewer.name }}, Design engineering, Lisbon office</dd></div>
        </ruby-description-list>
        <ruby-description-list class="demo">
          <div><dt>Status</dt><dd>Active</dd></div>
        </ruby-description-list>
      </sc-section>
    </sc-page>
  `,
  styles: [DISP_STYLES],
})
export class DispDescriptionListPage {
  protected readonly reviewer = REVIEWER;
  protected readonly pairs = PAIRS;
  protected readonly layout = signal<RubyDescriptionLayout>('rows');
  protected readonly surface = signal<RubyDescriptionSurface>('well');
  protected readonly load = demoLoad(PAIRS, { k: 'Label', v: 'Value text' });
}
