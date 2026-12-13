import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyButton } from '@reazndev/ruby-ui/actions';
import { RubyBlockAlign, RubyBlockLayout, RubyCtaBand } from '@reazndev/ruby-ui/blocks';
import { rubyArrowRight } from '@reazndev/ruby-ui/icons';
import { SC_KIT } from '../../kit/kit';
import { ScBlockSettings } from '../blk-shared/blk-settings';

@Component({
  selector: 'sc-blk-cta-page',
  imports: [SC_KIT, RubyCtaBand, RubyButton, ScBlockSettings],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Call to action" lede="The closing band of a page: one heading, one line, one primary action.">
      <sc-block-settings [(layout)]="layout" [(align)]="align" />
      <sc-versions class="stack">
        <sc-version name="well" label="Recessed band, default">
          <ruby-cta-band class="wide" heading="Start building today" lede="Free while you try it. No card needed." [layout]="layout()" [align]="align()">
            <a rubyButton variant="primary" size="lg" href="#" [iconEnd]="arrow">Get started</a>
          </ruby-cta-band>
        </sc-version>
        <sc-version name="ruby" label="Ruby band">
          <ruby-cta-band class="wide" look="ruby" heading="Start building today" lede="Free while you try it. No card needed." [layout]="layout()" [align]="align()">
            <a rubyButton variant="secondary" size="lg" href="#" [iconEnd]="arrow">Get started</a>
          </ruby-cta-band>
        </sc-version>
      </sc-versions>
    </sc-page>
  `,
  styles: `
    .stack { grid-template-columns: minmax(0, 1fr); }
    .wide { width: 100%; }
  `,
})
export class BlkCtaPage {
  protected readonly arrow = rubyArrowRight;
  protected readonly layout = signal<RubyBlockLayout>('stacked');
  protected readonly align = signal<RubyBlockAlign>('center');
}
