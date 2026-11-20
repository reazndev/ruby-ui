import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RuButton, RuCardAction, RuCtaBand, RuIconButton, ruArrowRight, ruArrowUpRight } from '@ruby/ui';
import { SC_KIT } from '../../kit/kit';

@Component({
  selector: 'sc-blk-cta-page',
  imports: [SC_KIT, RuCtaBand, RuButton, RuIconButton, RuCardAction],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Call to action" lede="The closing band of a page: one heading, one line, one primary action.">
      <sc-versions class="stack">
        <sc-version name="A" label="Dot ripple">
          <ru-cta-band class="wide" look="grid" heading="Start building today" text="Free while you try it. No card needed.">
            <a ruButton variant="primary" size="lg" href="#" [iconEnd]="arrow">Get started</a>
          </ru-cta-band>
        </sc-version>
        <sc-version name="B" label="Notched card">
          <ru-cta-band class="wide" look="notch" heading="Start building today" text="Free while you try it. No card needed.">
            <a ruButton variant="primary" size="lg" href="#">Get started</a>
            <a ruCardAction ruIconButton round variant="secondary" size="lg" href="#" [icon]="open" aria-label="Open the docs"></a>
          </ru-cta-band>
        </sc-version>
        <sc-version name="C" label="Ruby band">
          <ru-cta-band class="wide" look="ruby" heading="Start building today" text="Free while you try it. No card needed.">
            <a ruButton variant="secondary" size="lg" href="#" [iconEnd]="arrow">Get started</a>
          </ru-cta-band>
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
  protected readonly arrow = ruArrowRight;
  protected readonly open = ruArrowUpRight;
}
