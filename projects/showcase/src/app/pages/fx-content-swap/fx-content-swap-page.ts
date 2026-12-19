import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyContentSwap } from '@reazndev/ruby-ui/effects';
import { rubyCheck, rubyChevronLeft, rubyChevronRight, rubyCopy } from '@reazndev/ruby-ui/icons';
import { RubySelect } from '@reazndev/ruby-ui/pickers';
import { FX_IMPORTS } from '@showcase/pages/fx-shared/fx';
import { pickOptions } from '@showcase/pages/pixel-shared/pixel-shared';

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

@Component({
  selector: 'sc-fx-content-swap-page',
  imports: [FX_IMPORTS, RubyContentSwap, RubySelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Content swap"
      lede="One slot, two states."
    >
      <sc-section title="Copy button">
        <button
          rubyButton
          variant="secondary"
          (click)="copy()"
        >
          <ruby-content-swap
            [key]="copied()"
            [direction]="copied() ? 1 : -1"
            axis="x"
          >
            @if (copied()) {
              <ruby-icon [icon]="rubyCheck" /> Copied
            } @else {
              <ruby-icon [icon]="rubyCopy" /> Copy link
            }
          </ruby-content-swap>
        </button>
      </sc-section>

      <sc-section title="Month pager">
        <ng-container *rubyLazy>
          <div class="pager">
            <button
              rubyIconButton
              variant="secondary"
              round
              [icon]="rubyChevronLeft"
              aria-label="Previous month"
              (click)="step(-1)"
            ></button>
            <ruby-content-swap
              class="month"
              [key]="month()"
              [direction]="dir()"
              axis="x"
            >
              {{ months[month()] }}
            </ruby-content-swap>
            <button
              rubyIconButton
              variant="secondary"
              round
              [icon]="rubyChevronRight"
              aria-label="Next month"
              (click)="step(1)"
            ></button>
          </div>
        </ng-container>
      </sc-section>

      <sc-section title="Vertical">
        <ng-container *rubyLazy>
          <div class="pager">
            <button
              rubyIconButton
              variant="secondary"
              round
              [icon]="rubyChevronLeft"
              aria-label="Previous month"
              (click)="step(-1)"
            ></button>
            <ruby-content-swap
              class="month"
              [key]="month()"
              [direction]="dir()"
              axis="y"
            >
              {{ months[month()] }}
            </ruby-content-swap>
            <button
              rubyIconButton
              variant="secondary"
              round
              [icon]="rubyChevronRight"
              aria-label="Next month"
              (click)="step(1)"
            ></button>
          </div>
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{ axis: axis() }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Axis
            <ruby-select
              [options]="axisOptions"
              [value]="axis()"
              (valueChange)="axis.set($event ?? 'x')"
              aria-label="Axis"
          /></label>
        </div>
        <ng-container *rubyLazy>
          <div class="pager">
            <button
              rubyIconButton
              variant="secondary"
              round
              [icon]="rubyChevronLeft"
              aria-label="Previous month"
              (click)="step(-1)"
            ></button>
            <ruby-content-swap
              class="month"
              [key]="month()"
              [direction]="dir()"
              [axis]="axis()"
            >
              {{ months[month()] }}
            </ruby-content-swap>
            <button
              rubyIconButton
              variant="secondary"
              round
              [icon]="rubyChevronRight"
              aria-label="Next month"
              (click)="step(1)"
            ></button>
          </div>
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styleUrls: ['../fx-shared/fx.scss'],
  styles: [
    `
      .pager {
        display: flex;
        align-items: center;
        gap: 12px;
      }
      .month {
        justify-items: center;
        min-width: 96px;
        font-size: 15px;
        font-weight: 600;
      }
    `,
  ],
})
export class FxContentSwapPage {
  protected readonly months = MONTHS;
  protected readonly axisOptions = pickOptions<'x' | 'y'>(['x', 'y'], (v) =>
    v === 'x' ? 'Horizontal' : 'Vertical',
  );
  protected readonly axis = signal<'x' | 'y'>('x');
  protected readonly month = signal(10);
  protected readonly dir = signal(1);
  protected readonly copied = signal(false);
  protected readonly rubyCheck = rubyCheck;
  protected readonly rubyCopy = rubyCopy;
  protected readonly rubyChevronLeft = rubyChevronLeft;
  protected readonly rubyChevronRight = rubyChevronRight;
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
