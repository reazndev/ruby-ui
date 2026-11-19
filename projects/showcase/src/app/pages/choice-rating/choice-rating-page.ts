import { ChangeDetectionStrategy, Component } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { RuRating, RuRatingLook } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';
import { ScReadout } from '../choice-shared/readout';

@Component({
  selector: 'sc-choice-rating-page',
  imports: [SC_KIT, RuRating, ReactiveFormsModule, ScReadout],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Rating" lede="Hover to preview; picking pops each item in turn.">
      <sc-versions>
        @for (v of versions; track v.look) {
          <sc-version [name]="v.name" [label]="v.label">
            <div class="col">
              <ru-rating [look]="v.look" [value]="3" aria-label="Rating" />
              <ru-rating [look]="v.look" [value]="4" readonly aria-label="Average rating" />
            </div>
          </sc-version>
        }
      </sc-versions>

      <sc-section title="Half stars">
        <ru-rating [value]="3.5" allowHalf aria-label="Rating" />
      </sc-section>

      <sc-section title="Form control">
        <div class="col">
          <ru-rating look="pills" count="6" [formControl]="effort" aria-label="Effort" />
          <sc-readout [value]="value()" />
        </div>
      </sc-section>
    </sc-page>
  `,
  styleUrls: ['../choice-shared/choice.scss'],
})
export class ChoiceRatingPage {
  protected readonly versions: { name: string; label: string; look: RuRatingLook }[] = [
    { name: 'A', label: 'Ruby stars', look: 'stars' },
    { name: 'B', label: 'Pill meter', look: 'pills' },
    { name: 'C', label: 'Number chips', look: 'numbers' },
  ];

  protected readonly effort = new FormControl(2);
  protected readonly value = toSignal(this.effort.valueChanges, { initialValue: this.effort.value });
}
