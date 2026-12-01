import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuBlockLayout, RuSiteFooter } from '@reazndev/ruby-ui';
import { SC_KIT } from '../../kit/kit';
import { FOOTER } from '../blk-shared/blk-data';
import { ScBlockSettings } from '../blk-shared/blk-settings';

@Component({
  selector: 'sc-blk-footer-page',
  imports: [SC_KIT, RuSiteFooter, ScBlockSettings],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Footer" lede="Link columns, a note, and the theme and speed controls for the whole site.">
      <sc-block-settings [(layout)]="layout" [alignable]="false" />
      <sc-section title="Columns">
        <ru-site-footer class="wide" [columns]="columns" note="© 2026 Ruby Labs" [layout]="layout()">
          <span ruFooterBrand class="brand"><i></i>Ruby</span>
        </ru-site-footer>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .wide { width: 100%; }
    .brand { display: inline-flex; align-items: center; gap: 8px; }
    .brand i { width: 18px; height: 18px; border-radius: 6px; background: linear-gradient(var(--pri-top), var(--pri-bot)); }
  `,
})
export class BlkFooterPage {
  protected readonly columns = FOOTER;
  protected readonly layout = signal<RuBlockLayout>('aside');
}
