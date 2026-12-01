import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuBlockAlign, RuBlockLayout, RuLogoStrip, RuQuotes } from '@reazndev/ruby-ui';
import { SC_KIT } from '../../kit/kit';
import { LOGOS, QUOTES } from '../blk-shared/blk-data';
import { ScBlockSettings } from '../blk-shared/blk-settings';

@Component({
  selector: 'sc-blk-social-page',
  imports: [SC_KIT, RuLogoStrip, RuQuotes, ScBlockSettings],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Logos and quotes" lede="Proof from people who use it. Point at a loop to ease it to a stop.">
      <sc-block-settings [(layout)]="layout" [(align)]="align" />
      <sc-section title="Logo strip">
        <ru-logo-strip class="wide" eyebrow="Trusted by teams at" [layout]="layout()" [align]="align()" [logos]="logos" />
      </sc-section>
      <sc-section title="Quote rail">
        <ru-quotes class="wide" eyebrow="Kind words" heading="Teams ship with it" [layout]="layout()" [align]="align()" [quotes]="quotes" />
      </sc-section>
    </sc-page>
  `,
  styles: `
    .wide { width: 100%; }
  `,
})
export class BlkSocialPage {
  protected readonly logos = LOGOS;
  protected readonly quotes = QUOTES;
  protected readonly layout = signal<RuBlockLayout>('stacked');
  protected readonly align = signal<RuBlockAlign>('center');
}
