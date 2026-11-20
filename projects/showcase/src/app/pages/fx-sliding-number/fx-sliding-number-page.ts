import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuSlidingNumber, RuSwitch, ruMinus, ruPlus, ruShuffle } from '@ruby/ui';
import { FX_IMPORTS } from '../fx-shared/fx';

@Component({
  selector: 'sc-fx-sliding-number-page',
  imports: [FX_IMPORTS, RuSlidingNumber, RuSwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Sliding number" lede="Digits roll in the direction of the change.">
      <div class="fx-controls">
        <button class="fx-btn round" ruShape ruInteractive ruLayer="1" ruPaint="control" aria-label="Subtract 1" (click)="add(-1)">
          <ru-icon [icon]="ruMinus" />
        </button>
        <button class="fx-btn round" ruShape ruInteractive ruLayer="1" ruPaint="control" aria-label="Add 1" (click)="add(1)">
          <ru-icon [icon]="ruPlus" />
        </button>
        <button class="fx-btn" ruShape ruInteractive ruLayer="1" ruPaint="control" (click)="add(25)">+25</button>
        <button class="fx-btn" ruShape ruInteractive ruLayer="1" ruPaint="control" (click)="add(-480)">−480</button>
        <button class="fx-btn" ruShape ruInteractive ruLayer="1" ruPaint="control" (click)="shuffle()">
          <ru-icon [icon]="ruShuffle" /> Shuffle
        </button>
        <ru-switch [(checked)]="announce">Announce</ru-switch>
      </div>

      <sc-section>
        <ru-sliding-number class="big" [value]="value()" [announce]="announce()" />
      </sc-section>

      <sc-section title="Formats">
        <div class="fx-card formats" ruShape ruLayer="1">
          <ru-sliding-number [value]="value() * 1.5" [format]="currency" [announce]="false" />
          <ru-sliding-number [value]="(value() % 100) / 100" [format]="percent" [announce]="false" />
          <ru-sliding-number [value]="value() * 1234" [format]="compact" [announce]="false" />
        </div>
      </sc-section>
    </sc-page>
  `,
  styleUrls: ['../fx-shared/fx.scss'],
  styles: [
    `
      .fx-controls { align-items: center; }
      .big { font-size: 48px; font-weight: 650; letter-spacing: -0.03em; }
      .formats { flex-direction: row; flex-wrap: wrap; gap: 28px; font-size: 22px; font-weight: 600; }
    `,
  ],
})
export class FxSlidingNumberPage {
  protected readonly value = signal(1284);
  protected readonly announce = signal(true);
  protected readonly currency: Intl.NumberFormatOptions = { style: 'currency', currency: 'EUR' };
  protected readonly percent: Intl.NumberFormatOptions = { style: 'percent', maximumFractionDigits: 0 };
  protected readonly compact: Intl.NumberFormatOptions = { notation: 'compact', maximumFractionDigits: 1 };
  protected readonly ruMinus = ruMinus;
  protected readonly ruPlus = ruPlus;
  protected readonly ruShuffle = ruShuffle;

  protected add(n: number): void {
    this.value.update((v) => Math.max(0, v + n));
  }

  protected shuffle(): void {
    this.value.set(Math.floor(Math.random() * 99000) + 10);
  }
}
