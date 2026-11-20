import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuCombobox } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';
import { PEOPLE } from '../pick-shared/data';

@Component({
  selector: 'sc-pick-combobox-page',
  imports: [SC_KIT, RuCombobox],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Combobox" lede="Type to narrow the list. Ranked like cmdk, with the matched letters in bold.">
      <sc-section title="Default">
        <div class="col">
          <ru-combobox [options]="people" [(value)]="owner" placeholder="Assign to" aria-label="Owner" />
          <p class="note">{{ owner() ?? '—' }}</p>
        </div>
      </sc-section>

      <sc-section title="No value">
        <ru-combobox [options]="people" [(value)]="empty" placeholder="Assign to" aria-label="Owner" />
      </sc-section>

      <sc-section title="Disabled">
        <ru-combobox disabled [options]="people" [value]="owner()" placeholder="Assign to" aria-label="Owner" />
      </sc-section>
    </sc-page>
  `,
  styleUrl: '../pick-shared/pick.scss',
})
export class PickComboboxPage {
  protected readonly people = PEOPLE;
  protected readonly owner = signal<string | undefined>('grace-hopper');
  protected readonly empty = signal<string | undefined>(undefined);
}
