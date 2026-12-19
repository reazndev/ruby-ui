import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RubySwitch } from '@reazndev/ruby-ui/choice';
import { RubySlidingNumber } from '@reazndev/ruby-ui/effects';
import { rubyMinus, rubyPlus, rubyShuffle } from '@reazndev/ruby-ui/icons';
import { FX_IMPORTS } from '@showcase/pages/fx-shared/fx';

@Component({
  selector: 'sc-fx-sliding-number-page',
  imports: [FX_IMPORTS, RubySlidingNumber, RubySwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Sliding number"
      lede="Digits roll in the direction of the change."
    >
      <sc-section title="Counter">
        <div class="actions">
          <button
            rubyIconButton
            variant="secondary"
            round
            [icon]="rubyMinus"
            aria-label="Subtract 1"
            (click)="add(-1)"
          ></button>
          <button
            rubyIconButton
            variant="secondary"
            round
            [icon]="rubyPlus"
            aria-label="Add 1"
            (click)="add(1)"
          ></button>
          <button
            rubyButton
            variant="secondary"
            (click)="add(25)"
            >+25</button
          >
          <button
            rubyButton
            variant="secondary"
            (click)="add(-480)"
            >−480</button
          >
          <button
            rubyButton
            variant="secondary"
            [icon]="rubyShuffle"
            (click)="shuffle()"
            >Shuffle</button
          >
        </div>
        <ruby-sliding-number
          class="big"
          [value]="value()"
        />
      </sc-section>

      <sc-section title="Formats">
        <ng-container *rubyLazy>
          <button
            rubyButton
            variant="secondary"
            [icon]="rubyShuffle"
            (click)="shuffle()"
            >Shuffle</button
          >
          <div
            class="fx-card formats"
            rubyShape
            rubyLayer="-1"
          >
            <ruby-sliding-number
              [value]="value() * 1.5"
              [format]="currency"
              [announce]="false"
            />
            <ruby-sliding-number
              [value]="(value() % 100) / 100"
              [format]="percent"
              [announce]="false"
            />
            <ruby-sliding-number
              [value]="value() * 1234"
              [format]="compact"
              [announce]="false"
            />
            <span
              class="change"
              [class.down]="change() < 0"
            >
              <ruby-sliding-number
                [value]="change()"
                [format]="signed"
                [announce]="false"
              />
            </span>
          </div>
        </ng-container>
      </sc-section>

      <sc-section title="Locales">
        <ng-container *rubyLazy>
          <button
            rubyButton
            variant="secondary"
            [icon]="rubyShuffle"
            (click)="shuffle()"
            >Shuffle</button
          >
          <div class="locales">
            @for (l of locales; track l.locale) {
              <div
                class="locale"
                rubyShape
                rubyLayer="-1"
              >
                <span>{{ l.locale }}</span>
                <ruby-sliding-number
                  [value]="value() * l.rate"
                  [locale]="l.locale"
                  [format]="l.format"
                  [announce]="false"
                />
              </div>
            }
          </div>
        </ng-container>
      </sc-section>
      <sc-section
        title="Playground"
        [values]="{ announce: announce() }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <ruby-switch [(checked)]="announce">Announce</ruby-switch>
        </div>
        <ng-container *rubyLazy>
          <ruby-sliding-number
            class="big"
            [value]="value()"
            [announce]="announce()"
          />
          <button
            rubyButton
            variant="secondary"
            (click)="add(25)"
            >+25</button
          >
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styleUrls: ['../fx-shared/fx.scss'],
  styles: [
    `
      .actions {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px;
      }
      .big {
        font-size: 48px;
        font-weight: 650;
        letter-spacing: -0.03em;
      }
      .formats {
        flex-direction: row;
        flex-wrap: wrap;
        align-items: center;
        gap: 28px;
        font-size: 22px;
        font-weight: 600;
      }
      .change {
        display: inline-flex;
        padding: 2px 10px;
        border-radius: var(--r);
        background: var(--success-bg);
        color: var(--success-fg);
        font-size: 15px;
        transition:
          background var(--t-hover) var(--ease-out),
          color var(--t-hover) var(--ease-out);
      }
      .change.down {
        background: var(--danger-bg);
        color: var(--danger-fg);
      }
      .locales {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
      }
      .locale {
        display: inline-flex;
        align-items: baseline;
        gap: 12px;
        padding: 10px 16px;
        border-radius: var(--r);
        font-size: 17px;
        font-weight: 600;
      }
      .locale span {
        font-size: 12px;
        font-weight: 500;
        color: var(--fg-3);
      }
    `,
  ],
})
export class FxSlidingNumberPage {
  protected readonly value = signal(1284);
  protected readonly announce = signal(true);
  protected readonly currency: Intl.NumberFormatOptions = { style: 'currency', currency: 'EUR' };
  protected readonly percent: Intl.NumberFormatOptions = {
    style: 'percent',
    maximumFractionDigits: 0,
  };
  protected readonly compact: Intl.NumberFormatOptions = {
    notation: 'compact',
    maximumFractionDigits: 1,
  };
  /** The last step as a share of the value before it, so a sign change shows + crossing to −. */
  protected readonly change = computed(() => this.step() / Math.max(1, this.value() - this.step()));
  protected readonly signed: Intl.NumberFormatOptions = {
    style: 'percent',
    signDisplay: 'exceptZero',
    maximumFractionDigits: 1,
  };
  protected readonly locales: Array<{
    locale: string;
    rate: number;
    format: Intl.NumberFormatOptions;
  }> = [
    { locale: 'de-DE', rate: 1.5, format: { style: 'currency', currency: 'EUR' } },
    {
      locale: 'en-IN',
      rate: 135,
      format: { style: 'currency', currency: 'INR', maximumFractionDigits: 0 },
    },
    { locale: 'ja-JP', rate: 240, format: { style: 'currency', currency: 'JPY' } },
  ];
  private readonly step = signal(0);
  protected readonly rubyMinus = rubyMinus;
  protected readonly rubyPlus = rubyPlus;
  protected readonly rubyShuffle = rubyShuffle;

  protected add(n: number): void {
    this.set(Math.max(0, this.value() + n));
  }

  protected shuffle(): void {
    this.set(Math.floor(Math.random() * 99000) + 10);
  }

  private set(next: number): void {
    this.step.set(next - this.value());
    this.value.set(next);
  }
}
