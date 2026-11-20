import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RuNumberFlow, RuNumberFlowVariant, ruRefreshCw } from '@ruby/ui';
import { SHOW2_IMPORTS } from '../show2-shared/show2';

interface Scenario {
  price: number;
  change: number;
  followers: number;
  speed: number;
}

const SCENARIOS: Scenario[] = [
  { price: 1249.5, change: 0.124, followers: 1240, speed: 42 },
  { price: 89, change: -0.031, followers: 12500, speed: 7.5 },
  { price: 18420.75, change: 0.006, followers: 1_320_000, speed: 120 },
  { price: 4.2, change: -0.27, followers: 980, speed: 0 },
];

@Component({
  selector: 'sc-show2-number-flow-page',
  imports: [SHOW2_IMPORTS, RuNumberFlow],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Number flow" lede="Formatted numbers that flow between values: currency, percent, compact and units.">
      <div class="bar">
        <button ruButton variant="primary" [icon]="refresh" (click)="next()">Shuffle</button>
      </div>

      <sc-versions id="flow">
        @for (v of versions; track v.name) {
          <sc-version [name]="v.name" [label]="v.label">
            <article class="stat" ruShape ruLayer="1">
              <ru-number-flow class="price" [value]="s().price" [format]="formats.price" [variant]="v.variant" />
              <span class="change" [class.down]="s().change < 0">
                <ru-number-flow [value]="s().change" [format]="formats.change" [variant]="v.variant" />
              </span>
              <dl>
                <dt>Followers</dt>
                <dd><ru-number-flow [value]="s().followers" [format]="formats.compact" [variant]="v.variant" /></dd>
                <dt>Speed</dt>
                <dd><ru-number-flow [value]="s().speed" [format]="formats.speed" [variant]="v.variant" /></dd>
              </dl>
            </article>
          </sc-version>
        }
      </sc-versions>

      <sc-section title="Locales">
        <div class="locales">
          @for (l of locales; track l.locale) {
            <div class="locale" ruShape ruLayer="-1">
              <span>{{ l.locale }}</span>
              <ru-number-flow [value]="s().price * l.rate" [locale]="l.locale" [format]="l.format" />
            </div>
          }
        </div>
      </sc-section>
    </sc-page>
  `,
  styles: `
    .bar { display: flex; }
    .stat {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 10px;
      width: 100%;
      max-width: 280px;
      padding: 20px;
      box-sizing: border-box;
      border-radius: var(--r-card);
    }
    .price { font-size: 34px; font-weight: 650; letter-spacing: -0.03em; }
    .change {
      display: inline-flex;
      padding: 2px 10px;
      border-radius: var(--r);
      background: var(--success-bg);
      color: var(--success-fg);
      font-size: 13px;
      font-weight: 600;
      transition: background var(--t-hover) var(--ease-out), color var(--t-hover) var(--ease-out);
    }
    .change.down { background: var(--danger-bg); color: var(--danger-fg); }
    dl {
      display: grid;
      grid-template-columns: 1fr auto;
      gap: 6px 16px;
      width: 100%;
      margin: 6px 0 0;
      font-size: 14px;
    }
    dt { color: var(--fg-3); }
    dd { margin: 0; text-align: right; font-weight: 550; }
    .locales { display: flex; flex-wrap: wrap; gap: 10px; }
    .locale {
      display: inline-flex;
      align-items: baseline;
      gap: 12px;
      padding: 10px 16px;
      border-radius: var(--r);
      font-size: 17px;
      font-weight: 600;
    }
    .locale span { font-size: 12px; font-weight: 500; color: var(--fg-3); }
  `,
})
export class Show2NumberFlowPage {
  protected readonly refresh = ruRefreshCw;
  private readonly index = signal(0);
  protected readonly s = computed(() => SCENARIOS[this.index() % SCENARIOS.length]);

  protected readonly formats = {
    price: { style: 'currency', currency: 'EUR' },
    change: { style: 'percent', signDisplay: 'exceptZero', maximumFractionDigits: 1 },
    compact: { notation: 'compact', maximumFractionDigits: 1 },
    speed: { style: 'unit', unit: 'kilometer-per-hour', maximumFractionDigits: 1 },
  } satisfies Record<string, Intl.NumberFormatOptions>;
  protected readonly locales: { locale: string; rate: number; format: Intl.NumberFormatOptions }[] = [
    { locale: 'de-DE', rate: 1, format: { style: 'currency', currency: 'EUR' } },
    { locale: 'en-IN', rate: 90, format: { style: 'currency', currency: 'INR', maximumFractionDigits: 0 } },
    { locale: 'ja-JP', rate: 160, format: { style: 'currency', currency: 'JPY' } },
  ];
  protected readonly versions: { name: string; label: string; variant: RuNumberFlowVariant }[] = [
    { name: 'A', label: 'Spring roll', variant: 'roll' },
    { name: 'B', label: 'Bouncy spin', variant: 'spin' },
    { name: 'C', label: 'Blur drop', variant: 'drop' },
  ];

  protected next(): void {
    this.index.update((i) => i + 1);
  }
}
