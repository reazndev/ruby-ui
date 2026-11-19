import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RuBento, RuBentoItem, RuCard, RuCardAction, RuSlidingNumber, RuCorner, ruArrowUpRight, ruPlus, ruSparkles } from '@ruby/ui';
import { LAY_IMPORTS, LAY_STYLES } from '../lay-shared/lay';

@Component({
  selector: 'sc-lay-bento-page',
  imports: [LAY_IMPORTS, RuBento, RuBentoItem, RuCard, RuCardAction, RuSlidingNumber],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Bento grid" lede="Cards with mixed spans; cards can notch into their neighbours.">
      <sc-versions class="wide">
        <sc-version name="A" label="Mixed spans">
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
        </sc-version>

        <sc-version name="B" label="Shared hub">
          <div class="hub-wrap demo-wide">
            <ru-bento columns="2" rowHeight="120px">
              @for (c of hubCards; track c.corner) {
                <ru-card ruBentoItem [notch]="c.corner" [notchTarget]="hub">
                  <div ruCardHeader>{{ c.title }}</div>
                  <span class="num">{{ c.value }}</span>
                </ru-card>
              }
            </ru-bento>
            <span #hub class="hub"><button ruIconButton round variant="primary" size="lg" [icon]="ruPlus" aria-label="Add widget"></button></span>
          </div>
        </sc-version>
      </sc-versions>
    </sc-page>
  `,
  styles: [
    LAY_STYLES,
    `
      .wide { grid-template-columns: minmax(0, 1fr); }
      .hero { font-size: 26px; font-weight: 650; letter-spacing: -0.02em; margin-top: auto; }
      .num { font-size: 28px; font-weight: 650; letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
      .hub-wrap { position: relative; max-width: 460px; }
      .hub-wrap ru-bento { --notch-gap: 5px; }
      .hub-wrap [ruCardHeader] { padding: 0; }
      .hub-wrap ru-card:nth-child(n + 3) .num { order: -1; }
      .hub { position: absolute; left: 50%; top: 50%; translate: -50% -50%; z-index: 2; display: grid; border-radius: 50%; }
    `,
  ],
})
export class LayBentoPage {
  protected readonly hubCards: { corner: RuCorner; title: string; value: string }[] = [
    { corner: 'bottom-right', title: 'Visitors', value: '8.2k' },
    { corner: 'bottom-left', title: 'Signups', value: '312' },
    { corner: 'top-right', title: 'Churn', value: '1.4%' },
    { corner: 'top-left', title: 'MRR', value: '€18k' },
  ];
  protected readonly ruSparkles = ruSparkles;
  protected readonly ruArrowUpRight = ruArrowUpRight;
  protected readonly ruPlus = ruPlus;
}
