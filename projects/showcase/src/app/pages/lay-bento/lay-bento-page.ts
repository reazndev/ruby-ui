import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyBento, RubyBentoItem, RubyCard, RubyCardAction, RubySegmented, RubySlider, RubySlidingNumber, RubyToggle, rubyArrowUpRight, rubyPlus, rubySparkles } from '@reazndev/ruby-ui';
import { LAY_IMPORTS, LAY_STYLES } from '../lay-shared/lay';

@Component({
  selector: 'sc-lay-bento-page',
  imports: [LAY_IMPORTS, RubyBento, RubyBentoItem, RubyCard, RubyCardAction, RubySlidingNumber, RubySegmented, RubyToggle, RubySlider],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Bento grid" lede="Cards with mixed spans. Four columns fold to two, then one.">
      <sc-section title="Mixed spans">
        <div class="controls">
          <ruby-segmented [value]="columns()" (valueChange)="columns.set($event ?? 4)" aria-label="columns">
            <button [rubyToggle]="4">4 columns</button>
            <button [rubyToggle]="2">2 columns</button>
          </ruby-segmented>
          <ruby-slider class="rows" [(value)]="row" [min]="96" [max]="200" [step]="4" label="Row height" />
        </div>
        <ruby-bento class="demo-wide" [columns]="columns()" [rowHeight]="row() + 'px'">
          <ruby-card rubyBentoItem cols="2" rows="2">
            <div rubyCardHeader><ruby-icon [icon]="rubySparkles" /> Projects</div>
            <span class="hero">Ruby UI</span>
            <span class="m">Angular components with G2 corners.</span>
            <button rubyCardAction rubyIconButton round variant="secondary" size="lg" [icon]="rubyArrowUpRight" aria-label="Open"></button>
          </ruby-card>
          <ruby-card rubyBentoItem cols="2" notch="bottom-right">
            <div rubyCardHeader>Credits</div>
            <ruby-sliding-number class="num" [value]="credits()" />
            <button rubyCardAction rubyIconButton round variant="secondary" [icon]="rubyPlus" aria-label="Add 1 credit" (click)="addCredit()"></button>
          </ruby-card>
          <ruby-card rubyBentoItem layer="0" notch="top-left">
            <div rubyCardHeader>Issues</div>
            <span class="num">14</span>
            <button rubyCardAction rubyIconButton round variant="secondary" [icon]="rubyPlus" aria-label="New issue"></button>
          </ruby-card>
          <ruby-card rubyBentoItem layer="0" notch="bottom-left">
            <div rubyCardHeader>PRs</div>
            <span class="num">3</span>
            <button rubyCardAction rubyIconButton round variant="secondary" [icon]="rubyPlus" aria-label="New pull request"></button>
          </ruby-card>
        </ruby-bento>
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
  protected readonly rubyPlus = rubyPlus;
  protected readonly credits = signal(2481);
  protected readonly columns = signal(4);
  protected readonly row = signal(136);
  protected readonly rubySparkles = rubySparkles;
  protected readonly rubyArrowUpRight = rubyArrowUpRight;

  protected addCredit(): void {
    this.credits.update((credits) => credits + 1);
  }
}
