import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuBento, RuBentoItem, RuCard, RuCardAction, RuSegmented, RuSlider, RuSlidingNumber, RuToggle, ruArrowUpRight, ruPlus, ruSparkles } from '@reazndev/ruby-ui';
import { LAY_IMPORTS, LAY_STYLES } from '../lay-shared/lay';

@Component({
  selector: 'sc-lay-bento-page',
  imports: [LAY_IMPORTS, RuBento, RuBentoItem, RuCard, RuCardAction, RuSlidingNumber, RuSegmented, RuToggle, RuSlider],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Bento grid" lede="Cards with mixed spans. Four columns fold to two, then one.">
      <sc-section title="Mixed spans">
        <div class="controls">
          <ru-segmented [value]="columns()" (valueChange)="columns.set($event ?? 4)" aria-label="columns">
            <button [ruToggle]="4">4 columns</button>
            <button [ruToggle]="2">2 columns</button>
          </ru-segmented>
          <ru-slider class="rows" [(value)]="row" [min]="96" [max]="200" [step]="4" label="Row height" />
        </div>
        <ru-bento class="demo-wide" [columns]="columns()" [rowHeight]="row() + 'px'">
          <ru-card ruBentoItem cols="2" rows="2">
            <div ruCardHeader><ru-icon [icon]="ruSparkles" /> Projects</div>
            <span class="hero">Ruby UI</span>
            <span class="m">Angular components with G2 corners.</span>
            <button ruCardAction ruIconButton round variant="secondary" size="lg" [icon]="ruArrowUpRight" aria-label="Open"></button>
          </ru-card>
          <ru-card ruBentoItem cols="2" notch="bottom-right">
            <div ruCardHeader>Credits</div>
            <ru-sliding-number class="num" [value]="credits()" />
            <button ruCardAction ruIconButton round variant="secondary" [icon]="ruPlus" aria-label="Add 1 credit" (click)="addCredit()"></button>
          </ru-card>
          <ru-card ruBentoItem layer="0" notch="top-left">
            <div ruCardHeader>Issues</div>
            <span class="num">14</span>
            <button ruCardAction ruIconButton round variant="secondary" [icon]="ruPlus" aria-label="New issue"></button>
          </ru-card>
          <ru-card ruBentoItem layer="0" notch="bottom-left">
            <div ruCardHeader>PRs</div>
            <span class="num">3</span>
            <button ruCardAction ruIconButton round variant="secondary" [icon]="ruPlus" aria-label="New pull request"></button>
          </ru-card>
        </ru-bento>
      </sc-section>
    </sc-page>
  `,
  styles: [
    LAY_STYLES,
    `
      .controls { width: 100%; }
      .rows { width: 200px; }
      .hero { font-size: 26px; font-weight: 650; letter-spacing: -0.02em; margin-top: auto; }
      [notch="bottom-left"] .num { align-self: flex-end; }
      .num { font-size: 28px; font-weight: 650; letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
    `,
  ],
})
export class LayBentoPage {
  protected readonly ruPlus = ruPlus;
  protected readonly credits = signal(2481);
  protected readonly columns = signal(4);
  protected readonly row = signal(136);
  protected readonly ruSparkles = ruSparkles;
  protected readonly ruArrowUpRight = ruArrowUpRight;

  protected addCredit(): void {
    this.credits.update((credits) => credits + 1);
  }
}
