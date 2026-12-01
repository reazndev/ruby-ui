import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuAspectFrame, RuSegmented, RuToggle, notchShape, ruExpand } from '@reazndev/ruby-ui';
import { LAY_IMPORTS, LAY_STYLES } from '../lay-shared/lay';

@Component({
  selector: 'sc-lay-aspect-frame-page',
  imports: [LAY_IMPORTS, RuAspectFrame, RuSegmented, RuToggle],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Aspect frame" lede="Media at a fixed ratio, clipped to the G2 outline.">
      <sc-versions>
        <sc-version name="G2 frame" label="default">
          <ru-aspect-frame class="demo" ratio="7/5">
            <img src="demo/pixel-dunes.jpg" alt="Dunes" />
          </ru-aspect-frame>
        </sc-version>
        <sc-version name="Notched action" label="shape + ruFrameAction">
          <ru-aspect-frame class="demo" ratio="7/5" [shape]="notch" [shapeTarget]="open">
            <img src="demo/pixel-orbs.jpg" alt="Orbs" />
            <span #open ruFrameAction class="act">
              <button ruIconButton round variant="raised" [icon]="ruExpand" aria-label="Open"></button>
            </span>
          </ru-aspect-frame>
        </sc-version>
      </sc-versions>

      <sc-section title="Ratio">
        <div class="tweak">
          <ru-segmented [value]="ratio()" (valueChange)="ratio.set($event ?? '7/5')" aria-label="ratio">
            @for (r of ratios; track r) {
              <button [ruToggle]="r">{{ r }}</button>
            }
          </ru-segmented>
          <ru-aspect-frame class="demo" [ratio]="ratio()"><img src="demo/pixel-ring.jpg" alt="" /></ru-aspect-frame>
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
  protected readonly ruExpand = ruExpand;
}
