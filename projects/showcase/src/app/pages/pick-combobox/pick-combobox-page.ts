import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuCombobox, RuSwitch } from '@reazndev/ruby-ui';
import { REVIEWER } from '../demo-people';
import { SC_KIT } from '../../kit/kit';
import { PEOPLE } from '../pick-shared/data';

@Component({
  selector: 'sc-pick-combobox-page',
  imports: [SC_KIT, RuCombobox, RuSwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Combobox" lede="Type to narrow the list. Ranked like cmdk, with the matched letters in bold.">
      <sc-section title="Tweak">
        <div class="tweak">
          <div class="stage">
            <div class="col">
              <ru-combobox [options]="people" [(value)]="owner" [disabled]="disabled()" [loading]="loading()" placeholder="Assign to" aria-label="Owner" />
              <p class="note">{{ owner() ?? '—' }}</p>
            </div>
          </div>
          <div class="controls">
            <ru-switch [(checked)]="loading">Loading</ru-switch>
            <ru-switch [(checked)]="disabled">Disabled</ru-switch>
          </div>
        </div>
      </sc-section>

      <sc-section title="No value">
        <ru-combobox [options]="people" [(value)]="empty" placeholder="Assign to" aria-label="Owner" />
      </sc-section>

      <sc-section title="Loading">
        <ru-combobox loading [options]="people" placeholder="Assign to" aria-label="Owner" />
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
  protected readonly owner = signal<string | undefined>(REVIEWER.id);
  protected readonly empty = signal<string | undefined>(undefined);
  protected readonly loading = signal(false);
  protected readonly disabled = signal(false);
}
