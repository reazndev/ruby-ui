import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuLayout, ruBell, ruShuffle } from '@ruby/ui';
import { FX_IMPORTS } from '../fx-shared/fx';

const CHIPS = ['Design', 'Motion', 'Tokens', 'Icons', 'Shape', 'Docs', 'A11y'];

@Component({
  selector: 'sc-fx-layout-page',
  imports: [FX_IMPORTS, RuLayout],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Layout transition" lede="Elements glide to their new place and size.">
      <div class="fx-controls">
        <button class="fx-btn" ruShape ruInteractive ruLayer="1" ruPaint="control" (click)="shuffle()">
          <ru-icon [icon]="ruShuffle" /> Shuffle
        </button>
        <button class="fx-btn" ruShape ruInteractive ruLayer="1" ruPaint="control" (click)="open.set(!open())">
          <ru-icon [icon]="ruBell" /> Expand
        </button>
      </div>

      <sc-versions>
        @for (v of versions; track v.variant) {
          <sc-version [name]="v.name" [label]="v.label">
            <div class="demo">
              <div class="chips">
                @for (chip of chips(); track chip) {
                  <span class="chip" ruShape ruLayer="-1" [ruLayout]="v.variant">{{ chip }}</span>
                }
              </div>
              <div class="dock" [class.open]="open()">
                <div class="note" ruShape ruLayer="1" [ruLayout]="v.variant">
                  <ru-icon [icon]="ruBell" />
                  @if (open()) {
                    <span><b>3 new</b> · Linear mentioned you in Shape engine docs</span>
                  } @else {
                    <b>3</b>
                  }
                </div>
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
      .demo { display: flex; flex-direction: column; gap: 28px; width: 100%; }
      .chips { display: flex; flex-wrap: wrap; gap: 6px; }
      .chip { padding: 5px 12px; border-radius: var(--r); font-size: 13px; color: var(--fg-2); }
      .dock { display: flex; justify-content: flex-end; min-height: 64px; align-items: flex-start; }
      .dock.open { justify-content: flex-start; }
      .note {
        box-sizing: border-box;
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 10px 14px;
        border-radius: var(--r-card);
        font-size: 14px;
      }
      .dock.open .note { max-width: 100%; padding: 14px 16px; }
      .note ru-icon { flex: none; color: var(--accent-fg); font-size: 16px; }
      .note span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    `,
  ],
})
export class FxLayoutPage {
  protected readonly chips = signal(CHIPS);
  protected readonly open = signal(false);
  protected readonly ruShuffle = ruShuffle;
  protected readonly ruBell = ruBell;
  protected readonly versions = [
    { name: 'A', label: 'Glide', variant: 'glide' },
    { name: 'B', label: 'Spring and blur', variant: 'spring' },
    { name: 'C', label: 'Size tween', variant: 'size' },
  ] as const;

  protected shuffle(): void {
    this.chips.update((c) => [...c].sort(() => Math.random() - 0.5));
  }
}
