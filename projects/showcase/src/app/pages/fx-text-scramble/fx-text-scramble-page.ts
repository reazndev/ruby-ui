import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubyTextReveal, RubyTextScramble } from '@reazndev/ruby-ui/effects';
import { rubyRotateCcw } from '@reazndev/ruby-ui/icons';
import { type RubyPickOption, RubySelect } from '@reazndev/ruby-ui/pickers';
import { FX_IMPORTS } from '@showcase/pages/fx-shared/fx';

const LINES = ['Deploying to production', 'Build passed in 42s', 'main is live'];
const QUOTE = 'Components that feel tactile, quick and quiet, in both themes and at every speed.';

@Component({
  selector: 'sc-fx-text-scramble-page',
  imports: [FX_IMPORTS, RubyTextScramble, RubyTextReveal, RubySelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page
      title="Text scramble and reveal"
      lede="Text that arrives instead of appearing."
    >
      <sc-section title="Scramble">
        <button
          rubyButton
          variant="secondary"
          [icon]="rubyRotateCcw"
          (click)="next()"
          >Next</button
        >
        <ruby-text-scramble
          class="line"
          [text]="line()"
        />
      </sc-section>

      <sc-section title="Reveal">
        <ng-container *rubyLazy>
          <ruby-text-reveal
            class="quote"
            [text]="quote"
          />
        </ng-container>
      </sc-section>

      <sc-section title="Slow reveal">
        <ng-container *rubyLazy>
          <ruby-text-reveal
            class="quote"
            [text]="quote"
            [step]="110"
          />
        </ng-container>
      </sc-section>

      <sc-section
        title="Playground"
        [values]="{ text: text(), step: step() }"
      >
        <div
          *rubyLazy
          class="controls"
        >
          <label class="ctrl"
            >Text
            <ruby-select
              [options]="textOptions"
              [value]="text()"
              (valueChange)="text.set($event ?? quote)"
              aria-label="Text"
          /></label>
          <label class="ctrl"
            >Step
            <ruby-select
              [options]="stepOptions"
              [value]="step()"
              (valueChange)="step.set($event ?? 60)"
              aria-label="Step"
          /></label>
        </div>
        <ng-container *rubyLazy>
          <ruby-text-reveal
            class="quote"
            [text]="text()"
            [step]="step()"
          />
        </ng-container>
      </sc-section>
    </sc-page>
  `,
  styleUrls: ['../fx-shared/fx.scss'],
  styles: [
    `
      .line {
        width: min(100%, 14rem);
        font-size: 20px;
        font-weight: 600;
        letter-spacing: -0.01em;
      }
      .quote {
        max-width: 300px;
        font-size: 22px;
        font-weight: 600;
        line-height: 1.3;
        letter-spacing: -0.02em;
      }
    `,
  ],
})
export class FxTextScramblePage {
  protected readonly quote = QUOTE;
  protected readonly index = signal(0);
  protected readonly text = signal(QUOTE);
  protected readonly step = signal(60);
  protected readonly textOptions: Array<RubyPickOption<string>> = [
    { value: QUOTE, label: 'Quote' },
    ...LINES.map((value) => ({ value, label: value })),
  ];
  protected readonly stepOptions: Array<RubyPickOption<number>> = [30, 60, 110].map((value) => ({
    value,
    label: `${value} ms`,
  }));
  protected readonly rubyRotateCcw = rubyRotateCcw;
  protected readonly line = (): string => LINES[this.index()];

  protected next(): void {
    this.index.update((i) => (i + 1) % LINES.length);
  }
}
