import { ChangeDetectionStrategy, Component, input, ViewEncapsulation } from '@angular/core';

import { RubyShapeClip } from './shape-clip';
import { RubyShape } from '../foundations/shape/shape';

/**
 * Holds media at a fixed ratio and clips it to the G2 outline the shape engine draws, cut-outs
 * included. Until the media loads, the frame shows the field paint (−1).
 *
 *   <ruby-aspect-frame ratio="7/5"><img src="…" alt="…" /></ruby-aspect-frame>
 *   <ruby-aspect-frame ratio="16/9" [shape]="notch" [shapeTarget]="open">
 *     <video …></video>
 *     <button #open rubyFrameAction …>…</button>      sits in the notch, outside the clip
 *   </ruby-aspect-frame>
 */
@Component({
  selector: 'ruby-aspect-frame',
  imports: [RubyShapeClip],
  template: `
    <div
      class="ruby-frame-media"
      rubyShapeClip
      ><ng-content
    /></div>
    <ng-content select="[rubyFrameAction]" />
  `,
  hostDirectives: [
    { directive: RubyShape, inputs: ['rubyShape: shape', 'rubyShapeTarget: shapeTarget'] },
  ],
  host: { class: 'ruby-aspect-frame', 'data-layer': '-1', '[style.aspect-ratio]': 'ratio()' },
  styles: `
    /* Public knob (docs/restyling.md): --ruby-aspect-frame-radius, read with today's value as the fallback. */
    .ruby-aspect-frame {
      position: relative;
      display: block;
      border-radius: var(--ruby-aspect-frame-radius, var(--r-card));
    }
    .ruby-frame-media {
      position: absolute;
      inset: 0;
      overflow: hidden;
      border-radius: inherit;
    }
    .ruby-frame-media > :is(img, video, picture, canvas, iframe) {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
      border: 0;
    }
    [rubyFrameAction] {
      position: absolute;
      top: 0;
      right: 0;
      z-index: var(--z-raised);
    }
  `,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RubyAspectFrame {
  /** CSS aspect ratio, e.g. `7/5`, `16/9`, `1`. */
  readonly ratio = input<string | number>('7/5');
}
