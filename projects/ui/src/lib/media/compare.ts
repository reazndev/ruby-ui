import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ElementRef,
  ViewEncapsulation,
  afterRenderEffect,
  computed,
  input,
  model,
  viewChild,
  viewChildren,
} from '@angular/core';
import { NgpSlider, NgpSliderThumb, NgpSliderTrack } from 'ng-primitives/slider';
import { RuInteractive } from '../foundations/interactions/interactive';
import { edgeNotchShape } from '../foundations/shape/joins';
import { ShapeKind, rectShape } from '../foundations/shape/kinds';
import { RuLayer } from '../foundations/shape/layer';
import { RuShape } from '../foundations/shape/shape';
import { RuIcon } from '../icons/icon';
import { ruChevronsUpDown, ruGripVertical } from '../icons/icons';
import { RuShapeClip } from '../signature/shape-clip/shape-clip';

/**
 * - `line`: a thin divider across the photo with a +1 pill handle on it.
 * - `stack`: the same, top over bottom; the handle is a sideways pill.
 * - `split`: two separate G2 tiles with a gap between them, each cut around the handle with an
 *   inverted-corner notch, so the handle sits in a socket.
 */
export type RuCompareVariant = 'line' | 'stack' | 'split';

/** The "before" media of `ru-compare`. */
@Directive({ selector: '[ruBefore]', host: { class: 'ru-compare-img' } })
export class RuBefore {}

/** The "after" media of `ru-compare`. */
@Directive({ selector: '[ruAfter]', host: { class: 'ru-compare-img' } })
export class RuAfter {}

/**
 * Drag the handle (or anywhere on the photo) to compare a before and an after image. Arrow keys,
 * Home and End move the handle; dragging, keys and ARIA come from ng-primitives' slider.
 *
 *   <ru-compare [(value)]="split" label="Colour grade">
 *     <img ruBefore src="raw.jpg" alt="Before" />
 *     <img ruAfter src="graded.jpg" alt="After" />
 *   </ru-compare>
 */
@Component({
  selector: 'ru-compare',
  imports: [NgpSlider, NgpSliderTrack, NgpSliderThumb, RuShape, RuShapeClip, RuLayer, RuInteractive, RuIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'ru-compare',
    '[attr.data-variant]': 'variant()',
    '[style.aspect-ratio]': 'ratio()',
    '[style.--pos]': 'pos()',
  },
  template: `
    <div
      class="ru-compare-track"
      ngpSlider
      ngpSliderTrack
      [ngpSliderValue]="value()"
      (ngpSliderValueChange)="value.set($event)"
      [ngpSliderOrientation]="vertical() ? 'vertical' : 'horizontal'"
      ngpSliderStep="1"
    >
      <div class="ru-compare-layer ru-compare-after" [ruShape]="kind()" [ruShapeTarget]="handle()">
        <div class="ru-compare-media" ruShapeClip><ng-content select="[ruAfter]" /></div>
      </div>
      <div class="ru-compare-layer ru-compare-before" [ruShape]="kind()" [ruShapeTarget]="handle()">
        <div class="ru-compare-media" ruShapeClip><ng-content select="[ruBefore]" /></div>
      </div>
      @if (variant() !== 'split') {
        <span class="ru-compare-line" aria-hidden="true"></span>
      }
      <span
        #grip
        class="ru-compare-handle"
        ngpSliderThumb
        ruInteractive
        ruShape
        ruLayer="1"
        ruPaint="control"
        [attr.aria-label]="label()"
      >
        <ru-icon [icon]="vertical() ? stackIcon : lineIcon" />
      </span>
    </div>
  `,
  styleUrl: './compare.scss',
})
export class RuCompare {
  readonly variant = input<RuCompareVariant>('line');
  /** Accessible name of the handle. */
  readonly label = input<string>('Compare');
  /** CSS aspect ratio of the frame. */
  readonly ratio = input<string | number>('3/2');
  /** How much of the before image shows, 0–100. */
  readonly value = model(50);

  protected readonly lineIcon = ruGripVertical;
  protected readonly stackIcon = ruChevronsUpDown;
  protected readonly vertical = computed(() => this.variant() === 'stack');
  /** A vertical slider counts from the bottom; the before image sits on top. */
  protected readonly pos = computed(() => (this.vertical() ? 100 - this.value() : this.value()));
  protected readonly kind = computed<ShapeKind>(() => (this.variant() === 'split' ? edgeNotchShape : rectShape));
  private readonly handleRef = viewChild.required<ElementRef<HTMLElement>>('grip');
  protected readonly handle = computed(() => (this.variant() === 'split' ? this.handleRef().nativeElement : null));
  private readonly layers = viewChildren(RuShape);

  constructor() {
    // The notch follows the handle, which moves without resizing.
    afterRenderEffect(() => {
      this.pos();
      if (this.variant() === 'split') this.layers().forEach((s) => s.redraw());
    });
  }
}
