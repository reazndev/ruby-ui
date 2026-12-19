import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyTextLoop } from '@reazndev/ruby-ui/effects';
import { type RubyPickOption, RubySelect } from '@reazndev/ruby-ui/pickers';
import { FX_IMPORTS } from '@showcase/pages/fx-shared/fx';

@Component({
  selector: 'sc-fx-text-loop-page',
  imports: [FX_IMPORTS, RubyTextLoop, RubySelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Text loop"
      lede="Words cycle in place; the width follows."
    >
      <sc-section title="Default">
        <p class="line"
          >Feels
          <ruby-text-loop
            class="word"
            [words]="words"
        /></p>
      </sc-section>

      <sc-section title="Fast">
        <ng-container *rubyLazy>
          <p class="line"
            >Feels
            <ruby-text-loop
              class="word"
              [words]="words"
              [interval]="1400"
          /></p>
        </ng-container>
      </sc-section>

      <sc-section title="Slow">
        <ng-container *rubyLazy>
          <p class="line"
            >Feels
            <ruby-text-loop
              class="word"
              [words]="words"
              [interval]="4000"
          /></p>
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{ interval: interval() }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Interval
            <ruby-select
              [options]="intervalOptions"
              [value]="interval()"
              (valueChange)="interval.set($event ?? 2600)"
              aria-label="Interval"
          /></label>
        </div>
        <ng-container *rubyLazy>
          <p class="line"
            >Feels
            <ruby-text-loop
              class="word"
              [words]="words"
              [interval]="interval()"
          /></p>
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styleUrls: ['../fx-shared/fx.scss'],
  styles: [
    `
      .line {
        margin: 0;
        font-size: 30px;
        font-weight: 650;
        letter-spacing: -0.02em;
        white-space: nowrap;
      }
      .word {
        color: var(--accent-fg);
      }
    `,
  ],
})
export class FxTextLoopPage {
  protected readonly words = ['tactile', 'quick', 'quiet', 'precise', 'yours'];
  protected readonly interval = signal(2600);
  protected readonly intervalOptions: Array<RubyPickOption<number>> = [1400, 2600, 4000].map(
    (value) => ({ value, label: `${value} ms` }),
  );
}
