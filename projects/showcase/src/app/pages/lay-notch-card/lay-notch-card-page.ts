import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuCard, RuCardAction, RuSlidingNumber, ruArrowRight, ruPlus, ruZap } from '@ruby/ui';
import { LAY_IMPORTS, LAY_STYLES } from '../lay-shared/lay';

@Component({
  selector: 'sc-lay-notch-card-page',
  imports: [LAY_IMPORTS, RuCard, RuCardAction, RuSlidingNumber],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Notch card" lede="The corner is cut around its button with an even gap.">
      <sc-versions>
        <sc-version name="A" label="Corner add">
          <ru-card class="demo">
            <div ruCardHeader>Credits</div>
            <ru-sliding-number class="num" [value]="credits()" />
            <span class="s">Resets in 9 days</span>
            <button ruCardAction ruIconButton round variant="secondary" size="lg" [icon]="ruPlus" aria-label="Add 250 credits" (click)="credits.set(credits() + 250)"></button>
          </ru-card>
        </sc-version>

        <sc-version name="B" label="Primary corner">
          <ru-card class="demo">
            <div ruCardHeader>Seats</div>
            <ru-sliding-number class="num" [value]="seats()" />
            <span class="s">of 25 on Pro</span>
            <button ruCardAction ruIconButton round variant="primary" size="lg" [icon]="ruPlus" aria-label="Add a seat" (click)="seats.set(seats() + 1)"></button>
          </ru-card>
        </sc-version>

        <sc-version name="C" label="Bottom go">
          <ru-card class="demo" notch="bottom-right">
            <div ruCardHeader><ru-icon [icon]="ruZap" /> Builds today</div>
            <ru-sliding-number class="num" [value]="builds()" />
            <span class="s">Median 41s</span>
            <button ruCardAction ruIconButton round variant="secondary" size="lg" [icon]="ruArrowRight" aria-label="Open builds" (click)="builds.set(builds() + 3)"></button>
          </ru-card>
        </sc-version>
      </sc-versions>

      <sc-section title="Widths">
        <ru-card class="w1">
          <div ruCardHeader>Narrow</div>
          <ru-sliding-number class="num" [value]="credits()" />
          <button ruCardAction ruIconButton round variant="secondary" [icon]="ruPlus" aria-label="Add" (click)="credits.set(credits() + 1)"></button>
        </ru-card>
        <ru-card class="w2">
          <div ruCardHeader>Wide</div>
          <ru-sliding-number class="num" [value]="credits()" />
          <button ruCardAction ruIconButton round variant="secondary" [icon]="ruPlus" aria-label="Add" (click)="credits.set(credits() + 1)"></button>
        </ru-card>
      </sc-section>
    </sc-page>
  `,
  styles: [
    LAY_STYLES,
    `
      .demo { max-width: 300px; }
      .num { font-size: 40px; font-weight: 650; letter-spacing: -0.03em; line-height: 1.15; }
      .w1 { width: 180px; }
      .w2 { width: min(100%, 420px); }
      .w1 .num, .w2 .num { font-size: 30px; }
    `,
  ],
})
export class LayNotchCardPage {
  protected readonly credits = signal(12480);
  protected readonly seats = signal(18);
  protected readonly builds = signal(126);
  protected readonly ruPlus = ruPlus;
  protected readonly ruArrowRight = ruArrowRight;
  protected readonly ruZap = ruZap;
}
