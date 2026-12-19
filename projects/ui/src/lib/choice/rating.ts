import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  type ElementRef,
  input,
  model,
  numberAttribute,
  viewChildren,
} from '@angular/core';
import { ngpRating, NgpRatingItem, provideRatingState } from 'ng-primitives/rating';

import { provideValueAccessor, RubyFormControl } from './form-control';
import { RubyFuse } from '../foundations/fuse/fuse';

/**
 * A rating input drawn as a meter: a row of sunken pills, and the filled ones fuse into one ruby
 * pill that stretches as the value grows. Hovering previews the value the same way:
 *
 *   <ruby-rating [(value)]="score" aria-label="Rating" />
 *   <ruby-rating count="6" formControlName="effort" aria-label="Effort" />
 *
 * Works with signal forms (`value` model), reactive and template forms. Pointer preview, keys
 * and ARIA (a slider) come from ng-primitives' rating.
 */
@Component({
  selector: 'ruby-rating',
  imports: [NgpRatingItem, RubyFuse],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideRatingState(), provideValueAccessor(() => RubyRating)],
  host: { class: 'ruby-rating' },
  template: `
    <span
      *ngpRatingItem
      class="item"
      ><span
        #pill
        class="pill"
      ></span
    ></span>
    <ruby-fuse
      [items]="pills()"
      [on]="filled()"
      paint="primary"
      origin="start"
    />
  `,
  styleUrl: './rating.scss',
})
export class RubyRating extends RubyFormControl<number> {
  readonly value = model(0);
  readonly count = input(5, { transform: numberAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });

  protected readonly control = this.value;
  protected readonly empty = 0;

  private readonly state = ngpRating({
    value: this.value,
    count: this.count,
    disabled: this.isDisabled,
    readonly: this.readonly,
    onValueChange: (value) => this.commit(value),
  });

  private readonly pillRefs = viewChildren<ElementRef<HTMLElement>>('pill');
  protected readonly pills = computed(() => this.pillRefs().map((ref) => ref.nativeElement));
  /** The pills on display as filled: the hovered preview, else the value. */
  protected readonly filled = computed(() =>
    Array.from({ length: this.count() }, (_, i) => this.state.itemState(i + 1).checked),
  );
}
