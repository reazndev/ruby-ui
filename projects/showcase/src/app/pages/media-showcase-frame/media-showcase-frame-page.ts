import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyShowcaseFrame, RubySwitch, rubyPlus } from '@reazndev/ruby-ui';
import { MEDIA_IMPORTS, MEDIA_STYLES } from '../media-shared/media';

const SOURCE = `<button rubyButton variant="primary" [icon]="rubyPlus">New issue</button>
<button rubyButton>Cancel</button>`;

@Component({
  selector: 'sc-media-showcase-frame-page',
  imports: [MEDIA_IMPORTS, RubyShowcaseFrame, RubySwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Showcase frame" lede="A live component on a stage, with its source a tab or a button away.">
      <sc-versions>
        <sc-version name="tabs" label="Joined tabs (default)">
          <ruby-showcase-frame look="tabs" [code]="source" filename="toolbar.html">
            <button rubyButton variant="primary" [icon]="plus">New issue</button>
            <button rubyButton>Cancel</button>
          </ruby-showcase-frame>
        </sc-version>
        <sc-version name="drawer" label="Code drawer">
          <ruby-showcase-frame look="drawer" [code]="source" filename="toolbar.html">
            <button rubyButton variant="primary" [icon]="plus">New issue</button>
            <button rubyButton>Cancel</button>
          </ruby-showcase-frame>
        </sc-version>
        <sc-version name="split" label="Side by side">
          <ruby-showcase-frame look="split" [code]="switchSource" filename="settings.html">
            <ruby-switch [(checked)]="on">Sync</ruby-switch>
          </ruby-showcase-frame>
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
  protected readonly plus = rubyPlus;
  protected readonly source = SOURCE;
  protected readonly switchSource = `<ruby-switch [(checked)]="sync">Sync</ruby-switch>`;
  protected readonly on = signal(true);
}
