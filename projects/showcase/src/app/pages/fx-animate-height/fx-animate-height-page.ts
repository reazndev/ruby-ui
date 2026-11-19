import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuAnimateHeight, ruCircleAlert, ruMinus, ruPlus } from '@ruby/ui';
import { FX_IMPORTS } from '../fx-shared/fx';

const ROWS = ['Design review', 'Ship tokens', 'Port the toast', 'Shape engine docs', 'Motion audit', 'Icon morphs'];

@Component({
  selector: 'sc-fx-animate-height-page',
  imports: [FX_IMPORTS, RuAnimateHeight],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Animate height" lede="The box follows its content.">
      <div class="fx-controls">
        <button class="fx-btn round" ruShape ruInteractive ruLayer="1" ruPaint="control" aria-label="Remove row" (click)="count.set(count() - 1)" [disabled]="count() === 0">
          <ru-icon [icon]="ruMinus" />
        </button>
        <button class="fx-btn round" ruShape ruInteractive ruLayer="1" ruPaint="control" aria-label="Add row" (click)="count.set(count() + 1)" [disabled]="count() === rows.length">
          <ru-icon [icon]="ruPlus" />
        </button>
        <button class="fx-btn" ruShape ruInteractive ruLayer="1" ruPaint="control" (click)="error.set(!error())">Toggle error</button>
      </div>

      <sc-versions>
        @for (v of versions; track v.variant) {
          <sc-version [name]="v.name" [label]="v.label">
            <div class="demo">
              <div class="fx-card" ruShape ruLayer="1" [ruAnimateHeight]="v.variant">
                @for (row of rows.slice(0, count()); track row) {
                  <div class="row">{{ row }}</div>
                } @empty {
                  <div class="row fx-muted">Nothing here</div>
                }
              </div>
              <div class="field-wrap" [ruAnimateHeight]="v.variant">
                <div class="field" ruShape ruLayer="-1">name@ruby.dev</div>
                @if (error()) {
                  <p class="error"><ru-icon [icon]="ruCircleAlert" /> That address is taken</p>
                }
              </div>
            </div>
          </sc-version>
        }
      </sc-versions>
    </sc-page>
  `,
  styleUrls: ['../fx-shared/fx.scss'],
  styles: [
    `
      .demo { display: flex; flex-direction: column; gap: 20px; width: 100%; max-width: 280px; align-self: flex-start; }
      .fx-card { gap: 0; padding: 6px 0; }
      .row { padding: 8px 18px; }
      .row + .row { box-shadow: inset 0 1px 0 var(--row-line); }
      .field { height: 36px; display: flex; align-items: center; padding: 0 14px; border-radius: var(--r); font-size: 14px; color: var(--fg-2); }
      .error { display: flex; align-items: center; gap: 6px; margin: 0; padding: 8px 6px 0; font-size: 13px; color: var(--ruby-900); }
    `,
  ],
})
export class FxAnimateHeightPage {
  protected readonly rows = ROWS;
  protected readonly count = signal(3);
  protected readonly error = signal(false);
  protected readonly versions = [
    { name: 'A', label: 'Ease out', variant: 'ease' },
    { name: 'B', label: 'Spring', variant: 'spring' },
    { name: 'C', label: 'Height and fade', variant: 'fade' },
  ] as const;
  protected readonly ruMinus = ruMinus;
  protected readonly ruPlus = ruPlus;
  protected readonly ruCircleAlert = ruCircleAlert;
}
