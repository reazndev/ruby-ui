import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuShowcaseFrame, RuSwitch, ruPlus } from '@reazndev/ruby-ui';
import { MEDIA_IMPORTS, MEDIA_STYLES } from '../media-shared/media';

const SOURCE = `<button ruButton variant="primary" [icon]="ruPlus">New issue</button>
<button ruButton>Cancel</button>`;

@Component({
  selector: 'sc-media-showcase-frame-page',
  imports: [MEDIA_IMPORTS, RuShowcaseFrame, RuSwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Showcase frame" lede="A live component on a stage, with its source a tab or a button away.">
      <sc-versions>
        <sc-version name="tabs" label="Joined tabs (default)">
          <ru-showcase-frame look="tabs" [code]="source" filename="toolbar.html">
            <button ruButton variant="primary" [icon]="plus">New issue</button>
            <button ruButton>Cancel</button>
          </ru-showcase-frame>
        </sc-version>
        <sc-version name="drawer" label="Code drawer">
          <ru-showcase-frame look="drawer" [code]="source" filename="toolbar.html">
            <button ruButton variant="primary" [icon]="plus">New issue</button>
            <button ruButton>Cancel</button>
          </ru-showcase-frame>
        </sc-version>
        <sc-version name="split" label="Side by side">
          <ru-showcase-frame look="split" [code]="switchSource" filename="settings.html">
            <ru-switch [(checked)]="on">Sync</ru-switch>
          </ru-showcase-frame>
        </sc-version>
      </sc-versions>
    </sc-page>
  `,
  styles: [
    MEDIA_STYLES,
    `
      sc-versions { grid-template-columns: minmax(0, 1fr); }
      sc-version ::ng-deep .stage { padding: 20px; display: block; }
    `,
  ],
})
export class MediaShowcaseFramePage {
  protected readonly plus = ruPlus;
  protected readonly source = SOURCE;
  protected readonly switchSource = `<ru-switch [(checked)]="sync">Sync</ru-switch>`;
  protected readonly on = signal(true);
}
