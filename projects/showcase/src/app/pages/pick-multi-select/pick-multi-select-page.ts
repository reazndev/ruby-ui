import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuMultiSelect, RuMultiSelectLook, RuSegmented, RuSwitch, RuToggle } from '@reazndev/ruby-ui';
import { SC_KIT } from '../../kit/kit';
import { LABELS, PEOPLE } from '../pick-shared/data';

@Component({
  selector: 'sc-pick-multi-select-page',
  imports: [SC_KIT, RuMultiSelect, RuSegmented, RuToggle, RuSwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Multi-select" lede="Pick several; chips come and go with motion.">
      <sc-versions>
        <sc-version name="chips" label="Chips inside, default">
          <ru-multi-select [options]="labels" [(value)]="chips" placeholder="Labels" aria-label="Labels" />
        </sc-version>
        <sc-version name="count" label="Rolling count">
          <ru-multi-select look="count" [options]="labels" [(value)]="count" placeholder="Labels" aria-label="Labels" />
        </sc-version>
      </sc-versions>

      <sc-section title="Tweak">
        <div class="tweak">
          <div class="stage">
            <ru-multi-select
              [look]="look()"
              [options]="long() ? people : labels"
              [(value)]="tweaked"
              [disabled]="disabled()"
              [loading]="loading()"
              placeholder="Add"
              aria-label="Demo"
            />
          </div>
          <div class="controls">
            <ru-segmented [value]="look()" (valueChange)="look.set($event ?? 'chips')" aria-label="Look">
              <button ruToggle="chips">Chips</button>
              <button ruToggle="count">Count</button>
            </ru-segmented>
            <ru-switch [(checked)]="long">Long list</ru-switch>
            <ru-switch [(checked)]="loading">Loading</ru-switch>
            <ru-switch [(checked)]="disabled">Disabled</ru-switch>
          </div>
        </div>
      </sc-section>

      <sc-section title="Many picked">
        <ru-multi-select [options]="labels" [(value)]="many" placeholder="Labels" aria-label="Labels" />
      </sc-section>

      <sc-section title="Loading">
        <ru-multi-select loading [options]="labels" placeholder="Labels" aria-label="Labels" />
      </sc-section>

      <sc-section title="Disabled">
        <ru-multi-select disabled [options]="labels" [value]="chips()" placeholder="Labels" aria-label="Labels" />
        <ru-multi-select look="count" disabled [options]="labels" [value]="count()" placeholder="Labels" aria-label="Labels" />
      </sc-section>
    </sc-page>
  `,
  styleUrl: '../pick-shared/pick.scss',
})
export class PickMultiSelectPage {
  protected readonly labels = LABELS;
  protected readonly people = PEOPLE;
  protected readonly chips = signal(['bug', 'design']);
  protected readonly count = signal(['feature', 'security']);
  protected readonly many = signal(LABELS.slice(0, 6).map((l) => l.value));

  protected readonly tweaked = signal<string[]>([]);
  protected readonly look = signal<RuMultiSelectLook>('chips');
  protected readonly long = signal(false);
  protected readonly loading = signal(false);
  protected readonly disabled = signal(false);
}
