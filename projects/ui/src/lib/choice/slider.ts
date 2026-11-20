import { LiveAnnouncer } from '@angular/cdk/a11y';
import { ChangeDetectionStrategy, Component, Directive, Provider, computed, input, model, numberAttribute, signal } from '@angular/core';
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
 * The thumbs already expose the value (`aria-valuenow`), so the rolling numbers on show stay quiet
 * instead of announcing every step of a drag.
 */
const QUIET_NUMBERS: Provider = { provide: LiveAnnouncer, useValue: { announce: () => Promise.resolve() } };

/** Inputs and state shared by the single and the range slider. */
@Directive({ host: { '[attr.data-dragging]': 'dragging() ? "" : null' } })
export abstract class RuSliderBase<T> extends RuFormControl<T> {
  readonly min = input(0, { transform: numberAttribute });
  readonly max = input(100, { transform: numberAttribute });
  readonly step = input(1, { transform: numberAttribute });
  /** Accessible name of the thumb (each range thumb adds "minimum" or "maximum"). */
  readonly label = input<string>();

  protected readonly dragging = signal(false);
}

/**
 * A value bar: a tall well whose ruby fill ends in a white grip. The value sits inside the bar and
 * rolls as it changes, white over the fill and grey over the well:
 *
 *   <ru-slider [(value)]="volume" label="Volume" />
 *   <ru-slider min="0" max="10" formControlName="level" label="Level" />
 *
 * Track −2, ruby fill +1. Works with signal forms (`value` model), reactive and template forms.
 * Dragging, keys and ARIA come from ng-primitives' slider.
 */
@Component({
  selector: 'ru-slider',
  imports: [NgpSliderTrack, NgpSliderRange, NgpSliderThumb, RuShape, RuLayer, RuSlidingNumber],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideSliderState(), provideValueAccessor(() => RuSlider)],
  viewProviders: [QUIET_NUMBERS],
  host: { class: 'ru-slider' },
  template: `
    <div class="well" ruShape ruLayer="-2">
      <div class="track" ngpSliderTrack>
        <span class="readout" aria-hidden="true"><ru-sliding-number [value]="value()" /></span>
        <div class="fill" ngpSliderRange ruShape ruLayer="1" ruPaint="primary">
          <span class="readout" aria-hidden="true"><ru-sliding-number [value]="value()" /></span>
        </div>
        <span
          class="thumb"
          ngpSliderThumb
          [attr.aria-label]="label()"
          (ngpSliderThumbDragStart)="dragging.set(true)"
          (ngpSliderThumbDragEnd)="dragging.set(false)"
        ></span>
      </div>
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
 * A value bar with a grip at each end that picks a range; its value is `[low, high]`. Each end
 * shows its value in a tip while it is hovered, focused or dragged:
 *
 *   <ru-range-slider [(value)]="price" min="0" max="500" step="10" label="Price" />
 */
@Component({
  selector: 'ru-range-slider',
  imports: [NgpRangeSliderTrack, NgpRangeSliderRange, NgpRangeSliderThumb, RuShape, RuLayer, RuSlidingNumber],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideRangeSliderState(), provideValueAccessor(() => RuRangeSlider)],
  viewProviders: [QUIET_NUMBERS],
  host: { class: 'ru-slider ru-range-slider' },
  template: `
    <div class="well" ruShape ruLayer="-2">
      <div class="track" ngpRangeSliderTrack>
        <div class="fill" ngpRangeSliderRange ruShape ruLayer="1" ruPaint="primary"></div>
        @for (end of ends; track end.index) {
          <span
            class="thumb"
            ngpRangeSliderThumb
            [attr.data-end]="end.name"
            [attr.aria-label]="label() ? label() + ' ' + end.name : end.name"
            (ngpRangeSliderThumbDragStart)="dragging.set(true)"
            (ngpRangeSliderThumbDragEnd)="dragging.set(false)"
          >
            <span class="tip" aria-hidden="true"><ru-sliding-number [value]="value()[end.index]" /></span>
          </span>
        }
      </div>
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
