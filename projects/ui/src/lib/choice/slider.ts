import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  Directive,
  ElementRef,
  inject,
  input,
  model,
  numberAttribute,
  output,
  signal,
  viewChild,
} from '@angular/core';
import {
  ngpRangeSlider,
  NgpRangeSliderThumb,
  NgpRangeSliderTrack,
  ngpSlider,
  NgpSliderRange,
  NgpSliderThumb,
  NgpSliderTrack,
  provideRangeSliderState,
  provideSliderState,
} from 'ng-primitives/slider';

import { provideValueAccessor, RubyFormControl } from './form-control';
import { RubySlidingNumber } from '../effects/sliding-number';
import { type RubyMeasure, rubySizes } from '../foundations/layout/sizes';
import { nonZeroOr } from '../foundations/numeric';
import { RubyLayer } from '../foundations/shape/layer';
import { RubyShape } from '../foundations/shape/shape';
import { requireElement } from '../foundations/targets';
import { injectRubyLabels } from '../services/labels';

/** Space kept between the value and a grip or the end of the fill. */
const GAP = 6;

/** Sizes the layout math needs, in px; `parts` are the widths of the `[data-measure]` elements. */
interface Metrics {
  track: number;
  rail: number;
  gripInset: number;
  gripWidth: number;
  readoutInset: number;
  parts: number[];
}

/** Inputs and state shared by the single and the range slider. */
@Directive({
  host: {
    '[attr.data-dragging]': 'scrubbing() ? "" : null',
    '(keydown)': 'repeating.set($event.repeat)',
    '(keyup)': 'repeating.set(false); commitGesture()',
    '(focusout)': 'repeating.set(false); commitGesture()',
  },
})
export abstract class RubySliderBase<T> extends RubyFormControl<T> {
  readonly valueCommit = output<T>();
  private changedByUser = false;

  readonly min = input(0, { transform: numberAttribute });
  readonly max = input(100, { transform: numberAttribute });
  readonly step = input(1, { transform: numberAttribute });
  /** Accessible name of the thumb (each range thumb adds "minimum" or "maximum"). */
  readonly label = input<string>();
  /** What screen readers announce for a value, such as "Slow" for 5; the number when unset. */
  readonly valueText = input<(value: number) => string>();

  private readonly host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly trackRef = viewChild.required<ElementRef<HTMLElement>>('track');
  protected readonly metrics = signal<Metrics>({
    track: 0,
    rail: 0,
    gripInset: 0,
    gripWidth: 0,
    readoutInset: 0,
    parts: [],
  });

  private readonly dragFrom = signal<string | null>(null);
  protected readonly repeating = signal(false);
  /** How far from its value a grip was grabbed, in px, so a drag moves the grip and never jumps to the pointer. */
  private grabbedAt = 0;
  /**
   * The value follows the pointer or a held key: transitions stop and numbers jump instead of
   * rolling, so nothing trails behind. A press or a single key still springs and rolls.
   */
  protected readonly scrubbing = computed(() => {
    const from = this.dragFrom();
    return this.repeating() || (from !== null && from !== String(this.control()));
  });
  // The thumbs carry the slider role, so they carry its ARIA state.
  protected override readonly ariaOnHost = false;

  constructor() {
    super();
    const destroyRef = inject(DestroyRef);
    afterNextRender({
      write: () => {
        const track = this.trackRef().nativeElement;
        track.getBoundingClientRect = () => this.scaleBox(track);
        const watched = [track, ...this.host.querySelectorAll('[data-measure]')];
        watched.forEach((el) => rubySizes.observe(el, this.measure));
        destroyRef.onDestroy(() => watched.forEach((el) => rubySizes.unobserve(el, this.measure)));
      },
    });
  }

  protected override commit(value: T): void {
    if (this.readonly()) {
      return;
    }
    this.changedByUser = true;
    super.commit(value);
  }

  protected commitGesture(): void {
    if (!this.changedByUser) {
      return;
    }
    this.changedByUser = false;
    this.valueCommit.emit(this.control());
  }

  protected dragStart(): void {
    this.dragFrom.set(String(this.control()));
  }
  protected dragEnd(): void {
    this.dragFrom.set(null);
    this.grabbedAt = 0;
    this.commitGesture();
  }

  /** `pressTrack` passes presses on without bubbling; those drag from the pointer itself. */
  protected grab(event: PointerEvent): void {
    if (this.isDisabled() || !event.bubbles) {
      return;
    }
    const thumb = requireElement(event.currentTarget, HTMLElement);
    this.grabbedAt = 0;
    const { left, width } = this.trackRef().nativeElement.getBoundingClientRect();
    const share = this.percent(Number(thumb.getAttribute('aria-valuenow'))) / 100;
    this.grabbedAt = event.clientX - (left + share * width);
  }

  /**
   * The box ng-primitives turns a pointer position into a value with: `(clientX - left) / width`.
   * It ignores the reading direction and where in the grip a drag began. Measuring from the right
   * edge with a negative width mirrors the scale, and moving `left` keeps the grabbed point.
   */
  private scaleBox(track: HTMLElement): DOMRect {
    const box = Element.prototype.getBoundingClientRect.call(track);
    const rtl = track.matches(':dir(rtl)');
    return Object.defineProperties(box, {
      left: { value: (rtl ? box.right : box.left) + this.grabbedAt },
      width: { value: rtl ? -box.width : box.width },
    });
  }

  /**
   * ng-primitives' track only sets the value on press; passing the press on to the thumb it
   * focused lets the pointer keep dragging from anywhere on the bar, as on a value bar it should.
   */
  protected pressTrack(event: PointerEvent): void {
    if (this.isDisabled() || requireElement(event.target, Element).closest('.thumb')) {
      return;
    }
    queueMicrotask(() =>
      this.host.querySelector('.thumb:focus')?.dispatchEvent(
        new PointerEvent('pointerdown', {
          pointerId: event.pointerId,
          pointerType: event.pointerType,
          isPrimary: event.isPrimary,
          button: event.button,
          buttons: event.buttons,
          clientX: event.clientX,
          clientY: event.clientY,
          cancelable: true,
        }),
      ),
    );
  }

  /** Where a value sits on the track, in percent of its length. */
  protected percent(value: number): number {
    const span = this.max() - this.min();
    return span > 0 ? ((value - this.min()) / span) * 100 : 0;
  }
  /** Where a value sits on the track, in px from its start. */
  protected position(value: number): number {
    return (this.percent(value) / 100) * this.metrics().track;
  }

  private readonly measure: RubyMeasure = () => {
    const track = this.trackRef().nativeElement;
    const css = getComputedStyle(track);
    const px = (name: string) => nonZeroOr(parseFloat(css.getPropertyValue(name)), 0);
    this.metrics.set({
      track: track.offsetWidth,
      rail: track.offsetHeight,
      gripInset: px('--grip-inset'),
      gripWidth: px('--grip-w'),
      readoutInset: px('--readout-inset'),
      parts: [...this.host.querySelectorAll<HTMLElement>('[data-measure]')].map(
        (el) => el.offsetWidth,
      ),
    });
  };
}

/**
 * A value bar: a tall well whose ruby fill ends in a white grip. The value sits inside the bar and
 * rolls as it changes, white over the fill and grey over the well; when the fill is too short to
 * hold it, the value moves out beside the fill. Press anywhere on the bar and drag:
 *
 *   <ruby-slider [(value)]="volume" label="Volume" />
 *   <ruby-slider min="0" max="10" formControlName="level" label="Level" />
 *
 * Track −1, ruby fill +1. Works with signal forms (`value` model), reactive and template forms.
 * Dragging, keys and ARIA come from ng-primitives' slider.
 */
@Component({
  selector: 'ruby-slider',
  imports: [
    NgpSliderTrack,
    NgpSliderRange,
    NgpSliderThumb,
    RubyShape,
    RubyLayer,
    RubySlidingNumber,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideSliderState(), provideValueAccessor(() => RubySlider)],
  host: { class: 'ruby-slider', '[style.--readout-x]': 'readoutX()' },
  template: `
    <div
      class="well"
      rubyShape
      rubyLayer="-1"
    >
      <div
        #track
        class="track"
        ngpSliderTrack
        (pointerdown)="pressTrack($event)"
      >
        <span
          class="readout"
          data-measure
          aria-hidden="true"
        >
          <ruby-sliding-number
            centered
            [value]="value()"
            [direction]="scrubbing() ? 0 : undefined"
            [announce]="false"
          />
        </span>
        <div
          class="fill"
          ngpSliderRange
          rubyShape
          rubyLayer="1"
          rubyPaint="primary"
        >
          <span
            class="readout"
            aria-hidden="true"
          >
            <ruby-sliding-number
              centered
              [value]="value()"
              [direction]="scrubbing() ? 0 : undefined"
              [announce]="false"
            />
          </span>
        </div>
        <span
          class="thumb"
          ngpSliderThumb
          [attr.aria-disabled]="isDisabled() || null"
          [attr.aria-readonly]="readonly() || null"
          [attr.aria-invalid]="showInvalid() || null"
          [attr.aria-label]="label()"
          [attr.aria-valuetext]="valueText()?.(value())"
          (pointerdown)="grab($event)"
          (ngpSliderThumbDragStart)="dragStart()"
          (ngpSliderThumbDragEnd)="dragEnd()"
        ></span>
      </div>
    </div>
  `,
  styleUrl: './slider.scss',
})
export class RubySlider extends RubySliderBase<number> {
  readonly value = model(0);

  protected readonly control = this.value;
  protected readonly empty = 0;

  /** Past the fill's end when the value would run into the grip, unset while it fits inside or is unmeasured. */
  protected readonly readoutX = computed(() => {
    const { track, rail, gripInset, gripWidth, readoutInset, parts } = this.metrics();
    if (track === 0) {
      return null;
    }
    const fill = Math.max(rail, this.position(this.value()));
    const fits = readoutInset + (parts[0] ?? 0) + GAP + gripWidth + gripInset <= fill;
    return fits ? null : `${fill + GAP}px`;
  });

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
 * shows its value in a tip over its grip while it is hovered, focused or dragged; when the ends
 * are too close for two tips, one tip shows both values:
 *
 *   <ruby-range-slider [(value)]="price" min="0" max="500" step="10" label="Price" />
 */
@Component({
  selector: 'ruby-range-slider',
  imports: [NgpRangeSliderTrack, NgpRangeSliderThumb, RubyShape, RubyLayer, RubySlidingNumber],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideRangeSliderState(), provideValueAccessor(() => RubyRangeSlider)],
  host: {
    class: 'ruby-slider ruby-range-slider',
    '[attr.data-merged]': 'merged() ? "" : null',
    '[style.--low]': 'percent(value()[0])',
    '[style.--high]': 'percent(value()[1])',
    '[style.--both-x]': 'bothX()',
  },
  template: `
    <div
      class="well"
      rubyShape
      rubyLayer="-1"
    >
      <div
        #track
        class="track"
        ngpRangeSliderTrack
        (pointerdown)="pressTrack($event)"
      >
        <div
          class="fill"
          rubyShape
          rubyLayer="1"
          rubyPaint="primary"
        ></div>
        @for (end of ends(); track end.index) {
          <span
            class="thumb"
            ngpRangeSliderThumb
            [attr.aria-disabled]="isDisabled() || null"
            [attr.aria-readonly]="readonly() || null"
            [attr.aria-invalid]="showInvalid() || null"
            [attr.data-end]="end.end"
            [attr.data-upper]="end.index === 0 && upper() ? '' : null"
            [attr.aria-label]="label() ? label() + ' ' + end.name : end.name"
            [attr.aria-valuetext]="valueText()?.(value()[end.index])"
            (pointerdown)="grab($event)"
            (ngpRangeSliderThumbDragStart)="dragStart()"
            (ngpRangeSliderThumbDragEnd)="dragEnd()"
          >
            <span
              class="tip"
              data-measure
              aria-hidden="true"
            >
              <ruby-sliding-number
                [value]="value()[end.index]"
                [direction]="scrubbing() ? 0 : undefined"
                [announce]="false"
              />
            </span>
          </span>
        }
        <span
          class="tip both"
          data-measure
          aria-hidden="true"
        >
          <ruby-sliding-number
            [value]="value()[0]"
            [direction]="scrubbing() ? 0 : undefined"
            [announce]="false"
          />
          –
          <ruby-sliding-number
            [value]="value()[1]"
            [direction]="scrubbing() ? 0 : undefined"
            [announce]="false"
          />
        </span>
      </div>
    </div>
  `,
  styleUrl: './slider.scss',
})
export class RubyRangeSlider extends RubySliderBase<[number, number]> {
  readonly value = model<[number, number]>([0, 100]);

  protected readonly control = this.value;
  protected get empty(): [number, number] {
    return [this.min(), this.max()];
  }
  private readonly labels = injectRubyLabels();
  protected readonly ends = computed(() => [
    { index: 0, end: 'minimum', name: this.labels.sliderMinimum },
    { index: 1, end: 'maximum', name: this.labels.sliderMaximum },
  ]);

  /** The low end sits in the upper half, so where the ends meet only it can still move. */
  protected readonly upper = computed(() => this.value()[0] > (this.min() + this.max()) / 2);

  /** Centres of the two grips; the fill never gets shorter than the rail is tall. */
  private readonly grips = computed(() => {
    const { track, rail, gripInset, gripWidth } = this.metrics();
    const shift = gripInset + gripWidth / 2;
    const low = Math.min(this.position(this.value()[0]), track - rail);
    const high = Math.max(low + rail, this.position(this.value()[1]));
    return [low + shift, high - shift];
  });
  /** The two tips would touch, so one tip shows both values. */
  protected readonly merged = computed(() => {
    const [low, high] = this.grips();
    const [lowTip = 0, highTip = 0] = this.metrics().parts;
    return high - low < (lowTip + highTip) / 2 + GAP;
  });
  /** The shared tip sits between the grips and stays over the bar at either end. */
  protected readonly bothX = computed(() => {
    const [low, high] = this.grips();
    const { track, parts } = this.metrics();
    const half = (parts[2] ?? 0) / 2;
    return `${Math.min(Math.max((low + high) / 2, half), Math.max(half, track - half))}px`;
  });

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

export const RubySliderImports = [RubySlider, RubyRangeSlider] as const;
