import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RuBento, RuBentoItem, RuCard, RuCardAction, RuSlidingNumber, ruArrowUpRight, ruSparkles } from '@ruby/ui';
import { LAY_IMPORTS, LAY_STYLES } from '../lay-shared/lay';

@Component({
  selector: 'sc-lay-bento-page',
  imports: [LAY_IMPORTS, RuBento, RuBentoItem, RuCard, RuCardAction, RuSlidingNumber],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Bento grid" lede="Cards with mixed spans. Four columns fold to two, then one.">
      <sc-section title="Mixed spans">
        <ru-bento class="demo-wide">
          <ru-card ruBentoItem cols="2" rows="2">
            <div ruCardHeader><ru-icon [icon]="ruSparkles" /> Projects</div>
            <span class="hero">Ruby UI</span>
            <span class="m">Angular components with G2 corners.</span>
            <button ruCardAction ruIconButton round variant="secondary" size="lg" [icon]="ruArrowUpRight" aria-label="Open"></button>
          </ru-card>
          <ru-card ruBentoItem cols="2">
            <div ruCardHeader>Stars</div>
            <ru-sliding-number class="num" [value]="2481" />
          </ru-card>
          <ru-card ruBentoItem layer="0"><div ruCardHeader>Issues</div><span class="num">14</span></ru-card>
          <ru-card ruBentoItem layer="0"><div ruCardHeader>PRs</div><span class="num">3</span></ru-card>
        </ru-bento>
      </sc-section>
    </sc-page>
  `,
  styles: [
    LAY_STYLES,
    `
      .hero { font-size: 26px; font-weight: 650; letter-spacing: -0.02em; margin-top: auto; }
      .num { font-size: 28px; font-weight: 650; letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
    `,
  ],
})
export class LayBentoPage {
  protected readonly ruSparkles = ruSparkles;
  protected readonly ruArrowUpRight = ruArrowUpRight;
}
