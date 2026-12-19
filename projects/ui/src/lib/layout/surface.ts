import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';

import { RubyLayer } from '../foundations/shape/layer';
import { RubyShape } from '../foundations/shape/shape';

const SHAPE_INPUTS = ['rubyShape: shape', 'rubyShapeTarget: shapeTarget'];

/**
 * The generic layered box: a layer's paint drawn through the shape engine with card corners.
 * Most surfaces compose it; reach for `ruby-card` when you want slots and padding.
 *
 *   <div rubySurface="-1">panel</div>
 *   <div rubySurface="1" [shape]="notch" [shapeTarget]="btn">float, notched</div>
 *
 * Inputs: `rubySurface` the layer (−2 … +1), `paint` for +1 (`float | control | primary`),
 * `shape` a kind (default rect) and `shapeTarget`. Radius comes from `--r-card` unless CSS sets one.
 */
@Component({
  selector: '[rubySurface]',
  template: '<ng-content />',
  hostDirectives: [
    { directive: RubyShape, inputs: SHAPE_INPUTS },
    { directive: RubyLayer, inputs: ['rubyLayer: rubySurface', 'rubyPaint: paint'] },
  ],
  host: { class: 'ruby-surface' },
  styles: `
    /* Public knob (docs/restyling.md): --ruby-surface-radius, read with today's value as the fallback. */
    :where(.ruby-surface) {
      display: block;
      border-radius: var(--ruby-surface-radius, var(--r-card));
    }
  `,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RubySurface {}
