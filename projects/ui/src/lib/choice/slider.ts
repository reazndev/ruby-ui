import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  computed,
  input,
  model,
  numberAttribute,
  signal,
} from '@angular/core';
import {
  NgpRangeSliderRange,
  NgpRangeSliderThumb,
  NgpRangeSliderTrack,
  NgpSliderRange,
  NgpSliderThumb,
  NgpSliderTrack,
  ngpRangeSlider,
  ngpSlider,
  provideRangeSliderState,
  provideSliderState,
} from 'ng-primitives/slider';
import { RuSlidingNumber } from '../effects/sliding-number';
import { RuLayer } from '../foundations/shape/layer';
import { RuShape } from '../foundations/shape/shape';
import { RuFormControl, provideValueAccessor } from './form-control';

/**
 * - `thin`: a slim well with a ruby fill; the round thumb grows on press and shows a value tip.
 * - `bar`: a tall pill; the ruby fill carries a white grip and the value sits inside the bar.
 * - `steps`: a dotted well; the thumb springs from step to step and its tip rolls the digits.
 */
export type RuSliderLook = 'thin' | 'bar' | 'steps';

const MAX_TICKS = 24;

/** Inputs and state shared by the single and the range slider. */
@Directive({
  host: {
    '[attr.data-look]': 'look()',
    '[attr.data-dragging]': 'dragging() ? "" : null',
  },
})
export abstract class RuSliderBase<T> extends RuFormControl<T> {
  readonly min = input(0, { transform: numberAttribute });
  readonly max = input(100, { transform: numberAttribute });
  readonly step = input(1, { transform: numberAttribute });
  readonly look = input<RuSliderLook>('thin');
  /** Accessible name of the thumb (each range thumb adds "minimum" or "maximum"). */
  readonly label = input<string>();

  protected readonly dragging = signal(false);

  /** Step marks, as fractions of the track, when the look shows them and there are few enough. */
  protected readonly ticks = computed(() => {
    const count = Math.round((this.max() - this.min()) / this.step());
    if (this.look() !== 'steps' || !(count > 0) || count > MAX_TICKS) return [];
    return Array.from({ length: count + 1 }, (_, i) => i / count);
  });

  protected fraction(value: number): number {
    const span = this.max() - this.min();
    return span > 0 ? (value - this.min()) / span : 0;
  }
}

/**
 * A slider with a value tip:
 *
 *   <ru-slider [(value)]="volume" label="Volume" />
 *   <ru-slider look="steps" min="0" max="10" formControlName="level" label="Level" />
 *
 * Track −2, ruby fill, thumb +1 that grows on press. Works with signal forms (`value` model),
 * reactive and template forms. Dragging, keys and ARIA come from ng-primitives' slider.
 */
@Component({
  selector: 'ru-slider',
  imports: [NgpSliderTrack, NgpSliderRange, NgpSliderThumb, RuShape, RuLayer, RuSlidingNumber],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideSliderState(), provideValueAccessor(() => RuSlider)],
  host: { class: 'ru-slider' },
  template: `
    <div class="track" ngpSliderTrack ruShape ruLayer="-2">
      @for (t of ticks(); track t) {
        <span class="tick" [style.left.%]="t * 100" [attr.data-on]="t <= fraction(value()) ? '' : null"></span>
      }
      <!-- The gray readout sits under the fill, so the fill hides it where the white copy shows.
           The thumb already exposes the value, so both copies are hidden from screen readers. -->
      @if (look() === 'bar') {
        <span class="readout" aria-hidden="true">{{ value() }}</span>
      }
      <div class="fill" ngpSliderRange ruShape ruLayer="1" ruPaint="primary">
        @if (look() === 'bar') {
          <span class="readout on" aria-hidden="true">{{ value() }}</span>
        }
      </div>
      <span
        class="thumb"
        ngpSliderThumb
        ruShape
        ruLayer="1"
        ruPaint="control"
        [attr.aria-label]="label()"
        (ngpSliderThumbDragStart)="dragging.set(true)"
        (ngpSliderThumbDragEnd)="dragging.set(false)"
      >
        <span class="tip"><ru-sliding-number [value]="value()" /></span>
      </span>
    </div>
  `,
  styleUrl: './slider.scss',
})
export class RuSlider extends RuSliderBase<number> {
  readonly value = model(0);

  protected readonly control = this.value;
  protected readonly empty = 0;

  constructor() {
    super();
    ngpSlider({
      value: this.value,
      min: this.min,
      max: this.max,
      step: this.step,
      disabled: this.isDisabled,
      onValueChange: (value) => this.commit(value),
    });
  }
}

/**
 * A slider with two thumbs that picks a range; its value is `[low, high]`:
 *
 *   <ru-range-slider [(value)]="price" min="0" max="500" step="10" label="Price" />
 */
@Component({
  selector: 'ru-range-slider',
  imports: [NgpRangeSliderTrack, NgpRangeSliderRange, NgpRangeSliderThumb, RuShape, RuLayer, RuSlidingNumber],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideRangeSliderState(), provideValueAccessor(() => RuRangeSlider)],
  host: { class: 'ru-slider ru-range-slider' },
  template: `
    <div class="track" ngpRangeSliderTrack ruShape ruLayer="-2">
      @for (t of ticks(); track t) {
        <span class="tick" [style.left.%]="t * 100" [attr.data-on]="t >= fraction(value()[0]) && t <= fraction(value()[1]) ? '' : null"></span>
      }
      <div class="fill" ngpRangeSliderRange ruShape ruLayer="1" ruPaint="primary"></div>
      @for (end of ends; track end.index) {
        <span
          class="thumb"
          ngpRangeSliderThumb
          ruShape
          ruLayer="1"
          ruPaint="control"
          [attr.aria-label]="label() ? label() + ' ' + end.name : end.name"
          (ngpRangeSliderThumbDragStart)="dragging.set(true)"
          (ngpRangeSliderThumbDragEnd)="dragging.set(false)"
        >
          <span class="tip"><ru-sliding-number [value]="value()[end.index]" /></span>
        </span>
      }
    </div>
  `,
  styleUrl: './slider.scss',
})
export class RuRangeSlider extends RuSliderBase<[number, number]> {
  readonly value = model<[number, number]>([0, 100]);

  protected readonly control = this.value;
  protected get empty(): [number, number] {
    return [this.min(), this.max()];
  }
  protected readonly ends = [
    { index: 0, name: 'minimum' },
    { index: 1, name: 'maximum' },
  ];

  constructor() {
    super();
    ngpRangeSlider({
      low: computed(() => this.value()[0]),
      high: computed(() => this.value()[1]),
      min: this.min,
      max: this.max,
      step: this.step,
      disabled: this.isDisabled,
      onLowChange: (low) => this.commit([low, this.value()[1]]),
      onHighChange: (high) => this.commit([this.value()[0], high]),
    });
  }
}
