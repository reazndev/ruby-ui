import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyLayout } from '@reazndev/ruby-ui/effects';
import { rubyBell, rubyShuffle } from '@reazndev/ruby-ui/icons';
import { FX_IMPORTS } from '@showcase/pages/fx-shared/fx';

const CHIPS = ['Design', 'Motion', 'Tokens', 'Icons', 'Shape', 'Docs', 'A11y'];

@Component({
  selector: 'sc-fx-layout-page',
  imports: [FX_IMPORTS, RubyLayout],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Layout transition"
      lede="Elements glide to their new place and size."
    >
      <sc-section title="Reorder">
        <div class="demo">
          <div class="actions">
            <button
              rubyButton
              variant="secondary"
              [icon]="rubyShuffle"
              (click)="shuffle()"
              >Shuffle</button
            >
          </div>
          <div class="chips">
            @for (chip of chips(); track chip) {
              <span
                class="chip"
                rubyShape
                rubyLayer="-1"
                rubyLayout
                >{{ chip }}</span
              >
            }
          </div>
        </div>
      </sc-section>

      <sc-section title="Resize">
        <ng-container *rubyLazy>
          <div class="demo">
            <div class="actions">
              <button
                rubyButton
                variant="secondary"
                [icon]="rubyBell"
                (click)="open.set(!open())"
                >Expand</button
              >
            </div>
            <div
              class="dock"
              [class.open]="open()"
            >
              <div
                class="note"
                rubyShape
                rubyLayer="-1"
                rubyLayout
              >
                <ruby-icon [icon]="rubyBell" />
                @if (open()) {
                  <span><b>3 new</b> · Linear mentioned you in Shape engine docs</span>
                } @else {
                  <b>3</b>
                }
              </div>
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
      }
      .chips {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
      }
      .chip {
        padding: 5px 12px;
        border-radius: var(--r);
        font-size: 13px;
        color: var(--fg-2);
      }
      .dock {
        display: flex;
        justify-content: flex-end;
        min-height: 64px;
        align-items: flex-start;
      }
      .dock.open {
        justify-content: flex-start;
      }
      .note {
        box-sizing: border-box;
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 10px 14px;
        border-radius: var(--r-card);
        font-size: 14px;
      }
      .dock.open .note {
        max-width: 100%;
        padding: 14px 16px;
      }
      .note ruby-icon {
        flex: none;
        color: var(--accent-fg);
        font-size: 16px;
      }
      .note span {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
    `,
  ],
})
export class FxLayoutPage {
  protected readonly chips = signal(CHIPS);
  protected readonly open = signal(false);
  protected readonly rubyShuffle = rubyShuffle;
  protected readonly rubyBell = rubyBell;

  protected shuffle(): void {
    this.chips.update((c) => [...c].sort(() => Math.random() - 0.5));
  }
}
