import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuCard, RuCardAction, RuSlidingNumber, ruPlus } from '@ruby/ui';
import { LAY_IMPORTS, LAY_STYLES } from '../lay-shared/lay';

@Component({
  selector: 'sc-lay-notch-card-page',
  imports: [LAY_IMPORTS, RuCard, RuCardAction, RuSlidingNumber],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Notch card" lede="The corner is cut around its button with an even gap.">
      <sc-section title="Corner add">
        <ru-card class="demo">
          <div ruCardHeader>Credits</div>
          <ru-sliding-number class="num" [value]="credits()" />
          <span class="s">Resets in 9 days</span>
          <button ruCardAction ruIconButton round variant="secondary" size="lg" [icon]="ruPlus" aria-label="Add 250 credits" (click)="add(250)"></button>
        </ru-card>
      </sc-section>

      <sc-section title="Widths">
        <ru-card class="w1">
          <div ruCardHeader>Narrow</div>
          <ru-sliding-number class="num" [value]="credits()" />
          <button ruCardAction ruIconButton round variant="secondary" [icon]="ruPlus" aria-label="Add 1 credit" (click)="add(1)"></button>
        </ru-card>
        <ru-card class="w2">
          <div ruCardHeader>Wide</div>
          <ru-sliding-number class="num" [value]="credits()" />
          <button ruCardAction ruIconButton round variant="secondary" [icon]="ruPlus" aria-label="Add 1 credit" (click)="add(1)"></button>
        </ru-card>
      </sc-section>

      <sc-section title="Corners (notch)">
        @for (c of corners; track c) {
          <ru-card class="corner" [notch]="c">
            <div ruCardHeader>{{ c }}</div>
            <button ruCardAction ruIconButton round variant="secondary" [icon]="ruPlus" aria-label="Add"></button>
          </ru-card>
        }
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
      .corner { width: min(100%, 200px); height: 120px; }
      .corner [ruCardHeader] { font-size: 12px; }
    `,
  ],
})
export class LayNotchCardPage {
  protected readonly corners = ['top-left', 'top-right', 'bottom-left', 'bottom-right'] as const;
  protected readonly credits = signal(12480);
  protected readonly ruPlus = ruPlus;

  protected add(n: number): void {
    this.credits.update((c) => c + n);
  }
}
