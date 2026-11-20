import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RuSegmented, RuTextReveal, RuTextScramble, RuToggle, ruRotateCcw } from '@ruby/ui';
import { FX_IMPORTS } from '../fx-shared/fx';

const LINES = ['Deploying to production', 'Build passed in 42s', 'main is live'];
const QUOTE = 'Components that feel tactile, quick and quiet, in both themes and at every speed.';

@Component({
  selector: 'sc-fx-text-scramble-page',
  imports: [FX_IMPORTS, RuTextScramble, RuTextReveal, RuSegmented, RuToggle],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <sc-page title="Text scramble and reveal" lede="Text that arrives instead of appearing.">
      <div class="fx-controls">
        <button class="fx-btn" ruShape ruInteractive ruLayer="1" ruPaint="control" (click)="next()">
          <ru-icon [icon]="ruRotateCcw" /> Next
        </button>
        <ru-segmented aria-label="Reveal step" [value]="'' + step()" (valueChange)="$event && setStep(+$event)">
          <button ruToggle="30">30 ms</button>
          <button ruToggle="60">60 ms</button>
          <button ruToggle="110">110 ms</button>
        </ru-segmented>
      </div>

      <sc-section title="Scramble">
        <ru-text-scramble class="line" [text]="line()" />
      </sc-section>

      <sc-section title="Reveal">
        @for (r of [run()]; track r) {
          <ru-text-reveal class="quote" [text]="quote" [step]="step()" />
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
  protected readonly ruRotateCcw = ruRotateCcw;

  protected next(): void {
    this.index.update((i) => (i + 1) % LINES.length);
    this.run.update((r) => r + 1);
  }

  protected setStep(ms: number): void {
    this.step.set(ms);
    this.run.update((r) => r + 1);
  }
}
