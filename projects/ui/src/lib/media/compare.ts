import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ViewEncapsulation,
  afterRenderEffect,
  input,
  model,
  viewChildren,
} from '@angular/core';
import { NgpSlider, NgpSliderThumb, NgpSliderTrack } from 'ng-primitives/slider';
import { RuInteractive } from '../foundations/interactions/interactive';
import { edgeNotchShape } from '../foundations/shape/joins';
import { RuLayer } from '../foundations/shape/layer';
import { RuShape } from '../foundations/shape/shape';
import { RuIcon } from '../icons/icon';
import { ruGripVertical } from '../icons/icons';
import { RuShapeClip } from '../signature/shape-clip/shape-clip';

/** The "before" media of `ru-compare`. */
@Directive({ selector: '[ruBefore]', host: { class: 'ru-compare-img' } })
export class RuBefore {}

/** The "after" media of `ru-compare`. */
@Directive({ selector: '[ruAfter]', host: { class: 'ru-compare-img' } })
export class RuAfter {}

/**
 * Drag the handle (or anywhere on the photo) to compare a before and an after image. The two
 * images are separate G2 tiles with a gap between them, each cut around the handle with an
 * inverted-corner notch, so the handle sits in a socket. Arrow keys, Home and End move the
 * handle; dragging, keys and ARIA come from ng-primitives' slider.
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
    '[style.aspect-ratio]': 'ratio()',
    '[style.--pos]': 'value()',
  },
  template: `
    <div
      class="ru-compare-track"
      ngpSlider
      ngpSliderTrack
      [ngpSliderValue]="value()"
      (ngpSliderValueChange)="value.set($event)"
      ngpSliderStep="1"
    >
      <div class="ru-compare-layer ru-compare-after" [ruShape]="kind" [ruShapeTarget]="grip">
        <div class="ru-compare-media" ruShapeClip><ng-content select="[ruAfter]" /></div>
      </div>
      <div class="ru-compare-layer ru-compare-before" [ruShape]="kind" [ruShapeTarget]="grip">
        <div class="ru-compare-media" ruShapeClip><ng-content select="[ruBefore]" /></div>
      </div>
      <span #grip class="ru-compare-handle" ngpSliderThumb ruInteractive ruShape ruLayer="1" ruPaint="control" [attr.aria-label]="label()">
        <ru-icon [icon]="gripIcon" />
      </span>
    </div>
  `,
  styleUrl: './compare.scss',
})
export class RuCompare {
  /** Accessible name of the handle. */
  readonly label = input<string>('Compare');
  /** CSS aspect ratio of the frame. */
  readonly ratio = input<string | number>('3/2');
  /** How much of the before image shows, 0–100. */
  readonly value = model(50);

  protected readonly gripIcon = ruGripVertical;
  protected readonly kind = edgeNotchShape;
  private readonly layers = viewChildren(RuShape);

  constructor() {
    // The notch follows the handle, which moves without resizing.
    afterRenderEffect(() => {
      this.value();
      this.layers().forEach((s) => s.redraw());
    });
  }
}
