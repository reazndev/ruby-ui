import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RuLogoStrip, RuQuotes } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';
import { LOGOS, QUOTES } from '../blk-shared/blk-data';

@Component({
  selector: 'sc-blk-social-page',
  imports: [SC_KIT, RuLogoStrip, RuQuotes],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Logos and quotes" lede="Proof from people who use it. Point at a loop to ease it to a stop.">
      <sc-section title="Logo strip">
        <ru-logo-strip class="wide" [logos]="logos" />
      </sc-section>
      <sc-versions class="stack">
        <sc-version name="A" label="Quote rail"><ru-quotes class="wide" [quotes]="quotes" look="rail" /></sc-version>
        <sc-version name="B" label="One at a time"><ru-quotes class="wide" [quotes]="quotes" look="swap" /></sc-version>
      </sc-versions>
    </sc-page>
  `,
  styles: `
    .stack { grid-template-columns: minmax(0, 1fr); }
    .wide { width: 100%; }
  `,
})
export class BlkSocialPage {
  protected readonly logos = LOGOS;
  protected readonly quotes = QUOTES;
}
