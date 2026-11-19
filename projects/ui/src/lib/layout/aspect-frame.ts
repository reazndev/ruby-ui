import { ChangeDetectionStrategy, Component, ViewEncapsulation, input } from '@angular/core';
import { RuShape } from '../foundations/shape/shape';
import { RuShapeClip } from '../signature/shape-clip/shape-clip';

/**
 * Holds media at a fixed ratio and clips it to the G2 outline the shape engine draws, cut-outs
 * included. Until the media loads, the frame shows the field paint (−1).
 *
 *   <ru-aspect-frame ratio="7/5"><img src="…" alt="…" /></ru-aspect-frame>
 *   <ru-aspect-frame ratio="16/9" [shape]="notch" [shapeTarget]="open">
 *     <video …></video>
 *     <button #open ruFrameAction …>…</button>      sits in the notch, outside the clip
 *   </ru-aspect-frame>
 */
@Component({
  selector: 'ru-aspect-frame',
  imports: [RuShapeClip],
  template: `
    <div class="ru-frame-media" ruShapeClip><ng-content /></div>
    <ng-content select="[ruFrameAction]" />
  `,
  hostDirectives: [{ directive: RuShape, inputs: ['ruShape: shape', 'ruShapeTarget: shapeTarget'] }],
  host: { class: 'ru-aspect-frame', 'data-layer': '-1', '[style.aspect-ratio]': 'ratio()' },
  styles: `
    .ru-aspect-frame {
      position: relative;
      display: block;
      border-radius: var(--r-card);
    }
    .ru-frame-media {
      position: absolute;
      inset: 0;
      overflow: hidden;
      border-radius: inherit;
    }
    .ru-frame-media > :is(img, video, picture, canvas, iframe) {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
      border: 0;
    }
    [ruFrameAction] { position: absolute; top: 0; right: 0; z-index: var(--z-raised); }
  `,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RuAspectFrame {
  /** CSS aspect ratio, e.g. `7/5`, `16/9`, `1`. */
  readonly ratio = input<string | number>('7/5');
}
