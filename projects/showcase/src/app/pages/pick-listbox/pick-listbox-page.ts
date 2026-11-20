import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuListbox } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';
import { LABELS, PEOPLE, STATUSES } from '../pick-shared/data';

@Component({
  selector: 'sc-pick-listbox-page',
  imports: [SC_KIT, RuListbox],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Listbox" lede="One highlight slides between rows and follows the pointer.">
      <sc-versions>
        <sc-version name="raised" label="Raised thumb, default">
          <div class="col">
            <ru-listbox class="wide" [options]="statuses" [(value)]="status" aria-label="Status" />
            <p class="note">{{ status() }}</p>
          </div>
        </sc-version>
        <sc-version name="pill" label="Soft pill">
          <div class="col">
            <ru-listbox class="wide" look="pill" [options]="statuses" [(value)]="status2" aria-label="Status" />
            <p class="note">{{ status2() }}</p>
          </div>
        </sc-version>
      </sc-versions>

      <sc-section title="Several choices">
        <ru-listbox class="wide" mode="multiple" [options]="labels" [(value)]="picked" aria-label="Labels" />
        <ru-listbox class="wide" look="pill" mode="multiple" [options]="labels" [(value)]="picked" aria-label="Labels" />
      </sc-section>

      <sc-section title="Long list">
        <ru-listbox class="wide" [options]="people" [(value)]="person" aria-label="Owner" />
        <ru-listbox class="wide" look="pill" [options]="people" [(value)]="person" aria-label="Owner" />
      </sc-section>

      <sc-section title="Disabled">
        <ru-listbox class="wide" disabled [options]="statuses" [value]="status()" aria-label="Status" />
        <ru-listbox class="wide" look="pill" disabled [options]="statuses" [value]="status2()" aria-label="Status" />
      </sc-section>
    </sc-page>
  `,
  styleUrl: '../pick-shared/pick.scss',
})
export class PickListboxPage {
  protected readonly statuses = STATUSES;
  protected readonly labels = LABELS.slice(0, 6);
  protected readonly people = PEOPLE;
  protected readonly status = signal(['progress']);
  protected readonly status2 = signal(['todo']);
  protected readonly picked = signal(['bug', 'design']);
  protected readonly person = signal(['grace-hopper']);
}
