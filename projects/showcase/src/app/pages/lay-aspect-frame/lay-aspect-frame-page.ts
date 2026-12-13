import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { notchShape } from '@reazndev/ruby-ui';
import { RubySegmented, RubyToggle } from '@reazndev/ruby-ui/choice';
import { rubyExpand } from '@reazndev/ruby-ui/icons';
import { RubyAspectFrame } from '@reazndev/ruby-ui/layout';
import { LAY_IMPORTS, LAY_STYLES } from '../lay-shared/lay';

@Component({
  selector: 'sc-lay-aspect-frame-page',
  imports: [LAY_IMPORTS, RubyAspectFrame, RubySegmented, RubyToggle],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Aspect frame" lede="Media at a fixed ratio, clipped to the G2 outline.">
      <sc-versions>
        <sc-version name="G2 frame" label="default">
          <ruby-aspect-frame class="demo" ratio="7/5">
            <img src="demo/pixel-dunes.jpg" alt="Dunes" />
          </ruby-aspect-frame>
        </sc-version>
        <sc-version name="Notched action" label="shape + rubyFrameAction">
          <ruby-aspect-frame class="demo" ratio="7/5" [shape]="notch" [shapeTarget]="open">
            <img src="demo/pixel-orbs.jpg" alt="Orbs" />
            <span #open rubyFrameAction class="act">
              <button rubyIconButton round variant="float" [icon]="rubyExpand" aria-label="Open"></button>
            </span>
          </ruby-aspect-frame>
        </sc-version>
      </sc-versions>

      <sc-section title="Ratio">
        <div class="controls">
          <ruby-segmented [value]="ratio()" (valueChange)="ratio.set($event ?? '7/5')" aria-label="ratio">
            @for (r of ratios; track r) {
              <button [rubyToggle]="r">{{ r }}</button>
            }
          </ruby-segmented>
        </div>
        <div class="tweak">
          <ruby-aspect-frame class="demo" [ratio]="ratio()"><img src="demo/pixel-ring.jpg" alt="" /></ruby-aspect-frame>
        </div>
      </sc-section>
    </sc-page>
  `,
  styles: [
    LAY_STYLES,
    `
      .demo { max-width: 320px; }
      .act { display: grid; border-radius: 50%; }
      .tweak { display: flex; flex-direction: column; gap: 14px; width: 100%; }
    `,
  ],
})
export class LayAspectFramePage {
  protected readonly notch = notchShape;
  protected readonly ratios = ['1', '7/5', '16/9', '3/4'];
  protected readonly ratio = signal('7/5');
  protected readonly rubyExpand = rubyExpand;
}
