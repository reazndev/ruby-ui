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
        <sc-version name="A" label="Chips inside">
          <ru-multi-select [options]="labels" [(value)]="a" placeholder="Labels" aria-label="Labels" />
        </sc-version>
        <sc-version name="B" label="Chips below">
          <ru-multi-select look="below" [options]="labels" [(value)]="b" placeholder="Add label" aria-label="Labels" />
        </sc-version>
        <sc-version name="C" label="Rolling count">
          <ru-multi-select look="count" [options]="labels" [(value)]="c" placeholder="Labels" aria-label="Labels" />
        </sc-version>
      </sc-versions>
    </sc-page>
  `,
  styleUrl: '../pick-shared/pick.scss',
})
export class PickMultiSelectPage {
  protected readonly labels = LABELS;
  protected readonly a = signal(['bug', 'design']);
  protected readonly b = signal(['perf', 'a11y', 'docs']);
  protected readonly c = signal(['feature', 'security']);
}
