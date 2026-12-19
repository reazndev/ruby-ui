import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  type RubyDescriptionLayout,
  RubyDescriptionList,
  type RubyDescriptionSurface,
} from '@reazndev/ruby-ui/display';
import { RubyAutoSkeleton } from '@reazndev/ruby-ui/feedback';
import { RubyCard } from '@reazndev/ruby-ui/layout';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { REVIEWER } from '@showcase/pages/demo-people';
import { DISP_IMPORTS, DISP_STYLES } from '@showcase/pages/disp-shared/disp';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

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
  imports: [DISP_IMPORTS, RubyDescriptionList, RubyCard, RubyAutoSkeleton, RubySelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Description list"
      lede="Label and value pairs."
    >
      <sc-versions>
        <sc-version
          name="well"
          label="Rows in well · default"
        >
          <ruby-description-list class="demo">
            @for (p of pairs; track p.k) {
              <div
                ><dt>{{ p.k }}</dt
                ><dd>{{ p.v }}</dd></div
              >
            }
          </ruby-description-list>
        </sc-version>
      </sc-versions>

      <sc-section title="Rows in card">
        <ng-container *rubyLazy>
          <ruby-card class="demo">
            <ruby-description-list surface="none">
              @for (p of pairs; track p.k) {
                <div
                  ><dt>{{ p.k }}</dt
                  ><dd>{{ p.v }}</dd></div
                >
              }
            </ruby-description-list>
          </ruby-card>
        </ng-container>
      </sc-section>

      <sc-section title="Tiles">
        <ng-container *rubyLazy>
          <ruby-card class="demo">
            <ruby-description-list
              layout="tiles"
              surface="none"
            >
              @for (p of pairs; track p.k) {
                <div
                  ><dt>{{ p.k }}</dt
                  ><dd>{{ p.v }}</dd></div
                >
              }
            </ruby-description-list>
          </ruby-card>
        </ng-container>
      </sc-section>

      <sc-section title="Loading">
        <ng-container *rubyLazy>
          <ruby-description-list
            class="demo"
            [rubySkeleton]="true"
          >
            @for (p of pairs; track p.k) {
              <div
                ><dt>{{ p.k }}</dt
                ><dd>{{ p.v }}</dd></div
              >
            }
          </ruby-description-list>
        </ng-container>
      </sc-section>

      <sc-section title="Long values and one pair">
        <ng-container *rubyLazy>
          <ruby-description-list class="demo">
            <div
              ><dt>Webhook</dt
              ><dd>https://hooks.example.com/workspaces/ruby-labs/deployments/production</dd></div
            >
            <div
              ><dt>Owner</dt><dd>{{ reviewer.name }}, Design engineering, Lisbon office</dd></div
            >
          </ruby-description-list>
          <ruby-description-list class="demo">
            <div><dt>Status</dt><dd>Active</dd></div>
          </ruby-description-list>
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{ layout: layout(), surface: surface(), loading: loading() }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Layout
            <ruby-select
              [options]="layoutOptions"
              [value]="layout()"
              (valueChange)="layout.set($event ?? 'rows')"
              aria-label="Layout"
          /></label>
          <label class="ctrl"
            >Surface
            <ruby-select
              [options]="surfaceOptions"
              [value]="surface()"
              (valueChange)="surface.set($event ?? 'well')"
              aria-label="Surface"
          /></label>
          <ruby-switch [(checked)]="loading">Loading</ruby-switch>
        </div>
        <ng-container *rubyLazy>
          <ruby-description-list
            class="demo"
            [layout]="layout()"
            [surface]="surface()"
            [rubySkeleton]="loading()"
          >
            <div><dt>Plan</dt><dd>Pro, yearly</dd></div>
            <div><dt>Seats</dt><dd>18 of 25</dd></div>
            <div><dt>Region</dt><dd>Frankfurt</dd></div>
          </ruby-description-list>
        </ng-container>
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
  protected readonly loading = signal(false);
  protected readonly layoutOptions = pickOptions<RubyDescriptionLayout>(['rows', 'tiles']);
  protected readonly surfaceOptions = pickOptions<RubyDescriptionSurface>(['well', 'none']);
}
