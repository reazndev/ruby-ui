import { ChangeDetectionStrategy, Component } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { RuRating } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';
import { ScReadout } from '../choice-shared/readout';

@Component({
  selector: 'sc-choice-rating-page',
  imports: [SC_KIT, RuRating, ReactiveFormsModule, ScReadout],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Rating" lede="The filled pills fuse into one; hover to preview and the pill stretches to follow.">
      <sc-section title="Pill meter">
        <div class="col">
          <ru-rating [value]="3" aria-label="Rating" />
          <ru-rating [value]="0" aria-label="Unrated" />
        </div>
      </sc-section>

      <sc-section title="Read only and disabled">
        <div class="col">
          <ru-rating [value]="4" readonly aria-label="Average rating" />
          <ru-rating [value]="2" disabled aria-label="Locked rating" />
        </div>
      </sc-section>

      <sc-section title="Form control">
        <div class="col">
          <ru-rating count="6" [formControl]="effort" aria-label="Effort" />
          <sc-readout [value]="value()" />
        </div>
      </sc-section>
    </sc-page>
  `,
  styleUrls: ['../choice-shared/choice.scss'],
})
export class ChoiceRatingPage {
  protected readonly effort = new FormControl(2);
  protected readonly value = toSignal(this.effort.valueChanges, { initialValue: this.effort.value });
}
