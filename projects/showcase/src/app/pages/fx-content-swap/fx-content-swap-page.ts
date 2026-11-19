import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuContentSwap, ruCheck, ruChevronLeft, ruChevronRight, ruCopy } from '@ruby/ui';
import { FX_IMPORTS } from '../fx-shared/fx';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

@Component({
  selector: 'sc-fx-content-swap-page',
  imports: [FX_IMPORTS, RuContentSwap],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Content swap" lede="One slot, two states.">
      <sc-versions>
        @for (v of versions; track v.name) {
          <sc-version [name]="v.name" [label]="v.label">
            <div class="demo">
              <button class="fx-btn" ruShape ruInteractive ruLayer="1" ruPaint="control" (click)="copy()">
                <ru-content-swap [key]="copied()" [direction]="v.dir || (copied() ? 1 : -1)" [axis]="v.axis" [distance]="v.distance">
                  @if (copied()) {
                    <ru-icon [icon]="ruCheck" /> Copied
                  } @else {
                    <ru-icon [icon]="ruCopy" /> Copy link
                  }
                </ru-content-swap>
              </button>

              <div class="pager">
                <button class="fx-btn round" ruShape ruInteractive ruLayer="1" ruPaint="control" aria-label="Previous month" (click)="step(-1)">
                  <ru-icon [icon]="ruChevronLeft" />
                </button>
                <ru-content-swap class="month" [key]="month()" [direction]="v.dir && dir()" [axis]="v.axis" [distance]="v.distance">
                  {{ months[month()] }}
                </ru-content-swap>
                <button class="fx-btn round" ruShape ruInteractive ruLayer="1" ruPaint="control" aria-label="Next month" (click)="step(1)">
                  <ru-icon [icon]="ruChevronRight" />
                </button>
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
      .demo { display: flex; flex-direction: column; align-items: center; gap: 28px; }
      .pager { display: flex; align-items: center; gap: 12px; }
      .month { justify-items: center; min-width: 96px; font-size: 15px; font-weight: 600; }
    `,
  ],
})
export class FxContentSwapPage {
  protected readonly months = MONTHS;
  protected readonly month = signal(10);
  protected readonly dir = signal(1);
  protected readonly copied = signal(false);
  protected readonly versions = [
    { name: 'A', label: 'Slide and blur', dir: 1, axis: 'x', distance: '12px' },
    { name: 'B', label: 'Blur cross-fade', dir: 0, axis: 'x', distance: '0px' },
    { name: 'C', label: 'Vertical roll', dir: 1, axis: 'y', distance: '70%' },
  ] as const;
  protected readonly ruCheck = ruCheck;
  protected readonly ruCopy = ruCopy;
  protected readonly ruChevronLeft = ruChevronLeft;
  protected readonly ruChevronRight = ruChevronRight;
  private timer?: ReturnType<typeof setTimeout>;

  protected step(dir: number): void {
    this.dir.set(dir);
    this.month.update((m) => (m + dir + 12) % 12);
  }

  protected copy(): void {
    this.copied.set(true);
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.copied.set(false), 1600);
  }
}
