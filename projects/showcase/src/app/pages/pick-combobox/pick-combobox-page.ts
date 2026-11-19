import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuCombobox } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';
import { PEOPLE } from '../pick-shared/data';

@Component({
  selector: 'sc-pick-combobox-page',
  imports: [SC_KIT, RuCombobox],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Combobox" lede="Type to narrow the list. Ranked like cmdk.">
      <sc-versions>
        <sc-version name="A" label="Popover list">
          <div class="col">
            <ru-combobox [options]="people" [(value)]="a" placeholder="Assign to" aria-label="Owner" />
            <p class="note">{{ a() ?? '—' }}</p>
          </div>
        </sc-version>
        <sc-version name="B" label="Ghost complete">
          <div class="col">
            <ru-combobox complete [options]="people" [(value)]="b" placeholder="Assign to" aria-label="Owner" />
            <p class="note">{{ b() ?? '—' }}</p>
          </div>
        </sc-version>
        <sc-version name="C" label="Bold matches">
          <div class="col">
            <ru-combobox marks [options]="people" [(value)]="c" placeholder="Assign to" aria-label="Owner" />
            <p class="note">{{ c() ?? '—' }}</p>
          </div>
        </sc-version>
      </sc-versions>
    </sc-page>
  `,
  styleUrl: '../pick-shared/pick.scss',
})
export class PickComboboxPage {
  protected readonly people = PEOPLE;
  protected readonly a = signal<string | undefined>(undefined);
  protected readonly b = signal<string | undefined>(undefined);
  protected readonly c = signal<string | undefined>('grace-hopper');
}
