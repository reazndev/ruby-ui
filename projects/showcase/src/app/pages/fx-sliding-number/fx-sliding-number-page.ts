import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuSlidingNumber, ruMinus, ruPlus, ruShuffle } from '@ruby/ui';
import { FX_IMPORTS } from '../fx-shared/fx';

@Component({
  selector: 'sc-fx-sliding-number-page',
  imports: [FX_IMPORTS, RuSlidingNumber],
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
      </div>

      <sc-versions>
        <sc-version name="A" label="Digit roll">
          <ru-sliding-number class="big" [value]="value()" variant="roll" />
        </sc-version>
        <sc-version name="B" label="Whole slide">
          <ru-sliding-number class="big" [value]="value()" variant="slide" />
        </sc-version>
        <sc-version name="C" label="Odometer">
          <ru-sliding-number class="big" [value]="value()" variant="odometer" />
        </sc-version>
      </sc-versions>

      <sc-section title="Formats">
        <div class="fx-card formats" ruShape ruLayer="1">
          <ru-sliding-number [value]="value() * 1.5" [format]="currency" />
          <ru-sliding-number [value]="(value() % 100) / 100" [format]="percent" />
          <ru-sliding-number [value]="value() * 1234" [format]="compact" />
        </div>
      </sc-section>
    </sc-page>
  `,
  styleUrls: ['../fx-shared/fx.scss'],
  styles: [
    `
      .big { font-size: 48px; font-weight: 650; letter-spacing: -0.03em; }
      .formats { flex-direction: row; flex-wrap: wrap; gap: 28px; font-size: 22px; font-weight: 600; }
    `,
  ],
})
export class FxSlidingNumberPage {
  protected readonly value = signal(1284);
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
