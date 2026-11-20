import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuSelect } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';
import { PEOPLE, STATUSES } from '../pick-shared/data';

@Component({
  selector: 'sc-pick-select-page',
  imports: [SC_KIT, RuSelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Select" lede="A pill that opens a list from where you clicked.">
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
}
