import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuInlineSelect, RuSelect } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';
import { PEOPLE, STATUSES } from '../pick-shared/data';

@Component({
  selector: 'sc-pick-select-page',
  imports: [SC_KIT, RuSelect, RuInlineSelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Select" lede="A pill that opens a list from where you clicked.">
      <sc-versions>
        <sc-version name="A" label="Popover list">
          <div class="col">
            <ru-select [options]="statuses" [(value)]="status" aria-label="Status" />
            <p class="note">{{ status() }}</p>
          </div>
        </sc-version>
        <sc-version name="B" label="Inline expand">
          <div class="col">
            <ru-inline-select [options]="statuses" [(value)]="status2" aria-label="Status" />
            <p class="note">{{ status2() }}</p>
          </div>
        </sc-version>
        <sc-version name="C" label="Search on top">
          <div class="col">
            <ru-select search [options]="people" [(value)]="owner" placeholder="Owner" aria-label="Owner" />
            <p class="note">{{ owner() ?? '—' }}</p>
          </div>
        </sc-version>
      </sc-versions>
    </sc-page>
  `,
  styleUrl: '../pick-shared/pick.scss',
})
export class PickSelectPage {
  protected readonly statuses = STATUSES;
  protected readonly people = PEOPLE;
  protected readonly status = signal<string | undefined>('progress');
  protected readonly status2 = signal<string | undefined>('todo');
  protected readonly owner = signal<string | undefined>(undefined);
}
