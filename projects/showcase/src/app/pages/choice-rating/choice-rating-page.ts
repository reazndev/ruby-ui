import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { RubyRating, RubySwitch } from '@reazndev/ruby-ui/choice';
import { RubyNumberField } from '@reazndev/ruby-ui/fields';
import { SC_KIT } from '../../kit/kit';
import { ScReadout } from '../choice-shared/readout';

@Component({
  selector: 'sc-choice-rating-page',
  imports: [SC_KIT, RubyRating, RubyNumberField, RubySwitch, ReactiveFormsModule, ScReadout],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Rating" lede="The filled pills fuse into one; hover to preview and the pill stretches to follow.">
      <sc-section title="Playground">
        <div class="row controls">
          <ruby-number-field class="count" [(value)]="count" [min]="1" [max]="12" aria-label="Count" />
          <ruby-switch [(checked)]="readonly">Read only</ruby-switch>
          <ruby-switch [(checked)]="disabled">Disabled</ruby-switch>
        </div>
        <div class="col">
          <ruby-rating [(value)]="score" [count]="count() ?? 5" [readonly]="readonly()" [disabled]="disabled()" aria-label="Playground rating" />
        </div>
      </sc-section>

      <sc-section title="Pill meter">
        <div class="col">
          <ruby-rating [value]="3" aria-label="Rating" />
          <ruby-rating [value]="0" aria-label="Unrated" />
        </div>
      </sc-section>

      <sc-section title="Read only and disabled">
        <div class="col">
          <ruby-rating [value]="4" readonly aria-label="Average rating" />
          <ruby-rating [value]="2" disabled aria-label="Locked rating" />
        </div>
      </sc-section>

      <sc-section title="Form control">
        <div class="col">
          <ruby-rating count="6" [formControl]="effort" aria-label="Effort" />
          <sc-readout [value]="value()" />
        </div>
      </sc-section>
    </sc-page>
  `,
  styleUrls: ['../choice-shared/choice.scss'],
  styles: `.count { width: 140px; }`,
})
export class ChoiceRatingPage {
  protected readonly count = signal<number | null>(5);
  protected readonly score = signal(3);
  protected readonly readonly = signal(false);
  protected readonly disabled = signal(false);
  protected readonly effort = new FormControl(2);
  protected readonly value = toSignal(this.effort.valueChanges, { initialValue: this.effort.value });
}
