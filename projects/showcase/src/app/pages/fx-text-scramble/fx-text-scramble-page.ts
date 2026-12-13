import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RubySegmented, RubyToggle } from '@reazndev/ruby-ui/choice';
import { RubyTextReveal, RubyTextScramble } from '@reazndev/ruby-ui/effects';
import { rubyRotateCcw } from '@reazndev/ruby-ui/icons';
import { FX_IMPORTS } from '../fx-shared/fx';

const LINES = ['Deploying to production', 'Build passed in 42s', 'main is live'];
const QUOTE = 'Components that feel tactile, quick and quiet, in both themes and at every speed.';

@Component({
  selector: 'sc-fx-text-scramble-page',
  imports: [FX_IMPORTS, RubyTextScramble, RubyTextReveal, RubySegmented, RubyToggle],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Text scramble and reveal" lede="Text that arrives instead of appearing.">
      <div class="fx-controls">
        <button rubyButton variant="secondary" [icon]="rubyRotateCcw" (click)="next()">Next</button>
        <ruby-segmented aria-label="Reveal step" [value]="'' + step()" (valueChange)="$event && setStep(+$event)">
          <button rubyToggle="30">30 ms</button>
          <button rubyToggle="60">60 ms</button>
          <button rubyToggle="110">110 ms</button>
        </ruby-segmented>
      </div>

      <sc-section title="Scramble">
        <ruby-text-scramble class="line" [text]="line()" />
      </sc-section>

      <sc-section title="Reveal">
        @for (r of [run()]; track 'run:' + r) {
          <ruby-text-reveal class="quote" [text]="quote" [step]="step()" />
        }
      </sc-section>
    </sc-page>
  `,
  styleUrls: ['../fx-shared/fx.scss'],
  styles: [
    `
      .line { font-size: 20px; font-weight: 600; letter-spacing: -0.01em; }
      .quote { max-width: 300px; font-size: 22px; font-weight: 600; line-height: 1.3; letter-spacing: -0.02em; }
    `,
  ],
})
export class FxTextScramblePage {
  protected readonly quote = QUOTE;
  protected readonly index = signal(0);
  protected readonly run = signal(0);
  protected readonly step = signal(60);
  protected readonly line = () => LINES[this.index()];
  protected readonly rubyRotateCcw = rubyRotateCcw;

  protected next(): void {
    this.index.update((i) => (i + 1) % LINES.length);
    this.run.update((r) => r + 1);
  }

  protected setStep(ms: number): void {
    this.step.set(ms);
    this.run.update((r) => r + 1);
  }
}
