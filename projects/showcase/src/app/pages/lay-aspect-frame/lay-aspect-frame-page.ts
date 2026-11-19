import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RuAspectFrame, notchShape, ruExpand } from '@ruby/ui';
import { LAY_IMPORTS, LAY_STYLES } from '../lay-shared/lay';

@Component({
  selector: 'sc-lay-aspect-frame-page',
  imports: [LAY_IMPORTS, RuAspectFrame],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Aspect frame" lede="Media at a fixed ratio, clipped to the G2 outline.">
      <sc-versions>
        <sc-version name="A" label="G2 frame">
          <ru-aspect-frame class="demo" ratio="7/5">
            <img src="demo/pixel-dunes.jpg" alt="Dunes" />
          </ru-aspect-frame>
        </sc-version>
        <sc-version name="B" label="Notched action">
          <ru-aspect-frame class="demo" ratio="7/5" [shape]="notch" [shapeTarget]="open">
            <img src="demo/pixel-orbs.jpg" alt="Orbs" />
            <span #open ruFrameAction class="act">
              <button ruIconButton round variant="secondary" [icon]="ruExpand" aria-label="Open"></button>
            </span>
          </ru-aspect-frame>
        </sc-version>
        <sc-version name="C" label="Loading field">
          <ru-aspect-frame class="demo" ratio="7/5"></ru-aspect-frame>
        </sc-version>
      </sc-versions>

      <sc-section title="Ratios">
        @for (r of ratios; track r) {
          <figure>
            <ru-aspect-frame class="small" [ratio]="r"><img src="demo/pixel-ring.jpg" alt="" /></ru-aspect-frame>
            <figcaption class="s">{{ r }}</figcaption>
          </figure>
        }
      </sc-section>
    </sc-page>
  `,
  styles: [
    LAY_STYLES,
    `
      .demo { max-width: 320px; }
      .act { display: grid; border-radius: 50%; }
      figure { margin: 0; display: grid; gap: 6px; justify-items: center; }
      .small { width: 120px; --r-card: 16px; }
    `,
  ],
})
export class LayAspectFramePage {
  protected readonly notch = notchShape;
  protected readonly ratios = ['1', '7/5', '16/9', '3/4'];
  protected readonly ruExpand = ruExpand;
}
