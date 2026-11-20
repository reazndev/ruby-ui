import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuMultiSelect } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';
import { LABELS } from '../pick-shared/data';

@Component({
  selector: 'sc-pick-multi-select-page',
  imports: [SC_KIT, RuMultiSelect],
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
  protected readonly chips = signal(['bug', 'design']);
  protected readonly count = signal(['feature', 'security']);
}
