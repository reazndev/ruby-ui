import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RuSiteFooter } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';
import { FOOTER } from '../blk-shared/blk-data';

@Component({
  selector: 'sc-blk-footer-page',
  imports: [SC_KIT, RuSiteFooter],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Footer" lede="Link columns, a note, and the theme and speed controls for the whole site.">
      <sc-versions class="stack">
        <sc-version name="A" label="Columns">
          <ru-site-footer class="wide" [columns]="columns" note="© 2026 Ruby Labs">
            <span ruFooterBrand class="brand"><i></i>Ruby</span>
          </ru-site-footer>
        </sc-version>
        <sc-version name="B" label="Dot wordmark">
          <ru-site-footer class="wide" [columns]="columns" note="© 2026 Ruby Labs" look="wordmark" wordmark="RUBY">
            <span ruFooterBrand class="brand"><i></i>Ruby</span>
          </ru-site-footer>
        </sc-version>
      </sc-versions>
    </sc-page>
  `,
  styles: `
    .stack { grid-template-columns: minmax(0, 1fr); }
    .wide { width: 100%; }
    .brand { display: inline-flex; align-items: center; gap: 8px; }
    .brand i { width: 18px; height: 18px; border-radius: 6px; background: linear-gradient(var(--pri-top), var(--pri-bot)); }
  `,
})
export class BlkFooterPage {
  protected readonly columns = FOOTER;
}
