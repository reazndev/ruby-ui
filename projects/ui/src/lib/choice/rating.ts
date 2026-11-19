import { ChangeDetectionStrategy, Component, booleanAttribute, computed, input, model, numberAttribute, signal } from '@angular/core';
import { NgpRatingItem, ngpRating, provideRatingState } from 'ng-primitives/rating';
import { RuLayer } from '../foundations/shape/layer';
import { RuShape } from '../foundations/shape/shape';
import { RuFormControl, provideValueAccessor } from './form-control';

/**
 * - `stars`: round-cornered stars with a ruby gradient; supports half values.
 * - `pills`: a row of pills that fill like a meter.
 * - `numbers`: raised round chips 1…n; the picked one turns ruby, those below it ruby text.
 */
export type RuRatingLook = 'stars' | 'pills' | 'numbers';

let uid = 0;

/**
 * A rating input. Hovering previews the value; picking pops the filled items in turn:
 *
 *   <ru-rating [(value)]="score" aria-label="Rating" />
 *   <ru-rating look="pills" count="6" formControlName="effort" aria-label="Effort" />
 *
 * Works with signal forms (`value` model), reactive and template forms. Pointer preview, keys
 * and ARIA (a slider) come from ng-primitives' rating.
 */
@Component({
  selector: 'ru-rating',
  imports: [NgpRatingItem, RuShape, RuLayer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideRatingState(), provideValueAccessor(() => RuRating)],
  host: { class: 'ru-rating', '[attr.data-look]': 'look()', '[attr.data-pop]': 'pop()' },
  template: `
    <span *ngpRatingItem="let item" class="item" [style.--i]="item.index">
      @switch (look()) {
        @case ('stars') {
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <defs>
              <linearGradient [attr.id]="id + 'g'" x1="0" y1="0" x2="0" y2="1">
                <stop class="g-top" offset="0" />
                <stop class="g-bot" offset="1" />
              </linearGradient>
              <clipPath [attr.id]="id + 'c' + item.index">
                <rect x="0" y="0" height="24" [attr.width]="24 * item.fraction" />
              </clipPath>
            </defs>
            <path class="empty" [attr.d]="star" />
            <path class="full" [attr.d]="star" [attr.fill]="'url(#' + id + 'g)'" [attr.stroke]="'url(#' + id + 'g)'" [attr.clip-path]="'url(#' + id + 'c' + item.index + ')'" />
          </svg>
        }
        @case ('pills') {
          <span class="pill"></span>
        }
        @default {
          <span class="chip" ruShape ruLayer="1" [ruPaint]="item.index === shown() ? 'primary' : 'control'">{{ item.index }}</span>
        }
      }
    </span>
  `,
  styleUrl: './rating.scss',
})
export class RuRating extends RuFormControl<number> {
  readonly value = model(0);
  readonly count = input(5, { transform: numberAttribute });
  readonly allowHalf = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly look = input<RuRatingLook>('stars');

  protected readonly control = this.value;
  protected readonly empty = 0;
  protected readonly id = `ru-rate${++uid}`;
  protected readonly star = 'M12 3.4 14.41 9.28 20.75 9.76 15.9 13.87 17.41 20.04 12 16.7 6.59 20.04 8.1 13.87 3.25 9.76 9.59 9.28Z';

  /** Alternates on every pick so the pop animation restarts. */
  protected readonly pop = signal<'a' | 'b' | null>(null);

  private readonly state = ngpRating({
    value: this.value,
    count: this.count,
    allowHalf: this.allowHalf,
    disabled: this.isDisabled,
    readonly: this.readonly,
    onValueChange: (value) => {
      this.commit(value);
      this.pop.update((p) => (p === 'a' ? 'b' : 'a'));
    },
  });

  /** The whole value on display: the hovered preview, else the value. */
  protected readonly shown = computed(
    () =>
      Array.from({ length: this.count() }, (_, i) => i + 1)
        .filter((i) => this.state.itemState(i).fraction >= 1)
        .at(-1) ?? 0,
  );
}
