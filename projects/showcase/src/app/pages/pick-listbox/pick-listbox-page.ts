import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuListbox } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';
import { LABELS, STATUSES } from '../pick-shared/data';

@Component({
  selector: 'sc-pick-listbox-page',
  imports: [SC_KIT, RuListbox],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Listbox" lede="One highlight slides between rows and follows the pointer.">
      <sc-versions>
        <sc-version name="A" label="Soft pill">
          <div class="col">
            <ru-listbox class="wide" [options]="statuses" [(value)]="status" aria-label="Status" />
            <p class="note">{{ status() }}</p>
          </div>
        </sc-version>
        <sc-version name="B" label="Raised thumb">
          <div class="col">
            <ru-listbox class="wide" look="raised" [options]="statuses" [(value)]="status2" aria-label="Status" />
            <p class="note">{{ status2() }}</p>
          </div>
        </sc-version>
        <sc-version name="C" label="Tinted boxes">
          <div class="col">
            <ru-listbox class="wide" look="tint" mode="multiple" [options]="labels" [(value)]="picked" aria-label="Labels" />
            <p class="note">{{ picked() }}</p>
          </div>
        </sc-version>
      </sc-versions>
    </sc-page>
  `,
  styleUrl: '../pick-shared/pick.scss',
})
export class PickListboxPage {
  protected readonly statuses = STATUSES;
  protected readonly labels = LABELS.slice(0, 6);
  protected readonly status = signal(['progress']);
  protected readonly status2 = signal(['todo']);
  protected readonly picked = signal(['bug', 'design']);
}
