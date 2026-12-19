import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyAnimateHeight } from '@reazndev/ruby-ui/effects';
import { rubyCircleAlert, rubyMinus, rubyPlus } from '@reazndev/ruby-ui/icons';
import { FX_IMPORTS } from '@showcase/pages/fx-shared/fx';

const ROWS = [
  'Design review',
  'Ship tokens',
  'Port the toast',
  'Shape engine docs',
  'Motion audit',
  'Icon morphs',
];

@Component({
  selector: 'sc-fx-animate-height-page',
  imports: [FX_IMPORTS, RubyAnimateHeight],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Animate height"
      lede="The box follows its content."
    >
      <sc-section title="List">
        <div class="demo">
          <div class="actions">
            <button
              rubyIconButton
              variant="secondary"
              round
              [icon]="rubyMinus"
              aria-label="Remove row"
              (click)="count.set(count() - 1)"
              [disabled]="count() === 0"
            ></button>
            <button
              rubyIconButton
              variant="secondary"
              round
              [icon]="rubyPlus"
              aria-label="Add row"
              (click)="count.set(count() + 1)"
              [disabled]="count() === rows.length"
            ></button>
          </div>
          <div
            class="fx-card"
            rubyShape
            rubyLayer="-1"
            rubyAnimateHeight
          >
            @for (row of rows.slice(0, count()); track row) {
              <div class="row">{{ row }}</div>
            } @empty {
              <div class="row fx-muted">Nothing here</div>
            }
          </div>
        </div>
      </sc-section>

      <sc-section title="Error message">
        <ng-container *rubyLazy>
          <div class="demo">
            <div class="actions">
              <button
                rubyButton
                variant="secondary"
                (click)="error.set(!error())"
                >Toggle error</button
              >
            </div>
            <div
              class="field-wrap"
              rubyAnimateHeight
            >
              <div
                class="field"
                rubyShape
                rubyLayer="-1"
                >name@ruby.dev</div
              >
              @if (error()) {
                <p class="error"><ruby-icon [icon]="rubyCircleAlert" /> That address is taken</p>
              }
            </div>
          </div>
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
      .demo {
        display: flex;
        flex-direction: column;
        gap: 20px;
        width: 100%;
        max-width: 280px;
        align-self: flex-start;
      }
      .fx-card {
        gap: 0;
        padding: 6px 0;
      }
      .row {
        padding: 8px 18px;
      }
      .row + .row {
        box-shadow: inset 0 1px 0 var(--row-line);
      }
      .field {
        height: 36px;
        display: flex;
        align-items: center;
        padding: 0 14px;
        border-radius: var(--r);
        font-size: 14px;
        color: var(--fg-2);
      }
      .error {
        display: flex;
        align-items: center;
        gap: 6px;
        margin: 0;
        padding: 8px 6px 0;
        font-size: 13px;
        color: var(--danger-fg);
      }
    `,
  ],
})
export class FxAnimateHeightPage {
  protected readonly rows = ROWS;
  protected readonly count = signal(3);
  protected readonly error = signal(false);
  protected readonly rubyMinus = rubyMinus;
  protected readonly rubyPlus = rubyPlus;
  protected readonly rubyCircleAlert = rubyCircleAlert;
}
