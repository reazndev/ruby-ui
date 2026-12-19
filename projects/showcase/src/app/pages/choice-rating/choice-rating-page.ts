import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { RubyRating, RubySwitch } from '@reazndev/ruby-ui/choice';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { SC_KIT } from '@showcase/kit/kit';
import { ScReadout } from '@showcase/pages/choice-shared/readout';

@Component({
  selector: 'sc-choice-rating-page',
  imports: [SC_KIT, RubyRating, RubySwitch, RubySelect, ReactiveFormsModule, ScReadout],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Rating"
      lede="The filled pills fuse into one; hover to preview and the pill stretches to follow."
    >
      <sc-section title="Pill meter">
        <div class="col">
          <ruby-rating
            [value]="3"
            aria-label="Rating"
          />
          <ruby-rating
            [value]="0"
            aria-label="Unrated"
          />
        </div>
      </sc-section>

      <sc-section title="Read only and disabled">
        <ng-container *rubyLazy>
          <div class="col">
            <ruby-rating
              [value]="4"
              readonly
              aria-label="Average rating"
            />
            <ruby-rating
              [value]="2"
              disabled
              aria-label="Locked rating"
            />
          </div>
        </ng-container>
      </sc-section>

      <sc-section title="Custom count">
        <ng-container *rubyLazy>
          <div class="col">
            <ruby-rating
              [value]="2"
              count="3"
              aria-label="Rating out of three"
            />
            <ruby-rating
              [value]="7"
              count="10"
              aria-label="Rating out of ten"
            />
          </div>
        </ng-container>
      </sc-section>

      <sc-section title="Form control">
        <ng-container *rubyLazy>
          <div class="col">
            <ruby-rating
              count="6"
              [formControl]="effort"
              aria-label="Effort"
            />
            <sc-readout [value]="value()" />
          </div>
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{ score: score(), count: count(), readonly: readonly(), disabled: disabled() }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Count
            <ruby-select
              [options]="countOptions"
              [value]="count()"
              (valueChange)="count.set($event ?? 5)"
              aria-label="Count"
          /></label>
          <ruby-switch [(checked)]="readonly">Read only</ruby-switch>
          <ruby-switch [(checked)]="disabled">Disabled</ruby-switch>
        </div>
        <ng-container *rubyLazy>
          <ruby-rating
            [(value)]="score"
            [count]="count()"
            [readonly]="readonly()"
            [disabled]="disabled()"
            aria-label="Rating"
          />
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styleUrls: ['../choice-shared/choice.scss'],
})
export class ChoiceRatingPage {
  protected readonly count = signal(5);
  protected readonly countOptions = [3, 5, 7, 10].map((value) => ({ value, label: String(value) }));
  protected readonly score = signal(3);
  protected readonly readonly = signal(false);
  protected readonly disabled = signal(false);
  protected readonly effort = new FormControl(2);
  protected readonly value = toSignal(this.effort.valueChanges, {
    initialValue: this.effort.value,
  });
}
