import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RuDevice, ruArrowRight, ruPlus } from '@ruby/ui';
import { MEDIA_IMPORTS, MEDIA_STYLES } from '../media-shared/media';

@Component({
  selector: 'sc-media-device-page',
  imports: [MEDIA_IMPORTS, RuDevice],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Device mockup" lede="Frames drawn by the shape engine; cut-outs are inverted corners.">
      <sc-versions>
        <sc-version name="A" label="Island phone">
          <ru-device kind="phone" cutout="island"><img src="sig/cover-1.jpg" alt="Red glow" /></ru-device>
        </sc-version>
        <sc-version name="B" label="Notch phone">
          <ru-device kind="phone" cutout="notch"><img src="sig/cover-3.jpg" alt="Sunset disc" /></ru-device>
        </sc-version>
        <sc-version name="C" label="Laptop scoop">
          <ru-device kind="laptop"><img src="demo/pixel-dunes.jpg" alt="Dunes at dusk" /></ru-device>
        </sc-version>
      </sc-versions>

      <sc-section title="Browser with joined tab">
        <ru-device kind="browser" url="ruby-ui.dev/showcase" tab="Showcase">
          <div class="page">
            <p class="h">Build with ruby-ui</p>
            <div class="row">
              <button ruButton variant="primary" [icon]="plus">New project</button>
              <button ruButton variant="ghost" [iconEnd]="arrow">Docs</button>
            </div>
          </div>
        </ru-device>
      </sc-section>
    </sc-page>
  `,
  styles: [
    MEDIA_STYLES,
    `
      .page {
        position: absolute;
        inset: 0;
        display: grid;
        place-content: center;
        justify-items: center;
        gap: 16px;
        background: var(--page);
      }
      .h { margin: 0; font-size: clamp(18px, 4vw, 28px); font-weight: 650; letter-spacing: -0.02em; }
      .row { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; }
    `,
  ],
})
export class MediaDevicePage {
  protected readonly plus = ruPlus;
  protected readonly arrow = ruArrowRight;
}
