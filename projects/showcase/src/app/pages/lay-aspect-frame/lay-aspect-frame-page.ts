import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { notchShape } from '@reazndev/ruby-ui';
import { rubyExpand } from '@reazndev/ruby-ui/icons';
import { RubyAspectFrame } from '@reazndev/ruby-ui/layout';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { pickOptions } from '../pixel-shared/pixel-shared';
import { LAY_IMPORTS, LAY_STYLES } from '../lay-shared/lay';

@Component({
  selector: 'sc-lay-aspect-frame-page',
  imports: [LAY_IMPORTS, RubyAspectFrame, RubySelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Aspect frame" lede="Media at a fixed ratio, clipped to the G2 outline.">
      <sc-versions>
        <sc-version name="G2 frame" label="default">
          <ruby-aspect-frame class="demo" ratio="7/5">
            <img src="media/wide-1.jpg" alt="Peaks above the fog" />
          </ruby-aspect-frame>
        </sc-version>
        <sc-version name="Notched action" label="shape + rubyFrameAction">
          <ruby-aspect-frame
            class="demo"
            ratio="7/5"
            [shape]="notch"
            [shapeTarget]="open">
            <img src="media/hills-after.jpg" alt="Valley in evening light" />
            <span #open rubyFrameAction class="act">
              <button
                rubyIconButton
                round
                variant="float"
                [icon]="rubyExpand"
                aria-label="Open"></button>
            </span>
          </ruby-aspect-frame>
        </sc-version>
      </sc-versions>

      <sc-section title="Ratios">
        <div class="ratios">
          @for (r of ratios; track r) {
            <ruby-aspect-frame class="demo" [ratio]="r"><img src="sig/cover-3.jpg" alt="" /></ruby-aspect-frame>
          }
        </div>
      </sc-section>

      <sc-section title="Playground" [values]="{ ratio: ratio() }">
        <div class="controls">
          <label class="ctrl">Ratio <ruby-select
            [options]="ratioOptions"
            [value]="ratio()"
            (valueChange)="ratio.set($event ?? '7/5')"
            aria-label="Ratio" /></label>
        </div>
        <ruby-aspect-frame class="demo" [ratio]="ratio()"><img src="sig/cover-3.jpg" alt="" /></ruby-aspect-frame>
      </sc-section>
    </sc-page>
  `,
  styles: [
    LAY_STYLES,
    `
      .demo { max-width: 320px; }
      .act { display: grid; border-radius: 50%; }
      .ratios { display: flex; align-items: flex-start; gap: 16px; width: 100%; }
      .ratios .demo { flex: 1 1 0; min-width: 0; max-width: 200px; }
    `,
  ],
})
export class LayAspectFramePage {
  protected readonly notch = notchShape;
  protected readonly ratios = ['1', '7/5', '16/9', '3/4'];
  protected readonly ratioOptions = pickOptions(this.ratios);
  protected readonly ratio = signal('7/5');
  protected readonly rubyExpand = rubyExpand;
}
