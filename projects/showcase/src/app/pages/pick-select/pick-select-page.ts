import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuSegmented, RuSelect, RuSelectLook, RuSwitch, RuToggle } from '@reazndev/ruby-ui';
import { SC_KIT } from '../../kit/kit';
import { PEOPLE, STATUSES } from '../pick-shared/data';

@Component({
  selector: 'sc-pick-select-page',
  imports: [SC_KIT, RuSelect, RuSegmented, RuToggle, RuSwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Select" lede="A pill that opens a list from where you clicked.">
      <sc-section title="Tweak">
        <div class="tweak">
          <div class="stage">
            <ru-select
              [look]="look()"
              [search]="search()"
              [disabled]="disabled()"
              [loading]="loading()"
              [options]="long() ? people : statuses"
              [(value)]="tweaked"
              placeholder="Pick one"
              aria-label="Demo"
            />
          </div>
          <div class="controls">
            <ru-segmented [value]="look()" (valueChange)="look.set($event ?? 'raised')" aria-label="Look">
              <button ruToggle="raised">Raised</button>
              <button ruToggle="quiet">Quiet</button>
            </ru-segmented>
            <ru-switch [(checked)]="search">Search</ru-switch>
            <ru-switch [(checked)]="long">Long list</ru-switch>
            <ru-switch [(checked)]="loading">Loading</ru-switch>
            <ru-switch [(checked)]="disabled">Disabled</ru-switch>
          </div>
        </div>
      </sc-section>

      <sc-section title="Default">
        <div class="col">
          <ru-select [options]="statuses" [(value)]="status" aria-label="Status" />
          <p class="note">{{ status() }}</p>
        </div>
      </sc-section>

      <sc-section title="With search">
        <div class="col">
          <ru-select search [options]="people" [(value)]="owner" placeholder="Owner" aria-label="Owner" />
          <p class="note">{{ owner() ?? '—' }}</p>
        </div>
      </sc-section>

      <sc-section title="Long list">
        <ru-select [options]="people" [(value)]="owner" placeholder="Owner" aria-label="Owner" />
      </sc-section>

      <sc-section title="Quiet, for toolbars on a raised surface">
        <ru-select look="quiet" [options]="statuses" [(value)]="status" aria-label="Status" />
      </sc-section>

      <sc-section title="Loading">
        <ru-select loading [options]="statuses" placeholder="Status" aria-label="Status" />
      </sc-section>

      <sc-section title="Disabled">
        <ru-select disabled [options]="statuses" [value]="status()" aria-label="Status" />
        <ru-select search disabled [options]="people" [value]="owner()" placeholder="Owner" aria-label="Owner" />
      </sc-section>
    </sc-page>
  `,
  styleUrl: '../pick-shared/pick.scss',
})
export class PickSelectPage {
  protected readonly statuses = STATUSES;
  protected readonly people = PEOPLE;
  protected readonly status = signal<string | undefined>('progress');
  protected readonly owner = signal<string | undefined>(undefined);

  protected readonly tweaked = signal<string | undefined>(undefined);
  protected readonly look = signal<RuSelectLook>('raised');
  protected readonly search = signal(false);
  protected readonly long = signal(false);
  protected readonly loading = signal(false);
  protected readonly disabled = signal(false);
}
